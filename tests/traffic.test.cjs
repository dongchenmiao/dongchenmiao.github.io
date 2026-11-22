const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../lab-scene.js','utf8');const handlers={};
const node={hidden:true,classList:{contains:()=>false},dataset:{},querySelectorAll:()=>[],setAttribute(){}};
const canvas={width:0,height:0,getContext:()=>({fillRect(){},fillText(){},strokeRect(){}})};
const storage=new Map([["itong-season","spring"]]);
const c={console,window:{addEventListener:(name,fn)=>handlers[name]=fn,dispatchEvent(){}},document:{createElement:()=>canvas,querySelector:()=>node,documentElement:{dataset:{}}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},MutationObserver:class{observe(){}},CustomEvent:class{constructor(type,p){this.type=type;this.detail=p.detail;}}};vm.createContext(c);
vm.runInContext(source.slice(0,source.indexOf('function Am()'))+source.slice(source.indexOf('function Im('),source.indexOf('var xr=class'))+source.slice(source.indexOf('function Lm('),source.indexOf('var yn=document'))+';this.EXPORT={T:gr,builder:Nc,merge:xd,buildStreet:Im,buildRain:Lm};})();',c);
const worldSource=fs.readFileSync(process.env.BASELINE||__dirname+'/../lab-world.js','utf8');assert.ok(!worldSource.includes('rotationY:.31'));assert.ok(!worldSource.includes('北大楼 · NORTH BUILDING'));assert.ok(worldSource.includes("n.label('北大楼'"));vm.runInContext(worldSource,c);
const {T,builder,merge}=c.EXPORT,scene=new T.Scene(),interiorGroup=new T.Group(),roof=new T.Group();scene.background=new T.Color('#131f30');scene.add(interiorGroup,roof);
const street=new T.Group();scene.add(street);c.EXPORT.buildStreet(builder(street));const wetMarks=street.getObjectByName("seasonal-wet-marks");assert.ok(wetMarks);const wetCount=wetMarks.children.length;assert.ok(wetCount>10);merge(street);assert.equal(wetMarks.children.length,wetCount);
const labelCalls=[];const trackedBuilder=group=>{const b=builder(group),label=b.label;b.label=(...a)=>{if(a[0]==='南京大学'||[...'严肃活泼团结紧张'].includes(a[0]))labelCalls.push(a);return label(...a);};return b;};
let reducedMotion=false;c.window.matchMedia=()=>({get matches(){return reducedMotion;}});
const api=c.window.buildSeasonalWorld({THREE:T,scene,interior:builder(interiorGroup),roof,builder:trackedBuilder,merge});


const traffic=scene.userData.traffic;assert.equal(traffic.cars.length,6);
const corners=p=>{const out=[];for(const x of [-traffic.halfWidth,traffic.halfWidth])for(const z of [-traffic.halfLength,traffic.halfLength])out.push([p.x+Math.cos(p.yaw)*x+Math.sin(p.yaw)*z,p.z-Math.sin(p.yaw)*x+Math.cos(p.yaw)*z]);return out;};
const roadAt=(x,z)=>scene.userData.roadNetwork.some(r=>Math.abs(x-r.x)<=r.w/2-.015&&Math.abs(z-r.z)<=r.d/2-.015);
const separated=(a,b,p,q)=>[-p.yaw,-p.yaw+Math.PI/2,-q.yaw,-q.yaw+Math.PI/2].some(angle=>{const axis=[Math.cos(angle),Math.sin(angle)],aa=a.map(v=>v[0]*axis[0]+v[1]*axis[1]),bb=b.map(v=>v[0]*axis[0]+v[1]*axis[1]);return Math.max(...aa)<Math.min(...bb)-.02||Math.max(...bb)<Math.min(...aa)-.02;});
for(const lane of traffic.lanes){assert.ok(lane.stops.length>0);for(let i=0;i<8192;i++){const p=lane.pose(lane.length*i/8192);for(const [x,z] of corners(p)){assert.ok(roadAt(x,z),'entire car on asphalt '+JSON.stringify({x,z,p}));for(const v of scene.userData.clearanceVolumes)if(v.min[1]<.85)assert.ok(x<v.min[0]||x>v.max[0]||z<v.min[2]||z>v.max[2],'car clears '+v.name);}}}
let stops=0,minGap=Infinity;for(let frame=0;frame<24000;frame++){traffic.update(frame/30,frame>12000);const cars=traffic.cars;for(let i=0;i<cars.length;i++){if(cars[i].speed<.01)stops++;for(let j=i+1;j<cars.length;j++){assert.ok(separated(corners(cars[i].pose),corners(cars[j].pose),cars[i].pose,cars[j].pose),'collision-free '+JSON.stringify({frame,i,j,a:cars[i],b:cars[j]}));minGap=Math.min(minGap,Math.hypot(cars[i].pose.x-cars[j].pose.x,cars[i].pose.z-cars[j].pose.z));}}}
assert.ok(traffic.cars.every(c=>c.laps>=3),'each car completes multiple laps');assert.ok(stops>6,'cars yield at crossings');
const before=JSON.stringify(traffic.cars);traffic.update(23999/30,true);assert.equal(JSON.stringify(traffic.cars),before,'frozen shared animation clock');
const old=traffic.cars[0].distance;traffic.update(9000,true);assert.ok(Math.abs(traffic.cars[0].distance-old)<.15,'resume cannot teleport');
reducedMotion=true;const paused=JSON.stringify(traffic.cars);traffic.update(9001,true);assert.equal(JSON.stringify(traffic.cars),paused,'live reduced-motion setting freezes cars');reducedMotion=false;traffic.update(9001.05,true);assert.notEqual(JSON.stringify(traffic.cars),paused,'motion resumes without teleporting');
const meshes=[];traffic.group.traverse(o=>{if(o.isMesh)meshes.push(o);});assert.equal(meshes.length,7,'six chassis batches and one shared contact shadow');assert.ok(meshes.every(m=>m.isInstancedMesh));
// Every physical part of the larger cars must fit the envelope checked above.
const transform = new T.Matrix4();
const point = new T.Vector3();
for (const mesh of meshes) {
 assert.equal(mesh.count,7,'six circulating cars and one stationary car in the marked bay');
 mesh.getMatrixAt(6,transform);
 const positions=mesh.geometry.getAttribute('position');
 for(let vertex=0;vertex<positions.count;vertex++){
  point.fromBufferAttribute(positions,vertex).applyMatrix4(transform);
  assert.ok(Math.abs(point.x-traffic.parkedCar.x)<=traffic.halfWidth+.00001);
  assert.ok(Math.abs(point.z-traffic.parkedCar.z)<=traffic.halfLength+.00001);
  assert.ok(point.x>=-5.8 && point.x<=-2.5 && point.z>=5.055 && point.z<=8.5,'parked car fits existing paint and clears its wheel stop');
 }
}
// The soft footprint is a separate ground instance. Measure real underside
// vertices for both the parked and moving lift heights, including cold weather.
const contact=traffic.group.getObjectByName('skimmer-contact');
assert.ok(contact && contact.material.transparent && !contact.material.depthWrite);
for(const i of [0,6]){
 const groundMatrix=new T.Matrix4();contact.getMatrixAt(i,groundMatrix);
 const ground=new T.Vector3().setFromMatrixPosition(groundMatrix);
 const pose=i===6?traffic.parkedCar:traffic.cars[i].pose;
 assert.ok(Math.hypot(ground.x-pose.x,ground.z-pose.z)<1e-4);
 let bottom=Infinity,top=-Infinity;
 for(const mesh of meshes.filter(m=>m!==contact)){
  mesh.getMatrixAt(i,transform);const vertices=mesh.geometry.attributes.position;
  const p=new T.Vector3();
  for(let j=0;j<vertices.count;j++){
   p.fromBufferAttribute(vertices,j).applyMatrix4(transform);
   bottom=Math.min(bottom,p.y);top=Math.max(top,p.y);
  }
 }
 assert.ok(bottom-ground.y>(i===6?.08:.15),'visible gap below floating vehicle '+i);
 assert.ok(top-ground.y<1.4,'hover silhouette stays below camera');
}
assert.ok(traffic.halfLength*2>3.25 && traffic.halfWidth*2>1.45,'street-scale car envelope');
// Compare the actual walking route to the entire swept body envelope of both
// traffic lanes, irrespective of the current traffic phase or camera pause.
vm.runInContext(fs.readFileSync(__dirname+'/../city-camera.js','utf8'),c);
const eye=new T.PerspectiveCamera(58,1.6,.1,300);
const walk=c.window.createHankouCamera(eye,{target:new T.Vector3()});
// Winter raises the cars to sit over the snow. Measure the top of the actual
// transformed geometry in this highest state for moving and parked vehicles.
handlers['itong:set-season']({detail:{season:'winter'}});
const maxBodyHeight=(instance)=>{
 let top=-Infinity;
 for(const mesh of meshes.filter(m=>m!==contact)){
  mesh.getMatrixAt(instance,transform);
  const vertices=mesh.geometry.getAttribute('position');
  for(let j=0;j<vertices.count;j++){
   point.fromBufferAttribute(vertices,j).applyMatrix4(transform);
   top=Math.max(top,point.y);
  }
 }
 return top;
};
const movingTop=maxBodyHeight(0),parkedTop=maxBodyHeight(6);
const profiles=[];
const addProfile=(pose,top)=>profiles.push({...pose,top,sin:Math.sin(pose.yaw),cos:Math.cos(pose.yaw)});
addProfile(traffic.parkedCar,parkedTop);
const sampleCount=8192;
for(const lane of traffic.lanes){
 for(let i=0;i<sampleCount;i++)addProfile(lane.pose(lane.length*i/sampleCount),movingTop);
}
const previous=eye.position.clone(),entrance=eye.position.clone();
let maxStep=0, minEyeGap=Infinity, minEyeHeight=Infinity;
const endMs=walk.duration*1000;
assert.ok(Number.isFinite(endMs)&&endMs>0);
const steps=Math.ceil(endMs/10);
for(let i=0;i<=steps;i++){
 const t=i*endMs/steps;
 walk.update(t,true);
 const {x,y,z}=eye.position;
 maxStep=Math.max(maxStep,eye.position.distanceTo(previous));
 previous.copy(eye.position);
 minEyeHeight=Math.min(minEyeHeight,y);
 for(const p of profiles){
  const dx=x-p.x, dz=z-p.z;
  if(Math.abs(dx)>4||Math.abs(dz)>4)continue;
  const dw=Math.abs(dx*p.cos-dz*p.sin)-traffic.halfWidth;
  const dl=Math.abs(dx*p.sin+dz*p.cos)-traffic.halfLength;
  const vertical=Math.max(y-p.top,0);
  minEyeGap=Math.min(minEyeGap,Math.hypot(Math.max(dw,0),Math.max(dl,0),vertical));
 }
}
walk.update(endMs+10,true);
assert.equal(walk.state,'door','the route settles at the lab after one pass');
assert.equal(walk.progress,1);
assert.ok(eye.position.distanceTo(entrance)<.015,'arrives at the entrance pose');
assert.ok(maxStep<.40,'sweep covers every transition through arrival');
// Allow one camera step for the unsampled arc and the sweep of a car corner
// over half a lane sample, including the rotation at the tightest turn.
const tightestTurn=Math.min(...traffic.lanes.map(lane=>lane.turnRadius));
const cornerSpeed=1+Math.hypot(traffic.halfWidth,traffic.halfLength)/tightestTurn;
const vehicleStep=Math.max(...traffic.lanes.map(lane=>lane.length))*cornerSpeed/(2*sampleCount);
assert.ok(minEyeGap-maxStep-vehicleStep>.20,'walk and car body swept envelopes remain separated');
assert.ok(minEyeHeight>1.65,'camera stays above the vehicles');
console.log(JSON.stringify({minimumEyeToCarGap:minEyeGap,conservativeEyeClearance:minEyeGap-maxStep-vehicleStep}));
console.log(JSON.stringify({status:'PASS',routeSamples:16384,simulationSeconds:800,laps:traffic.cars.map(c=>c.laps),minimumCenterGap:minGap,crosswalkStoppedFrames:stops,trafficDrawBatches:meshes.length}));
