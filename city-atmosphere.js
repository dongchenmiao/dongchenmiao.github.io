// A band of warm light behind the hills separates the skyline from the cloud deck.
window.mountHankouAtmosphere = function (T, scene) {
  // Same CubeUV layout and GGX roughness levels in all three offline bakes.
  // Blend the tiny atlases only as weather changes, so the many standard
  // materials share one texture binding through an interrupted transition.
  const probeCanvas=document.createElement('canvas');
  probeCanvas.width=336;probeCanvas.height=256;
  const ctx=probeCanvas.getContext('2d');
  ctx.fillStyle='#858b94';ctx.fillRect(0,0,336,256);
  const skylight=new T.CanvasTexture(probeCanvas);
  skylight.name='Hankou seasonal skylight';
  skylight.mapping=T.CubeUVReflectionMapping;skylight.colorSpace=T.SRGBColorSpace;
  skylight.generateMipmaps=false;skylight.minFilter=skylight.magFilter=T.LinearFilter;
  scene.environment=skylight;
  let dayWeight=0,snowWeight=0,drawnDay=-1,drawnSnow=-1;
  const probeImages=[];
  function paintProbe(force=false){
    const settled=dayWeight===1||snowWeight===1||dayWeight+snowWeight===0;
    const change=Math.max(Math.abs(dayWeight-drawnDay),Math.abs(snowWeight-drawnSnow));
    if(!force&&(change===0||(!settled&&change<1/40)))return;
    drawnDay=dayWeight;drawnSnow=snowWeight;
    const weights=[Math.max(0,1-dayWeight-snowWeight),dayWeight,snowWeight];
    let sum=0;
    for(let i=0;i<weights.length;i++){
      if(!weights[i]||!probeImages[i])continue;
      sum+=weights[i];ctx.globalAlpha=weights[i]/sum;
      ctx.drawImage(probeImages[i],0,0);
    }
    ctx.globalAlpha=1;
    if(sum)skylight.needsUpdate=true;
  }
  const images=new T.ImageLoader();
  ['dusk','clear','winter'].forEach((name,i)=>images.load('./materials/'+name+'-skylight.webp',img=>{
    probeImages[i]=img;paintProbe(true);
  }));
  scene.environmentIntensity=1.12;
  const storm = scene.getObjectByName('summer-storm-clouds');
  if (storm) {
    const skyMap=window.itongSurfacePalette.load(T).sky;
    storm.material.uniforms.cloudPainting={value:skyMap};
    storm.material.uniforms.hasCloudPainting={get value(){return skyMap.image?.width ? 1 : 0;}};
    // A sky dome always lies behind terrain, even when a ridge is farther than
    // the mesh radius. Preserve depth testing so the rain never paints over it.
    storm.material.vertexShader = `
      varying vec3 sky;
      void main() {
        sky=normalize(position);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=gl_Position.w*.999999;
      }`;
    storm.material.fragmentShader = `
      uniform float time;
      uniform float strength;
      uniform sampler2D cloudPainting;
      uniform float hasCloudPainting;
      varying vec3 sky;
      float hash(vec2 p) {return fract(sin(dot(p,vec2(27.137,71.327)))*43758.5453);}
      float noise(vec2 p) {
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(sky);
        float h=max(d.y,0.);
        float west=pow(max(dot(d.xz,normalize(vec2(-.95,-.25))),0.),2.);
        vec3 horizon=mix(vec3(.26,.315,.38),vec3(.61,.34,.23),west);
        vec3 air=mix(horizon,vec3(.062,.101,.17),smoothstep(-.06,.52,h));
        // Flat-bottomed cloud banks rise from the warm strip over the roofs.
        vec2 uv=d.xz/(h+.27)*vec2(1.02,2.05)+vec2(time*.0014,0.);
        float forms=.57*noise(uv)+.26*noise(uv*2.07)+.12*noise(uv*4.17)+.05*noise(uv*8.3);
        float bank=smoothstep(.39,.57,forms)*smoothstep(.008,.14,h);
        vec3 cloud=mix(vec3(.11,.14,.21),vec3(.18,.175,.198),west);
        cloud=mix(cloud,vec3(.065,.096,.151),smoothstep(.15,.6,h));
        vec3 paint=mix(air,cloud,bank);
        float u=fract(.76+atan(d.z,d.x)/6.2831853);
        float v=clamp(.10+1.56*asin(clamp(h,0.,1.)),.012,.985);
        vec3 pigment=texture2D(cloudPainting,vec2(u,v)).rgb;
        pigment=mix(pigment,vec3(.085,.13,.21),smoothstep(.64,.995,h));
        paint=mix(paint,pigment,hasCloudPainting);
        gl_FragColor=vec4(paint,strength);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
    storm.material.needsUpdate=true;
  }
  // The snow deck and its reflected probe depict the same blue-hour sky.
  // Draw at the far clip plane so neither dome intersects distant buildings.
  const winterMap=new T.TextureLoader().load('./materials/winter-clouds.webp');
  winterMap.colorSpace=T.SRGBColorSpace;
  const winterSky=new T.Mesh(storm?.geometry||new T.SphereGeometry(170,40,20),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,
    uniforms:{winterMap:{value:winterMap},winterReady:{get value(){return winterMap.image?.width?1:0;}},cover:{value:0}},
    vertexShader:`varying vec3 sky;void main(){
      sky=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position.z=gl_Position.w*.999999;
    }`,
    fragmentShader:`varying vec3 sky;uniform sampler2D winterMap;uniform float cover,winterReady;
      void main(){
        vec3 ray=normalize(sky);
        vec2 uv=vec2(.5+atan(ray.z,ray.x)/6.2831853,.5+asin(clamp(ray.y,-1.,1.))/3.1415927);
        vec3 fallback=mix(vec3(.29,.375,.46),vec3(.066,.10,.15),clamp(ray.y,0.,1.));
        gl_FragColor=vec4(mix(fallback,texture2D(winterMap,uv).rgb,winterReady),cover);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  winterSky.name='winter-stratus';winterSky.renderOrder=-9;winterSky.visible=false;
  scene.add(winterSky);
  const mist = new T.Fog('#84949f',32,220);
  const rain=new T.Color('#6f657d'),sun=new T.Color('#b4ccdb'),snow=new T.Color('#95a9b8');
  scene.fog=mist;
  let daylight=-1,snowfall=-1;
  return function update(camera,weather){
    if(storm)storm.position.copy(camera.position);
    winterSky.position.copy(camera.position);
    if(!weather||daylight===weather.daylight&&snowfall===weather.snowfall)return;
    daylight=weather.daylight;snowfall=weather.snowfall;
    winterSky.visible=snowfall>.001;
    winterSky.material.uniforms.cover.value=snowfall;
    dayWeight=daylight;snowWeight=snowfall;paintProbe();
    const dusk=1-daylight-snowfall;
    mist.color.setRGB(dusk*rain.r+daylight*sun.r+snowfall*snow.r,
                      dusk*rain.g+daylight*sun.g+snowfall*snow.g,
                      dusk*rain.b+daylight*sun.b+snowfall*snow.b);
    scene.environmentIntensity=1.12*dusk+.57*daylight+.78*snowfall;
    mist.near=26*dusk+52*daylight+15*snowfall;mist.far=154*dusk+285*daylight+153*snowfall;
  };
};
