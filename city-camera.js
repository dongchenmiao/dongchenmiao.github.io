// One pass ends at the entrance. Its independently timed pan can linger
// on a landmark while the camera glides past it.
window.createHankouCamera = function (camera, controls) {
  const door = [2.84, 1.94, 10.1];
  const river = [-39.3, 1.91, 28.7];
  const campus = [-21.75, 1.94, -8.78];
  const temple = [28.15, 1.94, -4.8];
  const duration = 28.6;
  const riverTime = 7.62;
  const locations = [[0,'door'], [4.0,'river'], [13.1,'campus'], [18.4,'temple'], [25.45,'door']];
  // Crossfades start on approaches, so the weather has settled during each landmark shot.
  const weatherCues = [
    {start:0, season:'summer'},
    {start:4.35, season:'winter'},
    {start:12.3, season:'clear'},
    {start:24.25, season:'summer'}
  ];
  // Each row is a time in seconds and an eye position in street coordinates.
  // The slow drifts at the bridge, campus and temple have longer intervals
  // between nearby points. The long open stretches have room to accelerate.
  const eyePath = [
    [0,...door], [.70,...door], [2.05,0,2.04,12.8], [3.05,-9,2.16,15.5],
    [4.12,-19,2.31,21.9], [5.10,-28,2.37,27.5], [5.78,-34,2.31,30.7],
    [6.62,-38.8,2.08,30.5], [riverTime,...river], [9.15,-39.40,1.94,26.9],
    [9.90,-39.55,2.02,23], [10.62,-39.65,2.21,18.7], [11.32,-39.50,2.07,12],
    [12.80,-39.35,1.98,-5.5], [13.59,-38.5,1.98,-8.85], [14.40,-32,1.96,-8.94],
    [15.14,-24,1.94,-8.85], [15.94,...campus], [17.30,-19.55,1.94,-8.78],
    [18.18,-10.6,2.02,-8.85], [19.25,2,2.13,-8.85], [19.92,9,2.22,-8.1],
    [20.70,18,2.13,-7.95], [21.43,25,2.00,-7.60], [22.32,...temple],
    [23.60,28.36,1.94,-2.0], [24.25,27.65,2.00,2.85], [24.98,23.65,2.07,3.90],
    [25.74,16,2.13,5.0], [26.43,8.5,2.19,7.4], [27.04,4.7,2.04,8.8],
    [27.90,...door], [duration,...door]
  ];

  const degrees = 180 / Math.PI;
  function bearing(eye, target) {
    const dx=target[0]-eye[0], dy=target[1]-eye[1], dz=target[2]-eye[2];
    return [Math.atan2(dx,-dz)*degrees, Math.atan2(dy,Math.hypot(dx,dz))*degrees];
  }
  const entranceView = bearing(door, [-1.35,3.12,.85]);
  // Pan with the landmark through each approach. In the connecting streets
  // give the pan a long lead-in and keep the horizon nearly level.
  const views = [
    [0,...entranceView], [.70,...entranceView], [2.85,-36,4.4],
    [4.1,-29,3.0], [5.75,1,1.6], [riverTime,...bearing(river,[-28.98,2.45,9.575])],
    [9.3,29.3,1.6], [11.3,34,3.1], [13.7,38,6.8],
    [15.94,...bearing(campus,[-11.3,5.85,-30.1])], [17.3,21,9.2],
    [19.1,11,8.6], [20.7,-10,8.4], [22.32,...bearing(temple,[15.95,5.56,-24.4])],
    [23.6,-32.5,8.6], [25.3,-56,5.1], [26.05,-55,5.0],
    [27.90,...entranceView], [duration,...entranceView]
  ];

  // Monotone cubic Hermite interpolation keeps both position and velocity
  // continuous. In narrow passages each coordinate stays within its surveyed
  // segment bounds, unlike unconstrained spline tangents at tight corners.
  function track(keys, spacing) {
    const slopes = keys.map((k,i) => k.slice(1).map((value,j) => {
      if(i===0 || i===keys.length-1)return 0;
      const prev=keys[i-1], next=keys[i+1], h0=k[0]-prev[0], h1=next[0]-k[0];
      const a=(value-prev[j+1])/h0, b=(next[j+1]-value)/h1;
      if(a*b<=0)return 0;
      return 3*(h0+h1)/((2*h1+h0)/a+(h1+2*h0)/b);
    }));
    const sample = new Array(keys[0].length-1);
    const weights = [1/16,4/16,6/16,4/16,1/16];
    // Symmetric averaging rounds the approach to a corner without lag that
    // depends on frame rate. Pause, resume and a deep link use the same pose.
    return time => {
      sample.fill(0);
      for(let tap=0;tap<weights.length;tap++){
        const t=Math.max(0,Math.min(duration,time+(tap-2)*spacing));
        let i=0;
        while(i<keys.length-2 && t>keys[i+1][0])i++;
        const a=keys[i], b=keys[i+1], span=b[0]-a[0], u=(t-a[0])/span;
        const blend=u*u*(3-2*u);
        for(let j=0;j<sample.length;j++){
          const tangent=span*u*(1-u)*((1-u)*slopes[i][j]-u*slopes[i+1][j]);
          sample[j]+=weights[tap]*(a[j+1]+(b[j+1]-a[j+1])*blend+tangent);
        }
      }
      return sample;
    };
  }
  const eyeAt=track(eyePath,.17), viewAt=track(views,.24);
  let elapsed=0, state='walking', previousTime=null, location='door', frameInterval=1/30;
  let stateAfterReduced='walking';
  let lookYaw=0, lookPitch=0;
  const canLookAround=()=>state==='door'||(state==='reduced'&&(elapsed===0||elapsed===duration));
  controls.enabled=false;
  controls.enableDamping=false;
  function frame() {
    const [x,y,z]=eyeAt(elapsed);
    const [heading,pitch]=viewAt(elapsed);
    const portrait=Math.max(0,Math.min(1,(1-camera.aspect)/.48));
    const yaw=(heading-2.8*portrait+lookYaw)/degrees, tilt=(pitch+.5*portrait+lookPitch)/degrees;
    const focusDistance=16, horizontal=Math.cos(tilt)*focusDistance;
    camera.position.set(x,y,z);
    controls.target.set(x+Math.sin(yaw)*horizontal,
                        y+Math.sin(tilt)*focusDistance,
                        z-Math.cos(yaw)*horizontal);
    camera.lookAt(controls.target);
    const field=58+10*portrait;
    if(camera.fov!==field){camera.fov=field;camera.updateProjectionMatrix();}
    camera.updateMatrixWorld();
    let i=locations.length-1;
    while(elapsed<locations[i][0])i--;
    location=locations[i][1];
  }
  function reset(next,time=0,keepLook=false){
    if(!keepLook){lookYaw=0;lookPitch=0;}
    state=next;elapsed=time;previousTime=null;frame();
  }
  frame();
  return {
    duration,
    update(now,active) {
      if(!active||state!=='walking'){previousTime=null;frameInterval=1/30;return;}
      // A stalled frame (shader compilation, tab wake) must not teleport the
      // viewer several streets ahead. Hidden time is discarded by the caller.
      if(previousTime!==null){
        const interval=Math.max(0,Math.min(.075,(now-previousTime)/1000));
        const dt=Math.min(interval,Math.max(1/30,frameInterval*1.65));
        frameInterval+=(interval-frameInterval)*.20;
        elapsed=Math.min(duration,elapsed+dt);
        if(duration-elapsed<1e-8){elapsed=duration;state='door';}
      }
      previousTime=now;frame();
    },
    refresh:frame,
    get canLookAround(){return canLookAround();},
    turn(yawDelta,pitchDelta){
      if(!canLookAround())return;
      lookYaw=(lookYaw+yawDelta)%360;
      lookPitch=Math.max(-55,Math.min(60,lookPitch+pitchDelta));
      frame();
    },
    startAt(view){
      if(view!=='river'&&view!=='pavilion')return;
      stateAfterReduced='walking';
      reset(state==='reduced'?'reduced':'walking',view==='river'?riverTime:0);
    },
    togglePause(){
      if(state==='door'){reset('walking');return;}
      if(state==='walking')state='paused';
      else if(state==='paused')state='walking';
      previousTime=null;
    },
    atDoor(){if(state!=='reduced')reset('door');},
    toggleDoor(){if(state!=='reduced')reset(state==='door'?'walking':'door');},
    setReduced(value){
      if(value&&state!=='reduced'){
        stateAfterReduced=state;
        reset('reduced',state==='walking'?0:elapsed,canLookAround());
      }else if(!value&&state==='reduced'){
        reset(stateAfterReduced,elapsed,stateAfterReduced==='door');
      }
    },
    get location(){return location;},
    get elapsed(){return elapsed;},
    get weatherCue(){
      if(state==='reduced')return null;
      let i=weatherCues.length-1;
      if(state!=='door')while(i>0&&elapsed<weatherCues[i].start)i--;
      return weatherCues[i];
    },
    get progress(){return elapsed/duration;},
    get state(){return state;}
  };
};
