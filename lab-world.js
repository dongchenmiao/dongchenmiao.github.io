/* Seasonal diorama extension. All new scenery is real geometry; no homepage changes. */
(() => {
 'use strict';
 window.buildSeasonalWorld=({THREE:T,scene,interior:s,roof,builder,merge})=>{
  const {box,cyl,sphere,tube}=s;
  const wood='#b99a73',dark='#304b55',paper='#dfdec8',mint='#7fa99b';
  // A lived-in reading corner, with individual cushions and a folded throw.
  box(1.85,.28,.72,-2.45,.79,.22,'#547575');box(1.85,.56,.17,-2.45,1.12,-.08,'#668986');
  for(const x of [-3.43,-1.47])box(.16,.48,.85,x,.99,.22,dark);
  for(const x of [-2.91,-1.99]){box(.82,.14,.57,x,.98,.28,'#84a39a');box(.36,.32,.12,x,1.2,.05,x<-2.5?'#c7a57e':'#c6cdb6',{rotationZ:.13});}
  box(.4,.035,.66,-2.4,1.07,.3,'#d8c5a4');for(let i=0;i<5;i++)box(.012,.005,.65,-2.57+i*.08,1.092,.3,'#8eaa9b',{outline:false});
  // Meeting table and two stools occupy the center, not the entrance corridor.
  cyl(.73,.73,.09,-.2,1.2,-2.45,wood);cyl(.09,.13,.63,-.2,.84,-2.45,dark);cyl(.4,.4,.05,-.2,.52,-2.45,dark);
  for(const z of [-3.55,-1.35]){cyl(.3,.3,.13,-.2,.86,z,'#7b9992');for(const x of [-.38,-.02])box(.045,.32,.045,x,.66,z,dark);}
  box(.33,.025,.25,-.42,1.265,-2.45,paper,{rotationY:.2});box(.25,.03,.3,.07,1.27,-2.65,'#6c938d',{rotationY:-.2});
  for(const x of [-.52,.17]){cyl(.055,.055,.1,x,1.31,-2.16,'#d8cdb0');cyl(.045,.045,.004,x,1.364,-2.16,'#554d42');}
  // Bookcase against the rear wall; books share a small material palette for merging.
  const bookColors=['#af8572','#759997','#b3ad87','#657f91'];
  for(const x of [-1.75,1.15])box(.08,1.13,.46,x,1.07,-4.98,dark);
  for(const y of [.54,1.05,1.59])box(2.98,.065,.5,-.3,y,-4.98,wood);
  for(let row=0;row<2;row++)for(let j=0;j<15;j++){const h=.25+(j%4)*.045;box(.11,h,.29,-1.58+j*.18,.59+row*.51+h/2,-4.94,bookColors[j%4]);box(.065,.012,.006,-1.58+j*.18,.68+row*.51,-4.789,paper,{outline:false});}
  // Acoustic ceiling baffles follow the roof visibility, exposing the room from above.
  const rs=builder(roof);for(let j=0;j<7;j++)rs.box(.13,.12,3.7,-4.6+j*.52,3.74,-2.7,'#b3a083');
  // Desk detail: headphones, pencil cup, note stack, and cable routing.
  const ring=new T.Mesh(new T.TorusGeometry(.13,.018,6,18,Math.PI),s.mat(dark));ring.position.set(-2.08,1.43,-3.68);s.add(ring);
  for(const x of [-2.21,-1.95])box(.05,.12,.06,x,1.38,-3.68,dark);
  cyl(.065,.055,.14,-4.99,1.4,-3.48,mint);for(let j=0;j<4;j++)cyl(.009,.009,.22,-5.02+j*.02,1.51,-3.48,bookColors[j]);
  for(let j=0;j<3;j++)box(.26,.012,.21,-2.6,1.32+j*.018,-3.38,paper,{rotationY:j*.08});
  tube([[-4.4,1.35,-4.4],[-4.4,1.12,-4.45],[-3.8,.68,-4.45],[-2.2,.68,-4.3]],.012,dark);
  // A wall clock, coat rail and storage boxes make the studio feel occupied.
  const clock=new T.Mesh(new T.CylinderGeometry(.2,.2,.04,24),s.mat(paper));clock.rotation.x=Math.PI/2;clock.position.set(-5.03,3.03,-5.49);s.add(clock);
  tube([[-5.03,3.03,-5.46],[-5.03,3.17,-5.46]],.012,dark);tube([[-5.03,3.03,-5.45],[-4.93,2.98,-5.45]],.012,dark);
  box(.055,.07,1.13,-5.49,2.32,-1.28,wood);for(let j=0;j<3;j++){box(.1,.22,.05,-5.4,2.2,-1.65+j*.34,dark);box(.12,.56,.25,-5.34,1.9,-1.65+j*.34,bookColors[j]);}
  for(let j=0;j<3;j++){box(.38,.2,.32,2.95,3.06,-1.7+j*.34,'#b7ac8c');box(.19,.045,.006,2.95,3.06,-1.534+j*.34,paper,{outline:false});}
  const neighborhood=new T.Group();neighborhood.name='companion-buildings';scene.add(neighborhood);const n=builder(neighborhood),cityGroups=[];
  // The original slab and its single planar reflector now cover the whole neighborhood.
  // Neighbors sit only behind / left of the lab. The street and main portal remain clear.
  const buildings=[{x:-2,z:-48,w:16.4,d:7.4,h:13.8,color:'#62777c'}];
  const snowCaps=new T.Group();snowCaps.name='seasonal-snow-caps';scene.add(snowCaps);const sn=builder(snowCaps);
  // Four painted building elevations share an atlas. UVs follow floor height
  // and bay width, so reducing a volume exposes fewer stories rather than
  // shrinking an entire tower of windows into a machine room.
  function elevationMap(file){
   const texture=typeof Image==='function' ? new T.TextureLoader().load('./materials/'+file) : new T.Texture();
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
   return texture;
  }
  const elevationAtlas=elevationMap('city-elevations.webp'),roomLights=elevationMap('city-elevations-lamps.webp');
  const elevationPaint=new T.MeshStandardMaterial({color:'#f3eeed',map:elevationAtlas,vertexColors:true,
   roughness:.96,metalness:0,emissive:'#ffe5c5',emissiveMap:roomLights,emissiveIntensity:.84});
  elevationPaint.userData.paintedElevation=true;
  elevationPaint.onBeforeCompile=shader=>{
   const weather=()=>scene.userData.weatherTransition;
   shader.uniforms.elevationSun={get value(){return weather()?.daylight||0;}};
   shader.uniforms.elevationSnow={get value(){return weather()?.snowfall||0;}};
   shader.fragmentShader='uniform float elevationSun,elevationSnow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float elevationDusk=max(0.,1.-elevationSun-elevationSnow);
    vec3 direct=outgoingLight-totalEmissiveRadiance;
    float aerial=smoothstep(32.,109.,length(vViewPosition));
    vec3 elevationNormal=inverseTransformDirection(normal,viewMatrix);
    float west=smoothstep(-.35,.76,dot(elevationNormal,vec3(-.71,.12,.46)));
    vec3 duskInk=mix(vec3(.49,.51,.75),vec3(.75,.62,.72),west);
    vec3 painted=diffuseColor.rgb*(.73+.17*elevationSun);
    // The atlas contains the ochres and pinks of a late-summer evening.
    // Neutralize the painted light on the outside walls under a snow sky;
    // the room-light mask is added afterwards, confined to occupied bays.
    vec3 winterTint=mix(vec3(.83,.94,1.035),vec3(.94,.99,1.035),west);
    vec3 winterPaint=mix(vec3(dot(painted,vec3(.2126,.7152,.0722))),painted,.46-.18*aerial)*winterTint;
    vec3 winterLight=mix(vec3(dot(direct,vec3(.2126,.7152,.0722))),direct,.68);
    vec3 block=mix(mix(direct,painted,.68),mix(winterLight,winterPaint,.32),elevationSnow);
    block*=mix(vec3(1.),duskInk,elevationDusk*(.61+.39*aerial));
    vec3 windowLight=mix(vec3(1.),vec3(1.17,.83,.53),elevationDusk);
    outgoingLight=block+totalEmissiveRadiance*windowLight*(.92-.84*elevationSun-.31*elevationSnow);
    #include <opaque_fragment>`);
  };
  elevationPaint.customProgramCacheKey=()=> 'hankou-seasonal-elevation-v2';
  function paintBlock(group,snowGroup,plot,index){
   const [x,z,w,d,h]=plot,n=builder(group),sn=builder(snowGroup);
   const kind=index%4, flip=index%2?-1:1, tall=h>17;
   const ink=['#655868','#60616f','#775f63','#6b6670'][kind];
   const trim=['#b39994','#a09c91','#c59f88','#b4a095'][kind];
   function mass(cx,cz,width,depth,base,top,variant=kind){
    const height=top-base, geometry=new T.BoxGeometry(width,height,depth);
    const uv=geometry.getAttribute('uv'),normals=geometry.getAttribute('normal');
    const faceColors=[];
    for(let i=0;i<uv.count;i++){
     const nx=normals.getX(i),ny=normals.getY(i),nz=normals.getZ(i);
     const side=nx!==0,span=side?depth:width,tile=(variant+(side?1:0))%4;
     const us=uv.getX(i),vs=uv.getY(i);
     // Twelve bays and sixteen floors in each source panel.
     const widthFraction=Math.min(.993,span/20.6),heightFraction=Math.min(.982,height/29.6);
     const offset=(1-widthFraction)*((index%3)*.44+.035);
     uv.setXY(i,(tile+offset+widthFraction*us)/4,
       ny!==0?.996:.003+heightFraction*vs);
     const tone=ny>0?1.0:side?(nx<0?.92:.74):(nz>0?1:.82);
     faceColors.push(tone*(ny===0?1:.73),tone*(side?.93:.98),tone*(side?1.00:.97));
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(faceColors,3));
    const shell=new T.Mesh(geometry,elevationPaint);
    shell.position.set(cx,(base+top)/2,cz);shell.castShadow=true;shell.receiveShadow=true;n.add(shell);
    n.box(width+.14,.125,depth+.14,cx,top+.035,cz,ink,{outline:false});
    sn.box(width+.15,.045,depth+.15,cx,top+.122,cz,'#d5dce1',{outline:false});
   }
   // Align a real stack of gallery slabs to the loggias printed on the sheet.
   // Their returns break the silhouette and cast at rainy street-level angles.
   function balconyStack(cx,cz,width,depth,base,top,side,variant){
    const span=side?depth:width,tile=(variant+(side?1:0))%4;
    const extent=Math.min(.993,span/20.6),offset=(1-extent)*((index%3)*.44+.035);
    const centres=[[.095,.685],[.47],[.285,.925],[.105,.61]][tile];
    const chosen=centres.find(bay=>bay>offset+.07&&bay<offset+extent-.07);
    if(chosen===undefined)return;
    const u=((chosen-offset)/extent-.5)*span, bw=Math.min(2.75,span*.34);
    const edge=side?cx-width/2:cz+depth/2;
    const bx=side?edge-.165:cx+u,bz=side?cz+u:edge+.165;
    const concrete='#99918c',reveal='#767779';
    for(let y=base+.42;y+.78<top;y+=1.85){
     n.box(side?.39:bw,.094,side?bw:.39,bx,y,bz,concrete,{outline:false});
     n.box(side?.058:bw-.05,.19,side?bw-.05:.058,
       bx-(side?.17:0),y+.13,bz+(side?0:.17),reveal,{outline:false});
     if(top<18)sn.box(side?.39:bw,.027,side?bw:.39,bx,y+.062,bz,'#d6dfe1',{outline:false});
    }
   }
   const podium=h*(tall?[.70,.60,.76,.65][kind]:[.67,.80,.69,.73][kind]);
   mass(x,z,w,d,.16,podium);
   balconyStack(x,z,w,d,.16,podium,false,kind);
   balconyStack(x,z,w,d,.16,podium,true,kind);
   const upperW=w*[.59,.73,.54,.68][kind], upperD=d*[.75,.65,.72,.67][kind];
   const upperX=x+flip*(w-upperW)*.36,upperZ=z-(d-upperD)*.27, crown=h*(tall?.945:.96);
   mass(upperX,upperZ,upperW,upperD,podium+.09,crown,(kind+2)%4);
   // A vertical stair bay connects the roof to a street-facing entrance.
   const spineW=Math.max(1.08,w*.085),spineX=x+flip*w*.31;
   // Stone-faced stair bays carry their glazed landings;
   // the outside elevator spine occupies only one bay of each frontage.
   const pier=['#62777c','#91938a','#af5951','#62777c'][kind];
   const slotGlass=['#355261','#365261','#304b59','#7b9b9c'][kind];
   n.box(spineW,podium,.22,spineX,.16+podium/2,z+d/2+.015,pier,{outline:false});
   for(let floor=1;floor*1.9<podium-.5;floor++)
    n.box(spineW*.37,1.02,.032,spineX,.48+floor*1.9,z+d/2+.142,slotGlass,{outline:false});
   // Lift houses, roofs over the stair and occasional antennae have distinct
   // silhouettes against the sky and fit inside the original street parcel.
   if(kind===0||kind===2){
    n.box(upperW*.35,h-crown,upperD*.46,upperX-flip*upperW*.22,(h+crown)/2,upperZ,trim,{outline:false});
    n.box(upperW*.39,.12,upperD*.5,upperX-flip*upperW*.22,h+.04,upperZ,ink,{outline:false});
    if(tall)n.cyl(.025,.07,1.2,upperX+upperW*.22,crown+.70,upperZ,'#52606a',{radialSegments:6,outline:false});
   }else{
    const posts=upperW*.25;
    for(const dx of [-posts,posts])for(const dz of [-.6,.6])
     n.box(.10,h-crown,.10,upperX+dx,(h+crown)/2,upperZ+dz,ink,{outline:false});
    n.box(2*posts+.38,.14,1.65,upperX,h+.04,upperZ,trim,{outline:false});
   }
  }
  for(const [bi,b] of buildings.entries()){
   const district=new T.Group(),districtSnow=new T.Group();district.name='residential-block-'+bi;neighborhood.add(district);snowCaps.add(districtSnow);cityGroups.push({owner:'neighbor-'+bi,group:district,snow:districtSnow});
   paintBlock(district,districtSnow,[b.x,b.z,b.w,b.d,b.h],1);
  }
  // Faceted Zifeng core, asymmetric silver blades, rounded spine and long spire.
  const zifeng=new T.Group();zifeng.name='zifeng-tower';zifeng.position.set(-8,0,-64);zifeng.scale.setScalar(1.12);neighborhood.add(zifeng);const zf=builder(zifeng);
  const zifengSnow=new T.Group();zifengSnow.position.copy(zifeng.position);zifengSnow.scale.copy(zifeng.scale);snowCaps.add(zifengSnow);const zs=builder(zifengSnow);
  zf.box(7.1,1.1,6.8,0,.65,0,'#6b8182');zf.box(6,1.15,5.8,0,1.7,0,'#8a9a96');zs.box(7.1,.09,6.8,0,1.25,0,'#e1e8e7');
  const towerPlan=new T.Shape();[[-1.6,-2.5],[1.6,-2.5],[2.4,-1.7],[2.4,1.7],[1.6,2.5],[-1.6,2.5],[-2.4,1.7],[-2.4,-1.7]].forEach(([x,z],i)=>i?towerPlan.lineTo(x,-z):towerPlan.moveTo(x,-z));towerPlan.closePath();
  const tg=new T.ExtrudeGeometry(towerPlan,{depth:22.7,bevelEnabled:false});tg.rotateX(-Math.PI/2);const core=new T.Mesh(tg,zf.mat('#4a7380'));core.position.y=.2;core.castShadow=true;core.receiveShadow=true;zf.add(core);
  zf.cyl(.56,.62,25.7,.38,13.05,2.12,'#6c919c',{radialSegments:18});
  const bladeOffsets=[];scene.userData.zifengBladeOffsets=bladeOffsets;
  const blade=(x,y,z,w,h,angle)=>{bladeOffsets.push({x,y,z,angle});const a=new T.Shape();a.moveTo(-w/2,0);a.lineTo(w/2,.7);a.lineTo(w/2,h);a.lineTo(-w/2,h-1.1);a.closePath();const m=new T.Mesh(new T.ExtrudeGeometry(a,{depth:.18,bevelEnabled:false}),zf.mat('#a4b6b4'));m.position.set(x,y,z);m.rotation.y=angle;m.castShadow=true;zf.add(m);};
  blade(-.45,5.8,2.57,3.9,7.2,0);blade(.15,12.5,2.57,3.5,6.9,0);blade(-.32,18.8,2.57,2.8,6.3,0);blade(.15,24.2,1.65,1.7,3,0);
  blade(2.47,7.1,-.2,3.4,9.1,Math.PI/2);blade(2.47,17.1,-.2,2.8,7.4,Math.PI/2);blade(-2.47,11.5,.05,3.1,10.8,-Math.PI/2);blade(0,15,-2.57,3.5,9.5,Math.PI);
  for(let j=0;j<43;j++){const y=1.2+j*.5;zf.box(3.1,.022,.022,0,y,2.52,'#91aaa9',{outline:false});zf.box(.022,.022,3.3,2.42,y,0,'#7e999d',{outline:false});zf.box(3.1,.022,.022,0,y,-2.52,'#8da7a6',{outline:false});}
  for(const x of [-1.45,-.95,-.45,.05,.55,1.05,1.45])zf.box(.022,21.7,.022,x,11.3,2.535,'#a8bab2',{outline:false});
  for(const z of [-1.5,-.9,-.3,.3,.9,1.5])zf.box(.022,21.7,.022,2.435,11.3,z,'#88a4a6',{outline:false});
  zf.cyl(.06,.20,3.8,.38,28.05,2.12,'#b6c6bf',{radialSegments:12});zf.cyl(.025,.06,1.1,.38,30.45,2.12,'#d0d8c9',{radialSegments:8});
  zf.label('紫峰 · ZIFENG',3.4,.34,0,1.58,2.94,{bg:'transparent',fg:'#e0e7d6',fontSize:96});
  // North Building, based on the university archive's front elevation:
  // a tall central stone tower, lower symmetrical wings, rectangular window bays,
  // steep grey tiled roofs and climbing ivy. The model now stands beside the
  // lab, rather than disappearing behind it. All coordinates below are local.
  const campus=new T.Group();campus.name='nanjing-university';campus.position.set(-11,0,-33);campus.scale.setScalar(2.0);neighborhood.add(campus);const u=builder(campus);
  const campusSnow=new T.Group();campusSnow.position.copy(campus.position);campusSnow.scale.copy(campus.scale);snowCaps.add(campusSnow);const us=builder(campusSnow);
  const stone='#91938a',trim='#b8b8a8',windowInk='#2e484d',tile='#455957';
  // Mesh-built curved hip roof: the eaves lift slightly, the upper slopes steepen.
  const roofHip=(x,y,z,w,d,h,color,build=n,snowBuild=null)=>{
   const positions=[],levels=[[0,1], [.20,.84], [.66,.48], [1,.12]];
   const corners=(yy,k)=>[[-w*k/2,yy,-d*k/2],[w*k/2,yy,-d*k/2],[w*k/2,yy,d*k/2],[-w*k/2,yy,d*k/2]];
   for(let j=0;j<3;j++){const a=corners(levels[j][0]*h,levels[j][1]),b=corners(levels[j+1][0]*h,levels[j+1][1]);for(let k=0;k<4;k++){const l=(k+1)%4;positions.push(...a[k],...b[k],...a[l],...a[l],...b[k],...b[l]);}}
   const top=corners(h,.12);positions.push(...top[0],...top[2],...top[1],...top[0],...top[3],...top[2]);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();
   const m=new T.Mesh(g,build.mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;build.add(m);
   build.box(w,.10,d,x,y-.035,z,color);
   build.box(w*.15,.09,.09,x,y+h+.025,z,'#697a70');
   if(['#3d5058','#3e525b','#3f5259','#40545b'].includes(color)){
    // Ribs follow each of the four existing hip faces, ending below the ridge.
    for(let face=0;face<4;face++){
     const span=face%2?d:w,count=Math.max(3,Math.floor(span/.3));
     for(let i=1;i<count;i++){
      const t=i/count,points=levels.map(([yy,k])=>{const a=corners(yy*h,k)[face],b=corners(yy*h,k)[(face+1)%4];return [x+a[0]*(1-t)+b[0]*t,y+a[1]+.014,z+a[2]*(1-t)+b[2]*t];});
      for(let j=0;j<points.length-1;j++){
       const a=new T.Vector3(...points[j]),b=new T.Vector3(...points[j+1]),delta=b.clone().sub(a);
       const rib=new T.Mesh(new T.CylinderGeometry(.009,.009,delta.length(),4,1,true),build.mat('#617176'));
       rib.position.copy(a).add(b).multiplyScalar(.5);rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());rib.receiveShadow=true;build.add(rib);
      }
     }
    }
   }
   if(snowBuild){const snowRoof=new T.Mesh(g.clone(),snowBuild.mat('#e1e8e8'));snowRoof.position.set(x,y+.055,z);snowBuild.add(snowRoof);}
   return m;
  };
  // Long hipped-gable wing roofs, not pyramids: a near-full-length ridge with
  // curved eaves. Proportions and rectilinear openings follow the official elevation.
  const wingRoof=(x,w)=>{
   const levels=[[0,1,1],[.18,.98,.82],[.65,.95,.38],[1,.91,.025]],v=[];
   const corners=(h,kx,kz)=>[[-w*kx/2,h,-2.25*kz],[w*kx/2,h,-2.25*kz],[w*kx/2,h,2.25*kz],[-w*kx/2,h,2.25*kz]];
   for(let j=0;j<3;j++){const a=corners(levels[j][0]*1.3,levels[j][1],levels[j][2]),b=corners(levels[j+1][0]*1.3,levels[j+1][1],levels[j+1][2]);for(let k=0;k<4;k++){let q=(k+1)%4;v.push(...a[k],...b[k],...a[q],...a[q],...b[k],...b[q]);}}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();const m=new T.Mesh(geo,u.mat(tile));m.position.set(x,2.7,0);m.castShadow=true;m.receiveShadow=true;u.add(m);
   const winterRoof=new T.Mesh(geo.clone(),us.mat('#e1e8e8'));winterRoof.position.set(x,2.755,0);us.add(winterRoof);
   u.box(w*.92,.09,.13,x,4.02,0,'#7c8980');u.box(w,.10,4.52,x,2.68,0,tile);
   for(let j=0;j<Math.round(w/.26);j++){const xx=x-w/2+.14+j*.26;u.tube([[xx,2.73,2.25],[xx,2.95,1.8],[xx,3.55,.88],[xx,4.0,.08]],.012,'#748078');}
  };
  u.box(12.6,.18,5.2,0,.09,0,'#a4aaa0');
  for(const x of [-3.75,3.75]){u.box(4.95,2.35,3.85,x,1.4,0,stone);u.box(4.98,.18,3.92,x,.3,0,'#677b76');u.box(5,.12,3.95,x,1.4,0,trim);u.box(5.05,.14,4,x,2.61,0,trim);wingRoof(x,5.35);}
  for(const x of [-5.75,-4.78,-3.81,-2.84,-1.87,1.87,2.84,3.81,4.78,5.75])for(const y of [.88,2.0]){u.box(.55,.81,.035,x,y,-1.947,'#304752');u.box(.035,.80,.025,x,y,-1.973,'#a3aaa2');u.box(.54,.035,.025,x,y,-1.973,'#a3aaa2');}
  // Tall slender tower: one narrow opening per intermediate floor, three at top.
  u.box(2.3,5.92,4.15,0,3.16,.10,stone);u.box(2.45,.22,4.3,0,.31,.10,'#6c7f76');
  for(const x of [-1.06,1.06])u.box(.16,5.72,.15,x,3.2,2.24,'#a4a99a');
  const rectangularWindow=(x,y,z,w,h)=>{
   u.box(w,h,.045,x,y,z,windowInk);
   for(const xx of [x-w/2-.025,x+w/2+.025])u.box(.045,h+.09,.06,xx,y,z+.025,trim);
   for(const yy of [y-h/2-.025,y+h/2+.025])u.box(w+.14,.05,.08,x,yy,z+.035,trim);
   u.box(.035,h,.025,x,y,z+.065,'#879e91',{outline:false});u.box(w,.035,.025,x,y,z+.065,'#879e91',{outline:false});
  };
  for(const x of [-5.75,-4.78,-3.81,-2.84,-1.87,1.87,2.84,3.81,4.78,5.75])for(const y of [.88,2.0])rectangularWindow(x,y,1.95,.52,.78);
  for(const y of [3.55,4.65])rectangularWindow(0,y,2.205,.46,.65);
  for(const x of [-.65,0,.65])rectangularWindow(x,5.65,2.205,.43,.69);
  // Two projecting white stone balconies, including fine open balusters.
  const balcony=(y,w)=>{u.box(w,.11,.6,0,y,2.4,trim);u.box(w,.075,.075,0,y+.4,2.68,trim);for(let j=0;j<9;j++)u.box(.04,.34,.04,-w/2+.08+j*(w-.16)/8,y+.22,2.68,trim);for(const x of [-w/2+.04,w/2-.04])u.box(.07,.4,.55,x,y+.23,2.42,trim);};
  balcony(5.17,1.94);balcony(1.58,1.8);
  for(const x of [-.53,0,.53])rectangularWindow(x,2.05,2.205,.4,.72);
  u.box(1.13,1.15,.12,0,.88,2.22,'#625c49');u.box(.035,1.15,.025,0,.88,2.29,'#b6b09b');
  for(const x of [-.65,.65])u.box(.13,1.3,.22,x,.95,2.27,trim);
  u.box(1.5,.15,.35,0,1.62,2.3,trim);
  for(let j=0;j<4;j++)u.box(2.0-j*.13,.08,1.35-j*.22,0,.08+j*.08,2.6,trim);
  // Tower's hipped lower eaves and raised triangular front gable.
  roofHip(0,6.15,.1,3.05,4.8,.52,tile,u,us);
  const pediment=new T.Shape();pediment.moveTo(-.95,0);pediment.lineTo(.95,0);pediment.lineTo(0,.78);pediment.closePath();const face=new T.Mesh(new T.ShapeGeometry(pediment),u.mat('#b2ac8f'));face.position.set(0,6.35,2.08);u.add(face);
  u.tube([[-1.02,6.34,2.12],[0,7.16,2.12],[1.02,6.34,2.12]],.075,tile);
  u.tube([[-1.02,6.36,-1.91],[0,7.16,-1.91],[1.02,6.36,-1.91]],.075,tile);
  u.box(.11,.11,4.1,0,7.16,.10,tile);
  const gableVertices=[-1.02,6.34,-1.91,0,7.16,-1.91,-1.02,6.34,2.12,-1.02,6.34,2.12,0,7.16,-1.91,0,7.16,2.12,0,7.16,-1.91,1.02,6.34,-1.91,0,7.16,2.12,0,7.16,2.12,1.02,6.34,-1.91,1.02,6.34,2.12];
  for(let j=0;j<gableVertices.length;j+=9)for(let k=0;k<3;k++){const v=gableVertices[j+3+k];gableVertices[j+3+k]=gableVertices[j+6+k];gableVertices[j+6+k]=v;}
  const gableGeometry=new T.BufferGeometry();gableGeometry.setAttribute('position',new T.Float32BufferAttribute(gableVertices,3));gableGeometry.computeVertexNormals();scene.userData.gableMinimumUpNormal=Math.min(...gableGeometry.getAttribute('normal').array.filter((_,i)=>i%3===1));const gableRoof=new T.Mesh(gableGeometry,u.mat(tile));gableRoof.castShadow=true;u.add(gableRoof);const gableSnow=new T.Mesh(gableGeometry.clone(),us.mat('#e1e8e8'));gableSnow.position.y=.05;us.add(gableSnow);
  // A tiny red roof star is visible in the official current building photograph.
  const star=new T.Shape();for(let j=0;j<10;j++){let a=Math.PI/2+j*Math.PI/5,r=j%2?.11:.25;const x=Math.cos(a)*r,y=Math.sin(a)*r;j?star.lineTo(x,y):star.moveTo(x,y);}star.closePath();const emblem=new T.Mesh(new T.ShapeGeometry(star),u.mat('#b55d4a'));emblem.position.set(0,6.64,2.16);u.add(emblem);
  // Slate courses, stone wall lines and ivy remain restrained at miniature scale.
  for(let j=0;j<10;j++)for(const x of [-3.75,3.75])u.box(4.94,.014,.012,x,.4+j*.22,1.94,'#7a8279',{outline:false});
  for(const x of [-6.24,6.24])for(const z of [-1.25,0,1.25])for(const y of [.88,2.0]){u.box(.035,.72,.5,x,y,z,windowInk);u.box(.07,.06,.66,x,y-.39,z,trim);}
  // Each climbing stem follows a mortar joint before branching. Fold the two
  // sides of each ivy leaf about its midrib to catch different amounts of light.
  const leafVertices=[[],[],[]];
  const leafPigments=['#345952','#52735b','#869266'];
  for(const side of [-1,1]){
   for(let strand=0;strand<3;strand++){
    const baseX=side*(1.12+.09*strand),height=5.34-.67*strand+(side>0?.21:0);
    const stem=[];
    for(let k=0;k<=22;k++){
     const f=k/22,x=baseX+side*(.08*Math.sin(f*12+strand)+.24*f*strand),y=.29+f*height;
     stem.push([x,y,2.315]);
     if(k<2)continue;
     const hand=(k+strand)%2?1:-1,reach=.08+.07*(1+Math.sin(k*2.13+strand));
     const top=[x,y,2.321], tip=[x+hand*reach,y-.12,2.335];
     const mid=[x+hand*reach*.49,y-.064,2.366],outer=[x+hand*reach*.81,y+.033,2.331],inner=[x-hand*.027,y-.097,2.329];
     const vertices=leafVertices[(k+strand*2)%3];
     vertices.push(...top,...mid,...outer,...outer,...mid,...tip,...tip,...mid,...inner,...inner,...mid,...top);
    }
    const path=new T.CatmullRomCurve3(stem.map(v=>new T.Vector3(...v)));
    const stemGeometry=new T.TubeGeometry(path,stem.length-1,.009,4,false);
    u.add(new T.Mesh(stemGeometry,u.mat('#57694a')));
   }
  }
  leafVertices.forEach((vertices,i)=>{
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
   const material=new T.MeshStandardMaterial({color:leafPigments[i],side:T.DoubleSide,roughness:.92});
   u.add(new T.Mesh(geometry,material));
  });

  // A small forecourt with a framed lawn, path, lamp posts and benches.
  u.box(8.8,.12,2.7,0,.11,4.55,'#607c69');const campusGardenPath=u.box(1.9,.025,3.0,0,.19,4.6,'#929f9b');
  for(const x of [-3.5,3.5]){u.box(1.55,.12,.42,x,.52,4.8,'#a98f6d');u.box(1.55,.38,.08,x,.73,4.62,'#a98f6d');for(const dx of [-.58,.58])u.box(.07,.37,.3,x+dx,.31,4.8,'#475f58');}
  for(const x of [-2.2,2.2]){u.cyl(.035,.07,1.8,x,1.03,3.4,'#485e59');u.box(.22,.3,.22,x,2.05,3.4,'#d8d3ab',{emissive:'#dbcf9e',emissiveIntensity:.65});}
  us.box(8.8,.10,2.7,0,.24,4.55,'#e1e8e8');us.box(1.85,.06,2.7,0,.28,4.55,'#d5e0e2');
  // Photo-checked Gulou gate: four rectangular piers and three openings.
  // The lower side portals and broad flat central lintel are not a paifang.
  const entry=new T.Group();entry.position.set(0,0,8.8);entry.rotation.y=0;entry.scale.setScalar(1.02);campus.add(entry);const g=builder(entry),gateStone='#c6cabd';
  window.itongElevations?.dressGate?.(T,g);
  for(const x of [-3.2,-1.55,1.55,3.2]){const inner=Math.abs(x)<2;g.box(inner?.48:.42,inner?2.35:1.78,.66,x,inner?1.27:.98,0,gateStone);g.box(inner?.63:.57,.23,.83,x,.19,0,'#9da99e');}
  g.box(3.65,.45,.72,0,2.38,0,gateStone);g.box(4.1,.13,.95,0,2.67,0,'#d4d7c9');g.box(1.0,.18,.56,0,2.82,0,gateStone);
  for(const x of [-2.38,2.38]){g.box(1.85,.27,.64,x,1.84,0,gateStone);g.box(2,.1,.78,x,2.03,0,'#d1d6c7');}
  g.label('南京大学',2.65,.37,0,2.39,.375,{bg:'transparent',fg:'#9b8048',fontSize:200});
  for(const [x,words] of [[-1.55,'严肃活泼'],[1.55,'团结紧张']])for(let j=0;j<4;j++)g.label(words[j],.27,.29,x,1.72-j*.34,.415,{bg:'transparent',fg:'#a26051',fontSize:190});
  g.cyl(.018,.025,1.15,0,3.48,0,'#aeb9ad');g.box(.42,.25,.018,.21,3.85,0,'#b25c4d');
  for(const x of [-1.04,1.04,-2.45,2.45])g.sphere(.14,x,.24,.7,'#9ca89c');
  const entrySnow=new T.Group();entrySnow.position.copy(entry.position);entrySnow.rotation.copy(entry.rotation);entrySnow.scale.copy(entry.scale);campusSnow.add(entrySnow);const gs=builder(entrySnow);gs.box(4.1,.065,.95,0,2.77,0,'#e5ebeb');for(const x of [-2.38,2.38])gs.box(2,.065,.78,x,2.12,0,'#e5ebeb');

  // A small Ming city-wall gate makes the low eastern edge recognizably Nanjing.
  const wallGroup=new T.Group();wallGroup.position.set(-55.5,0,-22);wallGroup.scale.setScalar(1.2);neighborhood.add(wallGroup);const wall=builder(wallGroup);const wallSnow=new T.Group();wallSnow.position.copy(wallGroup.position);wallSnow.scale.copy(wallGroup.scale);snowCaps.add(wallSnow);const ws=builder(wallSnow);
  for(const x of [5.8,8.8])wall.box(1.65,2.25,2.7,x,1.1,-11.3,'#737d79');
  wall.box(4.65,.72,2.7,7.3,2.52,-11.3,'#737d79');
  const gateArch=new T.Mesh(new T.TorusGeometry(.68,.15,6,18,Math.PI),wall.mat('#9a9e8d'));gateArch.position.set(7.3,1.37,-9.91);wall.add(gateArch);
  for(let j=0;j<8;j++)wall.box(.36,.37,.42,5.15+j*.61,3.05,-10.14,'#8a9388');
  for(let j=0;j<6;j++)wall.box(4.6,.025,.025,7.3,.3+j*.39,-9.93,'#536661',{outline:false});
  wall.box(2.4,1.12,1.8,7.3,3.45,-11.3,'#8f806c');roofHip(7.3,4.35,-11.3,2.95,2.25,1.05,'#435b5c',wall,ws);
  wall.label('金陵 · NANJING',2.6,.3,7.3,2.51,-9.92,{bg:'#596c68',fg:'#dedac1',fontSize:80});
  // Snow ledges on landmark roofs remain a single merged seasonal group.

  // Nanjing Drum Tower, modeled from the inspected official present-day photograph:
  // broad red three-arch platform, compact double-eaved hall, two stair shelters.
  const gulou=new T.Group();gulou.name='nanjing-drum-tower';gulou.position.set(-19.8,0,-2);gulou.rotation.y=0;gulou.scale.set(1.30,1.45,1.45);neighborhood.add(gulou);const gu=builder(gulou);
  const gulouSnow=new T.Group();gulouSnow.position.copy(gulou.position);gulouSnow.rotation.copy(gulou.rotation);gulouSnow.scale.copy(gulou.scale);snowCaps.add(gulouSnow);const gus=builder(gulouSnow);
  // Dedicated materials survive district batching. The elevation paint uses their
  // roles to place wear below cornices and damp stone only near the ground.
  function drumFinish(color,role,finish){
   const m=new T.MeshStandardMaterial({color,roughness:.91});
   m.userData.landmarkStonework=role;m.userData.studioSurface=finish;
   return m;
  }
  const vermilion=drumFinish('#a95240','drum-plinth','brick');
  const parapetRed=drumFinish('#a65542','drum-plinth','brick');
  const stringStone=drumFinish('#a28f76','drum-course','bluestone');
  const slate=drumFinish('#40525a','drum-slate','ceramic');
  const beam=drumFinish('#473f39','drum-timber','timber');
  gu.box(12.6,.26,8.7,0,.13,0,'#869294');gu.box(12,.35,8.2,0,.43,0,'#6f7d81');
  gu.box(.38,3.1,8,-5.81,1.9,0,vermilion);gu.box(.38,3.1,8,5.81,1.9,0,vermilion);gu.box(12,3.1,.38,0,1.9,-3.81,vermilion);
  const facade=new T.Shape();facade.moveTo(-6,.55);facade.lineTo(6,.55);facade.lineTo(6,3.55);facade.lineTo(-6,3.55);facade.closePath();
  for(const xx of [-3.2,0,3.2]){const rad=xx===0?.90:.67,springY=xx===0?1.72:1.48,path=new T.Path();path.moveTo(xx-rad,.55);path.lineTo(xx+rad,.55);path.lineTo(xx+rad,springY);path.absarc(xx,springY,rad,0,Math.PI,false);path.lineTo(xx-rad,.55);facade.holes.push(path);
   const doorShape=new T.Shape();doorShape.moveTo(xx-rad,.55);doorShape.lineTo(xx+rad,.55);doorShape.lineTo(xx+rad,springY);doorShape.absarc(xx,springY,rad,0,Math.PI,false);doorShape.closePath();const door=new T.Mesh(new T.ShapeGeometry(doorShape),gu.mat('#614849'));door.position.z=3.86;gu.add(door);
   for(let j=-1;j<=1;j++)gu.box(.045,springY-.58,.04,xx+j*rad*.55,(springY+.55)/2,3.90,'#a56a5a');gu.box(rad*1.8,.05,.04,xx,1.1,3.90,'#a56a5a');
   const trim=new T.Mesh(new T.TorusGeometry(rad+.06,.07,6,16,Math.PI),gu.mat('#924d48'));trim.position.set(xx,springY,4.23);gu.add(trim);
  }
  const front=new T.Mesh(new T.ExtrudeGeometry(facade,{depth:.32,bevelEnabled:false}),vermilion);front.position.z=3.84;front.castShadow=true;gu.add(front);
  // Thin caps are carried by the red mass. Leave the broad ledge in shade
  // below them; a continuous white belt breaks the building into two toys.
  gu.box(12.23,.115,8.32,0,3.56,0,stringStone,{outline:false});gus.box(12.24,.069,8.33,0,3.65,0,'#e1e9eb');
  for(const z of [-4.02,4.02]){
   gu.box(12.1,.44,.16,0,3.84,z,parapetRed,{outline:false});
   gu.box(12.2,.071,.24,0,4.085,z,stringStone,{outline:false});gus.box(12.22,.053,.24,0,4.146,z,'#e4ecee');
  }
  for(const x of [-6,6]){
   gu.box(.16,.44,8,x,3.84,0,parapetRed,{outline:false});gu.box(.24,.071,8.1,x,4.085,0,stringStone,{outline:false});
  }
  // Each sloped roof surface, fascia and shadowed soffit shares the same
  // curved boundary. The corner lifts affect the real silhouette and snow cap.
  function drumRoof(y,w,d,h){
   const levels=[[0,1,1],[.21,.94,.78],[.66,.82,.31],[1,.73,.018]];
   function point(side,t,level){
    const [rise,left,depth]=levels[level];
    const ring=[[-w*left,-d*depth],[w*left,-d*depth],[w*left,d*depth],[-w*left,d*depth]];
    const p=ring[side],q=ring[(side+1)%4];
    const x=(p[0]+(q[0]-p[0])*t)/2,z=(p[1]+(q[1]-p[1])*t)/2;
    const corner=Math.pow(Math.abs(2*t-1),4);
    const lift=(.29*corner-.037*(1-corner))*Math.pow(1-rise,1.7);
    return [x,y+rise*h+lift,z];
   }
   const top=[],underside=[];
   function quad(out,a,b,c,d){out.push(...a,...b,...d,...b,...c,...d);}
   for(let side=0;side<4;side++){
    for(let j=0;j<10;j++){
     const a=j/10,b=(j+1)/10;
     for(let k=0;k<3;k++)quad(top,point(side,a,k),point(side,a,k+1),point(side,b,k+1),point(side,b,k));
     const l=point(side,a,0),r=point(side,b,0);
     const lip=q=>[q[0],q[1]-.094,q[2]], inside=q=>[q[0]*.79,y-.11,q[2]*.74];
     quad(underside,r,lip(r),lip(l),l);quad(underside,lip(r),inside(r),inside(l),lip(l));
    }
   }
   function surface(verts,mat,build,offset=0){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);mesh.position.y=offset;mesh.castShadow=mesh.receiveShadow=true;build.add(mesh);
   }
   surface(top,slate,gu);surface(underside,beam,gu);surface(top,gus.mat('#e3ebed'),gus,.055);
   gu.box(w*.74,.093,.13,0,y+h,0,slate,{outline:false});
   for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){
    // A restrained corner cap accents the silhouette without outlining the eave.
    const q=new T.Mesh(new T.ConeGeometry(.082,.32,5),slate);
    q.position.set(x,y+.385,z);q.rotation.z=-Math.sign(x)*.61;gu.add(q);
   }
  }
  gu.box(5.7,1.65,4.1,0,4.55,0,drumFinish('#844a3c','drum-hall','timber'),{outline:false});drumRoof(5.38,7,5.3,.62);gu.box(5.35,1.2,3.8,0,6.35,0,drumFinish('#924e3d','drum-hall','timber'),{outline:false});drumRoof(6.98,6.8,5.15,1.55);
  for(const y of [4.65,6.4])for(let j=0;j<7;j++){const x=-2.3+j*.76;gu.box(.59,.67,.025,x,y,2.075-(y>6?.16:0),'#354b51');gu.box(.035,.66,.025,x,y,2.10-(y>6?.16:0),'#b39a78');}
  // The river camera sees the west return beside the main south elevation.
  // Recessed window groups and shadowed brackets carry the eave around its corner.
  for(const upper of [false,true]){
   const xWall=upper?2.675:2.85, zWall=upper?1.90:2.05;
   const windowY=upper?6.36:4.66, eaveY=upper?6.98:5.38;
   for(const face of [-1,1])for(let j=0;j<4;j++){
    const z=(j-1.5)*.86, x=face*xWall;
    gu.box(.035,.68,.64,x+face*.012,windowY,z,'#493c3b',{outline:false});
    gu.box(.056,.67,.042,x+face*.026,windowY,z,'#865443',{outline:false});
    gu.box(.061,.065,.69,x+face*.03,windowY+.364,z,beam,{outline:false});
    gu.box(.22,.11,.095,x+face*.085,eaveY-.24,z,beam,{outline:false});
    if(face===-1 && j===2 && upper)gu.box(.012,.34,.14,x-.032,windowY+.02,z+.15,'#ae7541',{emissive:'#cf7334',emissiveIntensity:.44,outline:false});
   }
   for(const x of [-2.50,-1.25,0,1.25,2.50]){
    gu.box(.20,.14,.33,x,eaveY-.25,zWall+.10,beam,{outline:false});
    gu.box(.29,.076,.42,x,eaveY-.15,zWall+.15,beam,{outline:false});
   }
  }
  for(const [x,y] of [[.74,6.4],[1.50,6.4],[-1.54,4.65]]){
   const z=y>6?1.935:2.094;
   for(const dx of [-.15,.14])gu.box(.19,.37,.012,x+dx,y+.04,z,'#ab7144',{emissive:'#d57c38',emissiveIntensity:.45,outline:false});
  }
  for(const x of [-2.7,-1.35,0,1.35,2.7])gu.box(.11,1.8,.11,x,4.5,2.18,'#a35d50');
  for(const x of [-4.35,4.35]){for(const xx of [x-.6,x+.6])gu.box(.10,.8,.10,xx,4.05,1.1,'#955347');roofHip(x,4.48,1.1,1.9,1.9,.48,'#41535b',gu,gus);}
  // Rear stone footing, construction courses, rainwater spouts, side access stair.
  for(let j=0;j<5;j++)gu.box(11.6,.018,.025,0,.75+j*.48,-4.012,'#a1534e',{outline:false});
  for(const x of [-4.5,-1.5,1.5,4.5]){gu.box(.12,.20,.20,x,3.38,-4.12,'#b7b4aa');gu.box(.055,2.5,.055,x,1.85,-4.025,'#934b47',{outline:false});}
  for(let j=0;j<13;j++)gu.box(1.35,.255,3.7-j*.26,-5.12,.35+j*.255,-1.8-j*.13,'#929b98');
  for(const y of [4.65,6.4])for(let j=0;j<7;j++){const x=-2.3+j*.76;gu.box(.59,.67,.025,x,y,-2.075+(y>6?.16:0),'#354b51');gu.box(.035,.66,.025,x,y,-2.10+(y>6?.16:0),'#b39a78');}
  gu.label('鼓 楼',1.1,.28,0,3.12,4.18,{bg:'transparent',fg:'#d0b57a',fontSize:150});

  // Jiming Temple: artistic lightweight composition from the inspected official
  // winter photograph, preserving ochre walls, terraced hill and slender pagoda.
  const jiming=new T.Group();jiming.name='jiming-temple';jiming.position.set(16,0,-23.5);jiming.scale.setScalar(1.4);neighborhood.add(jiming);const jb=builder(jiming);
  const jimingSnow=new T.Group();jimingSnow.position.copy(jiming.position);jimingSnow.scale.copy(jiming.scale);snowCaps.add(jimingSnow);const jbs=builder(jimingSnow);
  // Carved terrain stays below the terrace and each entrance tread, including snow.
  // The former ellipsoid rose through both; a bounded height field preserves its footprint.
  const templeHeight=(x,z)=>{
   let h=Math.min(1.24,Math.max(.08,1.65*Math.sqrt(Math.max(0,1-x*x/64-z*z/49))-.15));
   if(z>4)h=Math.min(h,.08+(7-z)*.24);
   if(Math.abs(x)<1.65&&z>3.5)h=Math.min(h,.09+Math.max(0,(6.72-z)/.31)*.13);
   return h;
  };
  const terrain=new T.PlaneGeometry(16,14,64,56);terrain.rotateX(-Math.PI/2);
  const terrainPos=terrain.getAttribute('position');for(let i=0;i<terrainPos.count;i++)terrainPos.setY(i,templeHeight(terrainPos.getX(i),terrainPos.getZ(i)));terrain.computeVertexNormals();
  const hill=new T.Mesh(terrain,new T.MeshStandardMaterial({color:'#6c7c66',roughness:.98}));hill.name='jiming-carved-hill';hill.receiveShadow=true;jb.add(hill);
  const hillSnow=new T.Mesh(terrain.clone(),new T.MeshStandardMaterial({color:'#dce7e9',roughness:.98}));hillSnow.position.y=.04;jbs.add(hillSnow);
  scene.userData.templeTerrain={heightAt:templeHeight,snowOffset:.04,terraceBottom:1.30,stairWidth:2.8};
  jb.box(11,1.4,8,0,.9,0,'#8d9993');jbs.box(11,.07,8,0,1.65,0,'#e5ecec');
  jb.box(8.2,1.5,2.9,0,2.35,2.0,'#c29b43');roofHip(0,3.13,2,9.2,3.8,.9,'#3d5058',jb,jbs);
  for(let k=0;k<7;k++){const x=-3+k; jb.box(.60,1.06,.035,x,2.25,3.48,'#564737');jb.box(.035,1.1,.04,x,2.25,3.51,'#b5a06c');}
  for(const x of [-5.4,5.4]){jb.box(.25,1.3,8,x,1.94,0,'#c5a149');jb.box(.43,.12,8.2,x,2.65,0,'#42565c');jbs.box(.43,.07,8.2,x,2.75,0,'#e5edee');}
  for(const x of [-3.6,3.6]){jb.box(3.7,1.0,.27,x,1.18,5.0,'#c29c43');jb.box(3.95,.12,.45,x,1.74,5.0,'#3f535b');jbs.box(3.95,.07,.45,x,1.84,5,'#e4ecee');}
  for(let j=0;j<11;j++){jb.box(2.8,.15,.36,0,.26+j*.13,6.9-j*.31,'#a5afaa');jbs.box(2.8,.035,.36,0,.3525+j*.13,6.9-j*.31,'#e5ecec');}
  for(const x of [-1.38,1.38])jb.box(.17,1.8,.17,x,1.47,4.5,'#a97b38');roofHip(0,2.42,4.5,3.4,1.6,.55,'#3e525b',jb,jbs);jb.label('鸡鸣寺',1.3,.32,0,2.14,4.61,{bg:'#3c4948',fg:'#d8bf81',fontSize:160});
  // Seven shallow eave rings and open red timber galleries, not generic cones.
  for(let floor=0;floor<7;floor++){
   const y=2.0+floor*1.06,r=1.13-floor*.075; jb.cyl(r,r+.04,.75,-1.4,y+.38,-1.6,'#956449',{radialSegments:8});
   for(let j=0;j<8;j++){const a=j*Math.PI/4; jb.box(.20,.42,.04,-1.4+Math.sin(a)*(r+.02),y+.40,-1.6+Math.cos(a)*(r+.02),'#344954',{rotationY:a,outline:false});}
   jb.cyl(r*.48,r+.38,.31,-1.4,y+.92,-1.6,'#3e535d',{radialSegments:8});jbs.cyl(r*.48,r+.38,.07,-1.4,y+1.10,-1.6,'#e2ebee',{radialSegments:8});
   for(let j=0;j<8;j++){const a=j*Math.PI/4; jb.tube([[-1.4+Math.sin(a)*(r+.12),y+.84,-1.6+Math.cos(a)*(r+.12)],[-1.4+Math.sin(a)*(r+.43),y+.90,-1.6+Math.cos(a)*(r+.43)],[-1.4+Math.sin(a)*(r+.47),y+1.10,-1.6+Math.cos(a)*(r+.47)]],.025,'#4c6169');}
  }
  jb.cyl(.025,.10,1.15,-1.4,10.05,-1.6,'#8b967f',{radialSegments:8});jb.sphere(.13,-1.4,10.65,-1.6,'#acaa84');
  jb.box(2.4,1.35,2.6,3.4,2.27,-1.5,'#c69f49');roofHip(3.4,2.98,-1.5,3.2,3.1,.62,'#3f5259',jb,jbs);jb.box(1.9,.8,2.1,3.4,3.78,-1.5,'#bfa054');roofHip(3.4,4.21,-1.5,2.8,2.8,.7,'#40545b',jb,jbs);

  // Shopfront canopy and warm bookshelves, plus a quiet pedestrian lane.
  n.box(3.5,.15,1.0,-1,1.86,-44.55,'#426963');n.box(3.2,1.35,.06,-1,.7,-44.98,'#243d49');
  for(let j=0;j<7;j++)n.box(.29,.67,.018,-2.3+j*.43,.7,-44.933,bookColors[j%4],{emissive:'#bb9e65',emissiveIntensity:.13,outline:false});
  n.label('BOOKS',2.7,.3,-1,1.61,-44.81,{bg:'#33585a',fg:'#d9dbc3',fontSize:95});

  // A second and third city layer extend beyond the small foreground tableau.
  // Quiet silhouettes and sparse windows keep the original lit SLAB dominant.
  const skyline=[
   [-75,-72,18,15.6,22.8],[-39,-82,20.4,16.8,28.8],[-2,-87,21.6,18,32.4],
   [42,-80,20.4,16.8,24],[69,-44,19.2,18,27.6],[78,3,16.8,19.2,20.4],[-86,38,18,16.8,21.6]
  ];
  for(let k=0;k<skyline.length;k++){
   const district=new T.Group(),districtSnow=new T.Group();district.name='skyline-block-'+k;neighborhood.add(district);snowCaps.add(districtSnow);cityGroups.push({owner:'skyline-'+k,group:district,snow:districtSnow});
   paintBlock(district,districtSnow,skyline[k],k);
  }
  // Broad quiet boulevards connect the foreground to the city, with a planted
  // median rather than a sharp display-plinth edge behind the laboratory.


  // Qinhuai riverside: original low-poly geometry informed by photographs,
  // arranged artistically to the left of SLAB in the default camera rather than pretending to be a city map.
  // View-dependent blue-grey water: analytic micro-normal, Fresnel sky reflection,
  // broken specular streaks and two current scales. No extra reflection render pass.
  const paintedSky=window.itongSurfacePalette?.load(T).sky;
  const waterProjector=new T.Matrix4();
  const waterSun=new T.Vector3(-95,15,-110).normalize();
  const riverSnow={get value(){return scene.userData.weatherTransition?.snowfall??0;}};
  const riverSun={get value(){return scene.userData.weatherTransition?.sunDirection||waterSun;}};
  const riverUniforms={snowMix:riverSnow,riverSun:riverSun,cityImage:{value:null},cityProjection:{value:new T.Matrix4()},cityWet:{value:0},clouds:{value:paintedSky||null},skyPaint:{get value(){return paintedSky?.image?.width ? 1 : 0;}},
    boatHeadings:{value:[new T.Vector2(),new T.Vector2()]},time:{value:0},waterColor:{value:new T.Color('#294655')},skyColor:{value:new T.Color('#a5b9c4')},lampNight:{value:1},boatLights:{value:[new T.Vector2(),new T.Vector2()]}};
  const riverMaterial=new T.ShaderMaterial({uniforms:riverUniforms,vertexShader:`
   uniform float time;varying vec2 p;varying vec3 world;
   void main(){p=position.xy;vec3 v=position;
   v.z+=.006*sin(p.y*2.1+time*.65+p.x*.7)+.003*sin(p.x*4.8-p.y*3.5-time*.85);
   vec4 w=modelMatrix*vec4(v,1.);world=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform sampler2D clouds,cityImage;uniform mat4 cityProjection;uniform float cityWet;uniform float time,lampNight,skyPaint,snowMix;uniform vec3 riverSun;uniform vec2 boatHeadings[2];uniform vec3 waterColor,skyColor;uniform vec2 boatLights[2];varying vec2 p;varying vec3 world;
   float hash(vec2 i){return fract(sin(dot(i,vec2(32.27,19.32)))*13454.432);}
   float wash(vec2 uv){
    vec2 cell=floor(uv),j=fract(uv);j=j*j*(3.-2.*j);
    return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),j.x),mix(hash(cell+vec2(0.,1.)),hash(cell+1.),j.x),j.y);
   }
   // A short-lived expanding crest from each raindrop. Keeping the complete
   // circle inside one cell avoids seams; sub-pixel rings fade at distance.
   vec2 rainSlope(vec2 point,float pixelSize){
    vec2 cell=floor(point*1.63);
    vec2 offset=vec2(hash(cell+vec2(13.,2.)),hash(cell+vec2(1.,19.)))-.5;
    vec2 d=fract(point*1.63)-.5-offset*.34;
    float life=fract(time*.91+hash(cell));
    float radius=length(d),band=max(.024,pixelSize*1.35);
    float crest=(radius-.29*life)/band;
    float slope=crest*exp(-crest*crest*1.5)*(1.-life)*smoothstep(.025,.14,life);
    return d/max(radius,.001)*slope*(1.-smoothstep(.025,.12,pixelSize));
   }
   float reflectedLamp(vec2 position,float height,vec2 ray,float strokes) {
    float point=(cameraPosition.y-.17)/max(cameraPosition.y+height-.34,.1);
    vec2 delta=world.xz-mix(cameraPosition.xz,position,point);
    float along=dot(delta,ray),across=dot(delta,vec2(-ray.y,ray.x));
    vec2 toLamp=world.xz-position;
    float litWater=exp(-dot(toLamp,toLamp)*.67)*.19;
    return (exp(-along*along/4.85-across*across/.19)+litWater)*strokes;
   }
   // Intersect each cheek of the stone vault with the reflected view ray.
   // This keeps the arch grounded when the low-cost renderer omits its mirror.
   float reflectedArch(vec3 reflected,float faceZ){
    if(abs(reflected.z)<.012)return 0.;
    float reach=(faceZ-world.z)/reflected.z;
    if(reach<=0.)return 0.;
    vec2 hit=world.xy+reflected.xy*reach;
    float x=abs(hit.x+34.);
    float underside=.10+1.46*sqrt(max(0.,1.-x*x/(3.86*3.86)));
    float coping=1.27+1.46*cos(min(1.,x/4.65)*1.5708);
    float edge=max(.035,fwidth(hit.y));
    return (1.-smoothstep(4.61,4.67,x))*smoothstep(underside-edge,underside+edge,hit.y)
       *(1.-smoothstep(coping-edge,coping+edge,hit.y));
   }
   void main(){
    vec2 ray=normalize(cameraPosition.xz-world.xz+vec2(.0001));
    float ripple=wash(vec2(world.x*.83+time*.075,world.z*4.8-time*.26));
    float longWash=wash(vec2(world.x*.44-time*.031,world.z*1.1));
    vec3 viewRay=normalize(cameraPosition-world);
    float fresnel=.19+.47*pow(1.-max(viewRay.y,0.),2.7);
    float crossRipple=wash(vec2(world.x*2.1+time*.14,world.z*.63+time*.09));
    float shortRipple=wash(vec2(world.x*2.8+longWash*.65,world.z*21.-time*.57+ripple*.65));
    float resolved=1.-smoothstep(.022,.12,fwidth(world.z));
    float facets=mix(ripple,shortRipple,.62*resolved);
    float rain=max(0.,lampNight-snowMix),day=1.-lampNight;
    vec2 slope=vec2(.032*(crossRipple-.5),.066*(facets-.5))*(1.-.64*snowMix-.16*day);
    float pixelSize=max(fwidth(world.x),fwidth(world.z));
    if(rain>.001)slope+=rainSlope(world.xz,pixelSize)*.085*rain;
    vec3 N=normalize(vec3(slope.x,1.,slope.y));
    vec3 R=reflect(-viewRay,N);
    vec2 skyUV=vec2(fract(.76+atan(R.z,R.x)/6.2831853),clamp(.10+1.56*asin(clamp(R.y,0.,1.)),.012,.985));
    float skyHeight=clamp(R.y,0.,1.);
    vec3 rainySky=mix(skyColor,texture2D(clouds,skyUV).rgb,skyPaint*.82);
    vec3 winterSky=mix(vec3(.31,.40,.46),vec3(.055,.095,.15),smoothstep(0.,.72,skyHeight));
    vec3 sunnySky=mix(vec3(.27,.56,.82),vec3(.025,.22,.58),pow(skyHeight,.65));
    vec3 skyReflection=rainySky*rain+winterSky*snowMix+sunnySky*day;
    vec4 projected=cityProjection*vec4(world,1.);
    vec2 projectedUV=projected.xy/max(.01,projected.w);
    vec2 distortion=vec2(crossRipple-.5,facets-.5)*vec2(.006,.026);
    vec2 mirrorUV=clamp(projectedUV+distortion,.008,.992);
    vec3 cityLight=texture2D(cityImage,mirrorUV).rgb;
    if(cityWet>.001)cityLight=cityLight*.58+.21*(
     texture2D(cityImage,mirrorUV+vec2(.0011,.0062)).rgb+
     texture2D(cityImage,mirrorUV-vec2(.0011,.0062)).rgb);
    float arch=max(max(reflectedArch(R,17.875),reflectedArch(R,18.7)),reflectedArch(R,19.525));
    vec3 vaulted=waterColor*vec3(.45,.62,.71);
    vec3 reflected=mix(mix(skyReflection,vaulted,arch),cityLight,cityWet);
    // Light loses warmth on its passage through the dark river. Concentrate
    // the little moving facets in existing reflections, leaving a quiet base.
    float luminance=dot(reflected,vec3(.2126,.7152,.0722));
    reflected=mix(vec3(luminance),reflected,.65)*vec3(.61,.73,.82)/(1.+.43*luminance);
    float shade=1.-.32*exp(-.19*(world.z-18.7)*(world.z-18.7));
    float glancing=mix(.46,.89,smoothstep(.33,.75,facets));
    vec3 c=mix(waterColor*shade,reflected,fresnel*glancing);
    c*=mix(1.,.79,arch*cityWet)*(.94+.08*longWash);
    // Short broken facets catch light from the pale horizon. Give the open
    // water a blue-grey return, with the bridge shielding the vaulted section.
    float duskScatter=rain*(1.-.65*arch)*(.72+.28*longWash);
    float skimming=smoothstep(.52,.79,facets)*smoothstep(.28,.75,crossRipple);
    c+=duskScatter*(vec3(.003,.006,.012)+resolved*skimming*vec3(.024,.029,.034));
    float shore=smoothstep(3.1,4.1,abs(p.x));c*=1.-.24*shore;
    float stroke=mix(.14,.035+.89*smoothstep(.43,.79,shortRipple+.11*(ripple-.5)),resolved);
    float amber=0.;
    for(int i=0;i<4;i++)amber+=reflectedLamp(vec2(-38.01,.8+4.8*float(i)),2.46,ray,stroke);
    for(int i=0;i<2;i++){
     vec2 wake=world.xz-boatLights[i],heading=boatHeadings[i];
     for(int end=0;end<2;end++){
      vec2 lamp=boatLights[i]+(.968*(2.*float(end)-1.))*heading;
      amber+=.51*reflectedLamp(lamp,.902,ray,stroke);
     }
     float behind=-dot(wake,heading)-.75;
     float side=abs(dot(wake,vec2(-heading.y,heading.x)));
     float leg=side-.32-behind*.24-.045*sin(behind*13.-time);
     float foam=(1.-smoothstep(.015,.11,abs(leg)))*smoothstep(0.,.4,behind)*(1.-smoothstep(.5,4.1,behind));
     c+=vec3(.036,.053,.048)*foam*(.20+.80*stroke);
    }
    float reflectedSun=max(dot(R,riverSun),0.);
    float glint=pow(reflectedSun,620.)*.45+pow(reflectedSun,60.)*.035;
    c+=day*(1.-arch)*glint*vec3(1.,.86,.64);
    c+=vec3(.42,.15,.041)*min(amber,1.5)*lampNight;
    gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,side:T.FrontSide});
  const river=new T.Mesh(new T.PlaneGeometry(8.4,48.2,16,80),riverMaterial);river.name='qinhuai-river';river.rotation.x=-Math.PI/2;river.position.set(-34,.17,15.9);
  // Reuse the street's planar reflection pass. During that offscreen pass, the
  // water samples only sky, never the target currently being written.
  riverMaterial.transparent=true;riverMaterial.depthWrite=true;river.renderOrder=-1;
  river.onBeforeRender=(renderer,world,camera)=>{
   const wet=handles?.wet;
   const sample=wet?.visible&&camera===handles.camera&&wet.material.uniforms.textureMatrix;
   riverUniforms.cityWet.value=sample?1:0;
   riverUniforms.cityImage.value=sample?wet.getRenderTarget().texture:null;
   if(sample){
    waterProjector.copy(wet.matrixWorld).invert();
    riverUniforms.cityProjection.value.multiplyMatrices(sample.value,waterProjector);
   }
  };
  scene.add(river);
  // Dark granite is undercut by the tide. Separate coping stones sit on top;
  // the pillars and handrail return to stone at the bridge landing.
  function bankStone(hex,role){
   const material=new T.MeshStandardMaterial({color:hex,roughness:.82});
   material.userData.studioSurface='bluestone';material.userData.quayStone=role;
   return material;
  }
  const bankWall=bankStone('#667373','wall'),bankJoint=bankStone('#4e5e61','joint');
  const copingTones=['#96877d','#918d82','#8c847e'].map(hex=>bankStone(hex,'coping'));
  const parapet=bankStone('#827f79','rail');
  for(const x of [-38.55,-29.45]){
   const quiet={outline:false};
   n.box(.55,.48,48.2,x,.15,15.9,bankWall,quiet);
   sn.box(.75,.07,48.2,x,.53,15.9,'#e4ebea',quiet);
   const inner=x<-34?x+.279:x-.279;
   for(let j=0;j<24;j++){
    const z=39-j*2,index=(j*7+(x<-34?0:1))%3;
    const drop=.012*Math.sin(j*2.07);
    n.box(.72,.125,1.99,x,.425+drop,z,copingTones[index],quiet);
    n.box(.011,.33,.018,inner,.22,z-.96,bankJoint,quiet);
    if(Math.abs(z-18.7)<1.15)continue;
    n.box(.155,.50,.17,x,.71,z,parapet,quiet);
    const end=j===23?-8.1:z===21?19.75:z-1.98;
    n.box(.15,.105,z-end,x,.925+drop,(z+end)*.5,copingTones[index],quiet);
   }
  }
  // Pleated paper lanterns hang over the water off the west-bank stone coping.
  const lanternSilk=new T.MeshStandardMaterial({color:'#d98b54',roughness:.95,emissive:'#ffab61',emissiveIntensity:.91});
  lanternSilk.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 silkUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsilkUV=uv;');
   shader.fragmentShader='varying vec2 silkUV;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     float bamboo=pow(max(0.,cos(silkUV.x*75.3982+.2)),19.);
     float belly=clamp(1.-pow(abs(silkUV.y-.46)*1.82,1.7),0.,1.);
     float folds=.98+.02*cos(silkUV.y*48.);
     totalEmissiveRadiance*=mix(vec3(.42,.22,.16),vec3(1.02,.81,.59),belly)*folds*(1.-.24*bamboo);
    `);
  };
  lanternSilk.customProgramCacheKey=()=> 'qinhuai-silk';
  const silkShape=[[-.22,.109],[-.185,.182],[-.13,.229],[-.045,.254],[.052,.252],[.14,.221],[.196,.167],[.218,.105]];
  const lanternGeometry=new T.LatheGeometry(silkShape.map(([y,r])=>new T.Vector2(r,y)),24);
  function riverLantern(build,x,y,z,size){
   const drum=(top,bottom,h,dy,color,opts)=>build.cyl(top*size,bottom*size,h*size,x,y+dy*size,z,color,opts);
   const globe=new T.Mesh(lanternGeometry,lanternSilk);
   globe.position.set(x,y,z);globe.scale.setScalar(size*1.16);build.add(globe);
   for(const dy of [-.255,.255])drum(.13,.13,.035,dy,'#5c4136',{radialSegments:12,outline:false});
   drum(.018,.022,.12,-.33,'#9d583b',{radialSegments:6,outline:false});
  }
  const quayLights=[];scene.userData.quayLights=quayLights;
  for(let k=0;k<4;k++){
   const z=.8+k*4.8;
   n.box(.09,2.64,.09,-38.56,1.78,z,'#514845',{outline:false});
   n.tube([[-38.56,2.94,z],[-38.43,3.10,z],[-38.01,3.10,z]],.036,'#5b4e44');
   n.cyl(.015,.015,.39,-38.01,2.91,z,'#765648',{radialSegments:6,outline:false});
   riverLantern(n,-38.01,2.46,z,1);
   quayLights.push(new T.Vector3(-38.01,2.46,z));
  }
  // Qinhuai footbridge: a real barrel vault carries the crowned stone deck.
  // The landing tops match the existing approach ramps at exactly .66.
  {
  const bridgeZ=18.7, bridgeX=-34, halfSpan=4.65;
  const bridgeHeight=x=>.66+1.46*Math.cos(x*Math.PI/(halfSpan*2));
  const bridge=new T.Group(), bridgeSnow=new T.Group();
  bridge.name='qinhuai-stone-arch';bridge.position.set(bridgeX,0,bridgeZ);
  bridgeSnow.position.copy(bridge.position);neighborhood.add(bridge);snowCaps.add(bridgeSnow);
  const br=builder(bridge),bc=builder(bridgeSnow);
  const bridgeStone=(tone,roughness,role)=>{
   const m=new T.MeshStandardMaterial({color:tone,roughness});
   m.userData.studioSurface='bluestone';m.userData.landmarkStonework=role;
   return m;
  };
  const coreStone=bridgeStone('#929487',.94,'bridge-vault');
  const blocks=['#a39b89','#989789','#a39f92','#95988d'].map(color=>bridgeStone(color,.88,'bridge-block'));
  const coping=bridgeStone('#aaa28b',.82,'bridge-cap');
  const archStones=['#a79c86','#818883','#889086','#a09784'].map(c=>bridgeStone(c,.91,'bridge-ring'));
  const screens=['#918a7a','#9c9785','#8b8f84','#a79c8a'].map(c=>bridgeStone(c,.89,'bridge-panel'));
  const mortar=bridgeStone('#54594f',.98,'bridge-mortar');
  function section(shape,depth,z,material,paint){
   const profile=material.userData.landmarkStonework==='bridge-ring';
   const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:profile,bevelThickness:.011,bevelSize:.010,
    bevelOffset:-.008,bevelSegments:1,curveSegments:20});
   if(paint){
    const position=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<position.count;i++){
     const [u,v]=paint.coords(position.getX(i),position.getY(i));
     // Atlas rows run down from its top. Inset each cell for mip filtering.
     uv.setXY(i,(paint.tile%4+.027+.946*u)/4,1-(Math.floor(paint.tile/4)+.973-.946*v)/4);
    }
   }
   const mesh=new T.Mesh(geometry,material);mesh.position.z=z;
   mesh.castShadow=mesh.receiveShadow=true;br.add(mesh);
  }
  const vault=new T.Shape();vault.moveTo(-halfSpan,-.1);
  const segments=32;
  for(let j=0;j<=segments;j++){const x=-halfSpan+2*halfSpan*j/segments;vault.lineTo(x,bridgeHeight(x)-.08);}
  vault.lineTo(halfSpan,-.1);vault.lineTo(3.86,-.1);
  for(let j=0;j<=segments;j++){const a=j*Math.PI/segments;vault.lineTo(3.86*Math.cos(a),.10+1.46*Math.sin(a));}
  vault.lineTo(-3.86,-.1);vault.closePath();section(vault,1.65,-.825,coreStone);

  // Individual voussoirs can be read on either face. Each stone widens toward
  // the crown; the central keystone projects past its neighbors.
  const count=19,split=k=>k+.14*Math.sin(k*1.78)*Math.sin(Math.PI*k/count);
  // Only the joints reveal this narrow recess. The spandrel face above it keeps
  // its own light, so the crown does not acquire a continuous black stripe.
  const bed=new T.Shape();bed.moveTo(4.1,.10);
  for(let j=0;j<=count;j++){
   const theta=Math.PI*split(j)/count;
   bed.lineTo(4.1*Math.cos(theta),.10+1.76*Math.sin(theta));
  }
  for(let j=count;j>=0;j--){
   const theta=Math.PI*split(j)/count;
   bed.lineTo(3.86*Math.cos(theta),.10+1.46*Math.sin(theta));
  }
  bed.closePath();section(bed,.022,.826,mortar);section(bed,.022,-.848,mortar);
  const joints=[.051,.028,.044,.032,.030,.053,.029,.028,.042];
  const textures=[11,8,6,3,9,0,7,10,1,5,2,8,11,4,6,0,2,7,3];
  for(let i=0;i<count;i++){
   const a=Math.PI*(split(i)+joints[i%joints.length])/count,b=Math.PI*(split(i+1)-joints[(i+1)%joints.length])/count;
   const keystone=i===Math.floor(count/2),rise=keystone?1.86:1.76;
   const corners=[[3.86*Math.cos(a),.10+1.46*Math.sin(a)],[4.10*Math.cos(a),.10+rise*Math.sin(a)],
    [4.10*Math.cos(b),.10+rise*Math.sin(b)],[3.86*Math.cos(b),.10+1.46*Math.sin(b)]];
   const ring=new T.Shape();corners.forEach(([x,y],k)=>k?ring.lineTo(x,y):ring.moveTo(x,y));ring.closePath();
   const depth=keystone?.106:.074+.018*Math.sin(i*2.5);
   const ink={tile:textures[i],coords:(x,y)=>{
    let closest=0,distance=Infinity;
    for(let k=0;k<4;k++){
     const d=(x-corners[k][0])**2+(y-corners[k][1])**2;if(d<distance){closest=k;distance=d;}
    }
    return [[1,0],[1,1],[0,1],[0,0]][closest];
   }};
   const stone=archStones[[1,2,0,2,3,1,0][i%7]];
   section(ring,depth,.842,stone,ink);section(ring,depth,-.842-depth,stone,ink);
  }
  const bays=8,spacing=2*halfSpan/bays;
  for(let j=0;j<bays*2;j++){
   const w=spacing/2, x=-halfSpan+(j+.5)*w, left=bridgeHeight(x-w/2),right=bridgeHeight(x+w/2);
   const tilt=Math.atan2(right-left,w),top=(left+right)/2;
   br.box(w/Math.cos(tilt)-.009,.082,1.82,x,top-.038,0,blocks[j%4],{rotationZ:tilt,outline:false});
   bc.box(w/Math.cos(tilt)-.009,.042,1.80,x,top+.024,0,'#e0e6e4',{rotationZ:tilt,outline:false});
  }
  // Worn coping has two unequal arrises and occasional shallow notches.
  // Changes are centimetric; the post line and walkable width stay intact.
  function carvedCap(x0,x1,y0,y1,z,bay){
   const v=[],steps=[0,.13,.36,.66,.87,1];
   const sign=Math.sign(z);
   function cross(t,k){
    const y=y0+(y1-y0)*t+.596,x=x0+(x1-x0)*t;
    const nibble=(k===1+(bay*3+Number(sign<0))%4)?.041:.006;
    const wear=.006+.011*Math.cos((bay*3+k)*1.84);
    return [[x,y-.044,z-sign*.08],[x,y-.044,z+sign*.088],[x,y+.016-nibble,z+sign*.088],
      [x,y+.04+wear,z+sign*(.060-nibble)],[x,y+.04+wear,z-sign*.059],[x,y+.025,z-sign*.08]];
   }
   for(let i=1;i<steps.length;i++){
    const a=cross(steps[i-1],i-1),b=cross(steps[i],i);
    for(let j=0;j<6;j++){const k=(j+1)%6;
     if(sign>0)v.push(...a[j],...b[j],...b[k],...a[j],...b[k],...a[k]);
     else v.push(...a[j],...b[k],...b[j],...a[j],...a[k],...b[k]);
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
   const rail=new T.Mesh(g,coping);rail.castShadow=rail.receiveShadow=true;br.add(rail);
  }
  for(const z of [-.84,.84]){
   for(let j=0;j<=bays;j++){
    const x=-halfSpan+j*spacing, y=bridgeHeight(x);
    br.box(.195,.71,.205,x,y+.35,z,blocks[j%4],{outline:false});
    br.box(.24,.072,.25,x,y+.72,z,coping,{outline:false});
    br.cyl(.055,.14,.093,x,y+.795,z,coping,{radialSegments:4,rotationY:Math.PI/4,outline:false});
    if(j===bays)continue;
    const next=x+spacing, left=bridgeHeight(x+.085),right=bridgeHeight(next-.085);
    const width=spacing-.17,slope=(right-left)/width;
    const panel=new T.Shape();
    panel.moveTo(x+.085,left+.042);panel.lineTo(next-.085,right+.042);
    panel.lineTo(next-.085,right+.57);panel.lineTo(x+.085,left+.57);panel.closePath();
    // The open lozenge gives each carved screen a light silhouette against the water.
    const mid=x+spacing/2,h=(left+right)/2+.345,opening=new T.Path();
    opening.moveTo(mid-.24,h-slope*.24);opening.lineTo(mid,h+.135);
    opening.lineTo(mid+.24,h+slope*.24);opening.lineTo(mid,h-.135);opening.closePath();panel.holes.push(opening);
    const ink={tile:12+[1,2,0,3,1,0,2,3][j],coords:(px,py)=>{
     const u=(px-x-.085)/width;
     return [Math.max(0,Math.min(1,u)),Math.max(0,Math.min(1,(py-left-slope*(px-x-.085)-.042)/.528))];
    }};
    section(panel,.106,z-.053,screens[(j+2)%4],ink);
    carvedCap(x+.085,next-.085,left,right,z,j);
   }
  }
  // The district batcher merges both translated groups once at the end.
  }
  // Boats turn before the bridge, half a lap apart, with explicit path envelopes.
  const boats=[],boatScale=.82,pathRadius=.9,pathBack=-5,pathFront=13.5,pathStraight=18.5,pathLength=37+2*Math.PI*.9;
  const boatPose=distance=>{let d=((distance%pathLength)+pathLength)%pathLength;if(d<pathStraight)return{x:-33.1,z:pathBack+d,yaw:0};d-=pathStraight;if(d<Math.PI*pathRadius){const a=d/pathRadius;return{x:-34+pathRadius*Math.cos(a),z:pathFront+pathRadius*Math.sin(a),yaw:Math.atan2(-Math.sin(a),Math.cos(a))};}d-=Math.PI*pathRadius;if(d<pathStraight)return{x:-34.9,z:pathFront-d,yaw:Math.PI};d-=pathStraight;const a=Math.PI+d/pathRadius;return{x:-34+pathRadius*Math.cos(a),z:pathBack+pathRadius*Math.sin(a),yaw:Math.atan2(-Math.sin(a),Math.cos(a))};};
  for(let i=0;i<2;i++){const boat=new T.Group();boat.name='qinhuai-boat-'+i;scene.add(boat);const bb=builder(boat);
   const sh=new T.Shape();sh.moveTo(0,-1.85);sh.quadraticCurveTo(-.7,-1.5,-.67,-.95);sh.lineTo(-.67,1.15);sh.quadraticCurveTo(-.62,1.65,0,1.85);sh.quadraticCurveTo(.62,1.65,.67,1.15);sh.lineTo(.67,-.95);sh.quadraticCurveTo(.7,-1.5,0,-1.85);sh.closePath();const hg=new T.ExtrudeGeometry(sh,{depth:.28,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:1});hg.rotateX(Math.PI/2);const hull=new T.Mesh(hg,bb.mat('#80563f'));hull.position.y=.44;hull.castShadow=true;bb.add(hull);
   bb.box(1.5,.13,3.45,0,.55,0,'#b6935e');for(const x of [-.52,.52])for(const z of [-1.15,1.15])bb.box(.055,.78,.055,x,.97,z,'#8e6c45');roofHip(0,1.35,0,1.7,3.2,.38,'#b99b57',bb);for(const x of [-.73,.73])for(let j=0;j<5;j++)bb.box(.045,.23,.045,x,.72,-1.3+j*.65,'#cab27b');for(const z of [-1.18,1.18])riverLantern(bb,0,1.10,z,.55);merge(boat);boat.scale.setScalar(boatScale);boats.push(boat);}
  let boatTravel=0,lastBoatTime=0;const placeBoats=()=>boats.forEach((b,i)=>{const p=boatPose(boatTravel+i*pathLength/2);b.position.set(p.x,0,p.z);b.rotation.y=p.yaw;riverUniforms.boatLights.value[i].set(p.x,p.z);riverUniforms.boatHeadings.value[i].set(Math.sin(p.yaw),Math.cos(p.yaw));});placeBoats();scene.userData.boatRoute={pose:boatPose,length:pathLength,halfWidth:.85*boatScale,halfLength:1.85*boatScale,water:{minX:-38.2,maxX:-29.8,minZ:-8.2,maxZ:40},bridgeMinZ:17.87};
  // Real-photo-inspired wide double-eaved Dacheng Hall, not a pagoda.
  const waterside=new T.Group();waterside.name='fuzimiao-dacheng-hall';waterside.position.set(-48.5,0,-2.9);waterside.scale.setScalar(1.38);neighborhood.add(waterside);const q=builder(waterside);
  const watersideSnow=new T.Group();watersideSnow.position.copy(waterside.position);watersideSnow.scale.copy(waterside.scale);snowCaps.add(watersideSnow);const qs=builder(watersideSnow);
  const hallRoof=(x,y,z,w,d,h)=>{const v=[],levels=[[0,1,1],[.2,.94,.79],[.73,.78,.34],[1,.66,.025]];const ring=j=>{const [yy,kx,kz]=levels[j],a=w*kx/2,b=d*kz/2,c=j===0?.2:0;return[[-a,yy*h+c,-b],[0,yy*h,-b],[a,yy*h+c,-b],[a,yy*h,0],[a,yy*h+c,b],[0,yy*h,b],[-a,yy*h+c,b],[-a,yy*h,0]];};for(let j=0;j<3;j++){const a=ring(j),b=ring(j+1);for(let k=0;k<8;k++){const l=(k+1)%8;v.push(...a[k],...b[k],...a[l],...a[l],...b[k],...b[l]);}}// Close the actual roof volume: dark timber soffit below curved eaves,
  // a capped ridge above, and visible rafter tails supporting each overhang.
  const underside=[],base=ring(0),peak=ring(3);for(let k=0;k<8;k++){const l=(k+1)%8;underside.push(0,.045,0,...base[k],...base[l]);v.push(0,h,0,...peak[l],...peak[k]);}
  const soffitGeo=new T.BufferGeometry();soffitGeo.setAttribute('position',new T.Float32BufferAttribute(underside,3));soffitGeo.computeVertexNormals();const soffit=new T.Mesh(soffitGeo,q.mat('#655b4e'));soffit.name='hall-roof-soffit';soffit.position.set(x,y,z);soffit.castShadow=true;soffit.receiveShadow=true;q.add(soffit);
  for(let j=0;j<15;j++){const xx=x-w*.43+j*w*.86/14;for(const side of [-1,1])q.box(.07,.09,d*.19,xx,y-.03,z+side*d*.40,'#76694f');}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();const m=new T.Mesh(geo,q.mat('#354b46'));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;q.add(m);const cap=new T.Mesh(geo.clone(),qs.mat('#e4e9e5'));cap.position.set(x,y+.055,z);qs.add(cap);const rim=ring(0).map(p=>[p[0]+x,p[1]+y,p[2]+z]);rim.push(rim[0]);q.tube(rim,.045,'#627267');q.box(w*.68,.1,.14,x,y+h+.035,z,'#6d7a6b');for(let j=0;j<31;j++){const xx=-w*.46+j*w*.92/30;q.tube([[x+xx,y+.02,z+d*.5],[x+xx*.94,y+h*.2,z+d*.395],[x+xx*.78,y+h*.73,z+d*.17],[x+xx*.66,y+h,z]],.011,'#66766b');}};
  q.box(11.8,.42,10,0,.25,1,'#8d9c8a');q.box(11.9,.12,10.1,0,.52,1,'#bbc2aa');qs.box(11.9,.065,10.1,0,.61,1,'#e5ebe6');q.box(9.6,2.65,5.3,0,1.97,0,'#775343');
  for(const x of [-4,-2.66,-1.33,0,1.33,2.66,4]){
   q.cyl(.095,.12,2.7,x,1.99,2.8,'#8d5546');
   q.box(.3,.17,.36,x,3.28,2.8,'#a17953');
  }
  const hallLamps=[.58,.86,.34,.53,.89,1.22];
  for(let bay=0;bay<6;bay++){
   const x=-3.34+bay*1.33;
   q.box(1.08,1.96,.065,x,1.80,2.66,'#4e352c',{outline:false});
   const paper=new T.MeshStandardMaterial({color:'#ac8760',roughness:.94,emissive:'#ffac52',emissiveIntensity:hallLamps[bay]});
   paper.userData.windowPaper=true;
   q.plane(.96,1.61,x,1.99,2.703,paper);
   for(const dx of [-.48,-.21,0,.23,.48])q.box(.031,1.64,.04,x+dx,1.99,2.724,'#634638',{outline:false});
   for(const [y,h] of [[1.18,.071],[1.38,.046],[2.41,.04],[2.68,.028],[2.81,.071]])
    q.box(1.035,h,.055,x,y,2.726,'#5e4033',{outline:false});
  }
  q.box(10.1,.22,5.8,0,3.35,0,'#7c5543');hallRoof(0,3.52,0,11.7,7.7,.7);q.box(8.9,1.17,4.6,0,4.45,0,'#745342');hallRoof(0,5.08,0,10.25,6.6,1.72);
  for(const x of [-3.3,3.3])q.tube([[x,6.83,0],[x*.99,7.02,0],[x*.93,7.14,0],[x*.9,6.99,0]],.065,'#7a8974');for(let j=0;j<9;j++)q.sphere(.085,-2.8+j*.7,6.93,0,'#74856e');
  q.box(.62,1.05,.06,0,4.51,2.36,'#314b43');for(const [j,c] of [...'大成殿'].entries())q.label(c,.32,.28,0,4.83-j*.30,2.405,{bg:'transparent',fg:'#c2aa6b',fontSize:200});
  for(let j=0;j<6;j++)q.box(5.2-j*.19,.075,2.2-j*.26,0,.06+j*.075,4.95,'#b2b9a4');for(const x of [-4.9,4.9]){q.box(.11,.1,8.4,x,1.18,1,'#c4c9b0');for(let j=0;j<10;j++)q.box(.10,.61,.10,x,.86,-2.8+j*.84,'#b9c1a8');}
  q.box(.8,.28,.75,0,.75,3.63,'#7d8b78');q.cyl(.23,.37,1.15,0,1.46,3.63,'#526357');q.sphere(.19,0,2.17,3.63,'#657364');q.box(.36,.13,.25,0,2.3,3.62,'#526357');q.tube([[-.23,1.94,3.65],[-.29,1.65,3.87],[0,1.72,3.97],[.29,1.65,3.87],[.23,1.94,3.65]],.1,'#5c6d5e');
  for(const x of [-3.3,3.3])for(const z of [3.6,5.2]){q.box(.43,.14,.43,x,.69,z,'#a9b7a1');q.cyl(.12,.21,.7,x,1.11,z,'#c6cbb6');q.sphere(.12,x,1.59,z,'#c9cfb8');}
  // Scarlet double-dragon screen faces east toward the river and normal city view.
  const screen=new T.Group();screen.name='qinhuai-dragon-screen';screen.position.set(-41,0,11);screen.rotation.y=Math.PI/2;neighborhood.add(screen);const d=builder(screen);const screenSnow=new T.Group();screenSnow.position.copy(screen.position);screenSnow.rotation.copy(screen.rotation);snowCaps.add(screenSnow);const ds=builder(screenSnow);
  d.box(8.6,2.05,.4,0,1.24,0,'#984e3e');d.box(8.9,.24,.7,0,.33,0,'#87917c');d.box(8.95,.16,.9,0,2.33,0,'#3d534b');ds.box(8.95,.07,.9,0,2.46,0,'#e5ebe4');for(const sign of [-1,1]){const a=[[-3.2,.9],[-2.7,1.1],[-2.8,1.6],[-2.3,1.85],[-1.75,1.5],[-1.5,.95],[-.8,1.1],[-.65,1.6],[-.3,1.73]].map(([x,y])=>[x*sign,y,.225]);d.tube(a,.055,'#bb9b58');d.sphere(.12,-.3*sign,1.73,.25,'#c5a363');d.tube([[-.4*sign,1.82,.25],[-.55*sign,2.01,.25],[-.7*sign,1.94,.25]],.025,'#c8ad6c');for(let j=0;j<6;j++)d.sphere(.035,(-2.8+j*.36)*sign,1.17+(j%3)*.22,.27,'#ceb176');}d.sphere(.12,0,1.72,.25,'#d1b46d');
  // Planters/trees: seasonal crowns swap visibility instead of allocating meshes on clicks.
  const spring=new T.Group(),winter=new T.Group();scene.add(spring,winter);const sp=builder(spring);
  // Bare limbs and their snow share one batch. The white ribbon follows only
  // the upper faces of a branch, and tapers into its bark at both ends.
  const winterWood={positions:[],colors:[],indices:[]};
  const frost=new T.Color('#d4e2ea');
  const stemRing=[0,Math.PI/3,2*Math.PI/3,Math.PI,4*Math.PI/3,5*Math.PI/3,2*Math.PI];
  const twigRing=[0,Math.PI/2,Math.PI,3*Math.PI/2,2*Math.PI];
  function winterLimb(a,b,r0,r1,bark,snowLoad,coatOnly=false){
   const axis=b.clone().sub(a).normalize();
   const side=new T.Vector3(-axis.z,0,axis.x).normalize();
   const up=side.clone().cross(axis);
   const {positions,colors,indices}=winterWood;
   const barkAngles=r0<.030?twigRing:stemRing,facetArc=barkAngles[1];
   function ring(t,angles,ice){
    const radius=r0+(r1-r0)*t,mid=a.clone().lerp(b,t);
    for(const angle of angles){
     const c=Math.cos(angle),s=Math.sin(angle);
     // Follow the same section as the wood. The snow touches
     // the bark along its sides and both tips, even on a steep shoot.
     const facetMid=(Math.floor(angle/facetArc)+.5)*facetArc;
     const section=ice?radius*Math.cos(facetArc*.5)/Math.cos(angle-facetMid):radius;
     const crest=ice?Math.max(0,(c-Math.cos(1.04))/(1-Math.cos(1.04))):0;
     const swell=radius*snowLoad*crest*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.09)/.85)));
     positions.push(mid.x+side.x*s*section+up.x*(c*section+swell),
                    mid.y+side.y*s*section+up.y*(c*section+swell),
                    mid.z+side.z*s*section+up.z*(c*section+swell));
     const color=ice?frost:bark;
     colors.push(color.r,color.g,color.b);
    }
   }
   function skin(times,angles,ice){
    let first=positions.length/3;
    for(let row=0;row<times.length;row++){
     ring(times[row],angles,ice);
     if(row){
      const last=first-angles.length;
      for(let j=0;j<angles.length-1;j++)indices.push(last+j,last+j+1,first+j, last+j+1,first+j+1,first+j);
     }
     first+=angles.length;
    }
   }
   if(!coatOnly)skin([0,1],barkAngles,false);
   if(snowLoad&&axis.y<.93)skin([.09,.53,.94],[-1.04,0,1.04],true);
  }
  function winterCrown(x,z,count,stub,stubY,barkHex,crotchY=stubY){
   let seed=(Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663))>>>0;
   const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
   const bark=new T.Color(barkHex);
   const radius=count===5?1.10:1.01;
   function extend(p,angle,length,rise){
    const dx=p.x-x+Math.cos(angle)*length,dz=p.z-z+Math.sin(angle)*length;
    const distance=Math.hypot(dx,dz);
    // Slope the outermost shoots upward inside the existing planting bed's
    // surveyed canopy clearance, especially beside the lab and lane houses.
    const scale=distance>radius ? radius/distance : 1;
    return new T.Vector3(x+dx*scale,Math.min(p.y+rise,3.53),z+dz*scale);
   }
   const phase=stub?0:rand()*Math.PI*2;
   for(let j=0;j<count;j++){
    const baseAngle=phase+j*Math.PI*2/count;
    const root=new T.Vector3(x+stub*Math.cos(baseAngle),stubY,z+stub*Math.sin(baseAngle));
    if(stub){
     const crotch=new T.Vector3(x,crotchY,z);
     const limbRadius=count===5 ? .045 : .04;
     winterLimb(crotch,root,limbRadius,limbRadius,bark,1.5,true);
    }
    const angle=baseAngle+(rand()-.5)*.52;
    const spread=(stub ? .18 : .44)+rand()*.18, rise=.25+rand()*.24;
    const joint=extend(root,angle,spread,rise),fork=extend(joint,angle+(rand()-.5)*.6,.22+rand()*.15,.11+rand()*.18);
    winterLimb(root,joint,stub ? .049 : .080,.040,bark,1.2);
    winterLimb(joint,fork,.040,.027,bark,1.35);
    for(const hand of [-1,1]){
     const bend=angle+hand*(.43+rand()*.66),from=hand<0?joint:fork;
     const knuckle=extend(from,bend,.18+rand()*.19,.21+rand()*.19);
     const tip=extend(knuckle,bend+hand*(rand()-.24),.12+rand()*.15,.11+rand()*.22);
     winterLimb(from,knuckle,.029,.016,bark,1.0);
     winterLimb(knuckle,tip,.016,.005,bark,rand()<.47 ? .68 : 0);
     const twig=extend(knuckle,bend-hand*1.10,.12+rand()*.18,.10+rand()*.25);
     winterLimb(knuckle,twig,.013,.004,bark,0);
    }
    // A shorter, upright fork lifts the middle of each crown out of the bowl.
    if(j%2===0){
     const inward=angle+Math.PI*.61;
     const leader=extend(root,inward,.16+rand()*.11,.59+rand()*.18);
     winterLimb(root,leader,.036,.018,bark,.65);
     winterLimb(leader,extend(leader,inward-.71,.19,.37),.018,.005,bark,.7);
     winterLimb(leader,extend(leader,inward+.82,.14,.23),.014,.004,bark,0);
    }
   }
  }
  for(const [x,z] of [[-7.4,9.8],[-21,-18.2],[3.9,11.8]]){
   n.box(.9,.35,.9,x,.19,z,'#4b655f');n.cyl(.09,.17,2.3,x,.95,z,'#665d52');
   for(let j=0;j<5;j++){const a=j*Math.PI*2/5,xx=x+Math.cos(a)*.55,zz=z+Math.sin(a)*.55;n.tube([[x,1.4,z],[xx,2.2,zz]],.045,'#665d52');sp.sphere(.57,xx,2.38+j%2*.25,zz,j%2?'#a2b69a':'#c2bcad');}
   winterCrown(x,z,5,.55,2.2,'#665d52',1.4);
  }
  // Connected urban ground plan. Raised pedestrian districts define streets without
  // replacing the original rain-reflecting asphalt with a second ground material.
  // Shared ground grammar: dark asphalt, grey-green granite and planted soil.
  // Collect footprints first; render their union once instead of stacking slabs.
  const urbanPaving=[],pedestrianSurfaces=[],crossingSurfaces=[],curbRamps=[];
  const groundStone=new T.MeshStandardMaterial({color:'#929f9b',roughness:.72,metalness:.015});
  const groundAsphalt=new T.MeshStandardMaterial({color:'#34454e',roughness:.82,metalness:0});
  const groundSnow=new T.MeshStandardMaterial({color:'#d5e0e3',roughness:.96,metalness:0});
  groundStone.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 groundPosition;').replace('#include <begin_vertex>','#include <begin_vertex>\ngroundPosition = (modelMatrix * vec4(position,1.0)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 groundPosition;').replace('#include <color_fragment>',`#include <color_fragment>
    vec2 stoneUV=groundPosition.xz/vec2(1.2,.6);
    stoneUV.x+=mod(floor(stoneUV.y),2.0)*.5;
    vec2 fw=max(fwidth(stoneUV),vec2(.0001));
    vec2 jointDistance=min(fract(stoneUV),1.0-fract(stoneUV));
    vec2 joints=1.0-smoothstep(vec2(.012),vec2(.012)+fw,jointDistance);
    float fade=1.0-smoothstep(.08,.35,max(fw.x,fw.y));
    float variation=fract(sin(dot(floor(stoneUV),vec2(12.9898,78.233)))*43758.5453);
    diffuseColor.rgb*=1.0-.13*max(joints.x,joints.y)*fade+(variation-.5)*.09*fade;
    diffuseColor.rgb+=vec3(.014,.009,.005)*variation*fade;`);
  };
  campusGardenPath.material=groundStone;
  scene.traverse(mesh=>{if(mesh.isMesh&&Array.isArray(mesh.material)&&mesh.material[0]?.color?.getHexString()==='6e7f89')mesh.material[0]=groundStone;if(mesh.isMesh&&mesh.material?.color?.getHexString()==='a1aca0')mesh.material=groundStone;});
  groundStone.customProgramCacheKey=()=> 'hankou-runner-bond-granite';
  groundAsphalt.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 vPavement;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvPavement=(modelMatrix*vec4(position,1.0)).xz;');
    shader.fragmentShader='varying vec2 vPavement;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 chip = vPavement*24.0;
      float coarse = sin(vPavement.x*.59+vPavement.y*.33)*sin(vPavement.y*.68-vPavement.x*.17);
      float speck = fract(sin(dot(floor(chip),vec2(31.41,73.17)))*15823.9);
      float nearFade = 1.0-smoothstep(.3,1.2,max(fwidth(chip.x),fwidth(chip.y)));
      diffuseColor.rgb *= .98 + coarse*.055 + (speck-.5)*.11*nearFade;`);
  };
  groundAsphalt.customProgramCacheKey=()=> 'hankou-asphalt-aggregate';
  // These street surfaces can be merged and have unrelated mesh UVs. Use the
  // world X/Z plane so paving, raised crossings and ramps meet at their edges.
  const streetTextures=window.itongSurfacePalette?.load(T);
  if(streetTextures){
   const wetWeight={get value(){
    const weather=scene.userData.weatherTransition;
    return weather?(1-weather.daylight)*(1-weather.snowfall):1;
   }};
   for(const [material,road] of [[groundStone,false],[groundAsphalt,true]]){
    const slabTexture=road?streetTextures.asphalt:streetTextures.bluestone;
    if(!slabTexture)continue;
    const compile=material.onBeforeCompile;
    material.onBeforeCompile=function(shader,renderer){
     compile.call(this,shader,renderer);
     shader.uniforms.pavingAlbedo={value:slabTexture.albedo};
     shader.uniforms.pavingRelief={value:slabTexture.normal};
     shader.uniforms.pavingReady=slabTexture.ready;
     shader.uniforms.pavingRain=wetWeight;
     shader.fragmentShader=`uniform sampler2D pavingAlbedo;
      uniform sampler2D pavingRelief;
      uniform float pavingReady;
      uniform float pavingRain;
      `+shader.fragmentShader;
     // One sheet spans several individual pavers. On asphalt its denser,
     // desaturated grain sits under the dark binder instead of drawing stones.
     const uv=road?'vPavement*.87':'groundPosition.xz*.29';
     shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 surfaceUV=${uv};
      vec3 mineral=texture2D(pavingAlbedo,surfaceUV).rgb;
      vec4 scannedSurface=texture2D(pavingRelief,surfaceUV);
      vec3 relief=scannedSurface.rgb*2.-1.;
      float grain=dot(mineral,vec3(.2126,.7152,.0722));
      float scuff=clamp(pow(max(.008,grain)/${road?'.0585':'.0940'},.48),.53,1.6);
      vec2 worldP=${road?'vPavement':'groundPosition.xz'};
      float lowBed=.5+.5*sin(worldP.x*.83+sin(worldP.y*.48))*cos(worldP.y*.74-worldP.x*.20);
      float damp=pavingRain*smoothstep(.26,.80,lowBed+.13*(1.-scuff));
      vec3 body=diffuseColor.rgb*mix(1.,scuff,${road?'.40':'.88'});
      ${road?'':'body*=mix(vec3(1.),clamp(mineral/max(.045,grain),vec3(.65),vec3(1.42)),.34);'}
      diffuseColor.rgb=mix(diffuseColor.rgb,body*mix(1.,${road?'.72':'.76'},damp),pavingReady);
      roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor+(scannedSurface.a-.5)*.70+(scuff-1.)*.11-damp*${road?'.44':'.32'},.25,.96),pavingReady);`);
     shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 pavingSlope=(viewMatrix*vec4(relief.x,0.,relief.y,0.)).xyz;
      normal=normalize(normal+(pavingSlope-normal*dot(normal,pavingSlope))*${road?'.20':'.46'}*pavingReady*(1.-damp*.56));`);
    };
    material.customProgramCacheKey=()=>road?'hankou-textured-asphalt-v2':'hankou-textured-pavers-v2';
   }
  }
  const paving=(name,x,z,w,d)=>{const top=.26;const p={name,x,z,w,d,top};urbanPaving.push(p);pedestrianSurfaces.push(p);};
  // Independent pedestrian direction sign, not lettering pasted on historic masonry.
  n.cyl(.045,.065,1.55,-14.7,.96,-25.1,'#526b73');n.box(1.8,.55,.10,-14.7,1.62,-25.1,'#31505b');n.label('北大楼',1.45,.34,-14.7,1.62,-25.16,{bg:'transparent',fg:'#e3e8d7',fontSize:180});
  // Parcel-first masterplan: the campus, civic square and lab each have a
  // bounded plot. Streets occupy reserved corridors, never leftover empty space.
  // One complete axial parcel: both wings, all three gate openings and the
  // street landing share a boundary instead of a narrow tongue under the gate.
  paving('campus-forecourt',-11,-25.2625,28.8,26.075);
  paving('campus-entrance',-11,-14.2,9,3.9,'#a5acad');
  // Granite joints share world coordinates across courts, paths and sidewalks.
  // Keep the original lab entrance pavement; no isolated slab over the parking/crossing.
  paving('bridge-west-approach',-41.6,18.7,5.85,1.6,'#a6afb1');
  paving('river-west-promenade',-39.7375,15.9,2.125,48.2);
  // A broad stone apron tapers to the street at its T-junction.
  paving('west-quay-north-apron',-41.2475,6.84,.895,30.08);
  paving('west-quay-south-apron',-41.2475,33.06,.895,13.88);
  // Forecourt between the dragon screen and the hall's existing bridge walk.
  // Its south edge is set back from the waterfront carriageway at z=21.9.
  paving('quay-screen-court',-45.095,13.665,6.8,16.43);
  paving('river-east-promenade',-28.9,15.9,1.2,48.2,'#899ba1');
  paving('bridge-east-approach',-26.4,18.7,5.85,1.6,'#a6afb1');
  paving('bridge-city-link',-23.5,17.1,1.2,4.8,'#a6afb1');
  paving('residential-block',-2,-48,17.9,8.6);
  paving('gulou-court',-19.8,-1.275,17.8,14.95);
  paving('jiming-court',16,-23.46,23.6,21.08);
  // Front landings widen the doorway-to-walk transition, without paving over
  // the riverside garden, road network or the Hall's raised historic terrace.
  paving('hall-front-landing',-48.5,6.5,14,2.4);
  paving('wall-gate-landing',-46.74,-33.1,7,2.8);
  paving('zifeng-court',-8,-64,10.5,10.5);
  paving('river-lab-walk',-19.5,6,19.8,1.8,'#a2aaa5');
  paving('temple-lab-walk',3.5,-21.3,1.5,16,'#a2aaa5');
  // The southern block is a public garden, not an unbounded asphalt apron.
  paving('river-garden-block',-19.8,11.8,17,7.8,'#929e99');
  for(const x of [-24.6,-15]){n.box(6.2,.14,5.5,x,.23,11.8,'#627d6b',{outline:false});sn.box(6.2,.07,5.5,x,.335,11.8,'#d8e5e7',{outline:false});}
  paving('garden-central-walk',-19.8,11.3,2,10.6,'#a6aea4');
  paving('garden-bridge-walk',-23.5,15.2,11,1.2,'#a6aea4');
  for(const x of [-24.6,-15]){
   for(let j=0;j<4;j++)n.box(2.1,.08,.105,x,.62,8.41+j*.13,j%2?'#a58d6c':'#b29a78',{outline:false});
   for(let j=0;j<3;j++)n.box(2.1,.10,.065,x,.76+j*.14,8.39,j%2?'#a58d6c':'#b29a78',{outline:false});
   for(const dx of [-.8,.8]){n.box(.07,.65,.055,x+dx,.62,8.36,'#47615d');n.box(.08,.4,.35,x+dx,.36,8.6,'#47615d');n.box(.16,.05,.45,x+dx,.18,8.6,'#47615d');}
   sn.box(2.1,.045,.5,x,.685,8.6,'#e1e8e7',{outline:false});
  }
  // Court gardens occupy the margins, leaving the campus central entrance clear.
  for(const x of [-21,-1])for(const z of [-20.6,-16.9]){n.box(1.2,.36,1.9,x,.36,z,'#667a79');n.box(1.06,.09,1.76,x,.59,z,'#647b68');sn.box(1.1,.075,1.8,x,.67,z,'#e1e9eb');}
  // Low-rise mixed-use blocks transition between civic foreground and distant skyline.
  const urbanBlocks=[[-61,-20,14,8.5,8.6],[41,-31,12,10,10.8],[61,20,13,14,9.8],[-28,-48,16,7.2,10.2],[-62,-32,16,10,9]];
  for(let k=0;k<urbanBlocks.length;k++){
   const district=new T.Group(),districtSnow=new T.Group();district.name='urban-block-'+k;neighborhood.add(district);snowCaps.add(districtSnow);cityGroups.push({owner:'urban-block-'+k,group:district,snow:districtSnow});
   const [x,z,w,d,h]=urbanBlocks[k];paving('urban-block-'+k,x,z,w+1.5,d+1.4);
   paintBlock(district,districtSnow,urbanBlocks[k],k+2);
  }
  // Small residential parcels follow the established outer streets. Low roofs
  // step down toward the civic core; each building owns its cutaway and snow.
  const homes=[
   [-60,-48,10,6,9],[-47,-48,8,6,6.8],[15,-48,9,6,8.8],
   [26,-48,8,6,10.5],[40,-48,9,6,7.2],[-62.5,-2,10,9,7],
   [-61,12,11,8,8.8],[40,-1,10,9,7.2],[40,14,10,10,9],[23,10,9,8,5.5]
  ];
  const detailMetal=new T.MeshStandardMaterial({color:'#81928d',roughness:.53,metalness:.28});
  const detailGlass=new T.MeshStandardMaterial({color:'#68858c',roughness:.24,metalness:.12});
  const detailWarmGlass=new T.MeshStandardMaterial({color:'#b4aa8c',roughness:.29,metalness:.08,emissive:'#d4ae73',emissiveIntensity:.19});
  const detailRoof=new T.MeshStandardMaterial({color:'#52696b',roughness:.72,metalness:.18});
  // Four material samples represent lime render, grey brick, old red brick and
  // pebble dash. UVs repeat at masonry scale, independently of floor and bay size.
  const housingSheet=elevationMap('housing-masonry.webp');
  const housingSkin=new T.MeshStandardMaterial({map:housingSheet,vertexColors:true,roughness:.94});
  housingSkin.userData.housingMasonry=true;
  scene.userData.neighborhoodDetailMaterials={metal:detailMetal,glass:detailGlass,warmGlass:detailWarmGlass,roof:detailRoof,plaster:[housingSkin]};
  const stairPlaster=['#a6acaa','#8b9390'];
  function applyHousingSkin(material){
   material.onBeforeCompile=shader=>{
    shader.uniforms.houseAlbedoReady={get value(){return housingSheet.image?.width?1:0;}};
    shader.uniforms.houseRain={get value(){const w=scene.userData.weatherTransition;return w?Math.max(0,1-w.daylight-w.snowfall):1;}};
    shader.vertexShader='attribute float houseSwatch; varying float vHouseSwatch,vHouseHeight;\n'+shader.vertexShader.replace(
     '#include <uv_vertex>','#include <uv_vertex>\nvHouseSwatch=houseSwatch;vHouseHeight=(modelMatrix*vec4(position,1.)).y;');
    shader.fragmentShader='uniform float houseAlbedoReady,houseRain; varying float vHouseSwatch,vHouseHeight;\n'+shader.fragmentShader.replace(
     '#include <map_fragment>',`
      vec2 uv=vMapUv;
      vec2 mirrored=1.-abs(mod(uv,2.)-1.);
      vec2 tile=vec2(mod(vHouseSwatch,2.),1.-floor(vHouseSwatch*.5));
      vec2 sampleUV=(tile+mix(vec2(.01),vec2(.99),mirrored))*.5;
      vec3 pigment=textureGrad(map,sampleUV,dFdx(uv)*.49,dFdy(uv)*.49).rgb;
      float value=dot(pigment,vec3(.2126,.7152,.0722));
      // Preserve the value hierarchy of the architecture. The source contains
      // diffuse pigment only, so the same wall catches sun, skylight and rain.
      float grain=clamp(value/.29,.39,1.61);
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(grain),clamp(pigment/max(value,.025),.52,1.55)*grain,.29),houseAlbedoReady*.80);
      float soaked=houseRain*(1.-smoothstep(.38,1.32,vHouseHeight+(grain-1.)*.18));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.77,.81,.85),soaked);
     `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor-=.15*soaked;`);
   };
   material.customProgramCacheKey=()=> 'housing-masonry-v1';
  }
  applyHousingSkin(housingSkin);
  const housingJoinery=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.035});
  const roomAtlas=elevationMap('apartment-interiors.webp');
  const housingWindow=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.14});
  housingWindow.userData.housingWindows=true;
  function applyHousingWindows(material){
   material.onBeforeCompile=shader=>{
    shader.uniforms.roomInterior={value:roomAtlas};
    shader.uniforms.roomAtlasReady={get value(){return roomAtlas.image?.width?1:0;}};
    shader.uniforms.roomDark={get value(){return 1-(scene.userData.weatherTransition?.daylight??0);}};
    shader.uniforms.roomSnow={get value(){return scene.userData.weatherTransition?.snowfall??0;}};
    const varyings='varying vec3 vRoomPos; varying vec3 vRoomUV; varying float vRoomLight;\n';
    shader.vertexShader='attribute float apartmentLight;attribute vec3 apartmentUV;'+varyings+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vRoomLight=apartmentLight;vRoomUV=apartmentUV;vRoomPos=(modelMatrix*vec4(position,1.)).xyz;`);
    shader.fragmentShader='uniform float roomDark,roomSnow,roomAtlasReady;uniform sampler2D roomInterior;\n'+varyings+
     shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 fn=normalize(cross(dFdx(vRoomPos),dFdy(vRoomPos)));
      vec3 right=normalize(vec3(fn.z,0.,-fn.x));
      vec3 towardEye=normalize(cameraPosition-vRoomPos);
      vec2 shift=vec2(dot(towardEye,right),towardEye.y)/max(.48,dot(towardEye,fn));
      vec2 roomUV=clamp((vRoomUV.xy-.5)*.73+.5-shift*vec2(.145,.095),.016,.984);
      float tile=mod(vRoomUV.z,4.),screen=floor(vRoomUV.z*.25);
      vec2 cell=vec2(mod(tile,2.),1.-floor(tile*.5));
      vec3 room=texture2D(roomInterior,(roomUV+cell)*.5).rgb;
      float headShadow=.61+.39*smoothstep(.0,.28,1.-vRoomUV.y);
      float edgeGlint=.09+.41*pow(1.-max(0.,dot(fn,towardEye)),2.);
      float lum=dot(room,vec3(.2126,.7152,.0722));
      vec3 interiorInk=mix(vec3(lum)*vec3(.75,.89,1.02),room,.48+.45*vRoomLight)
                     *mix(.78,.60,roomDark)*headShadow;
      // Partly drawn linen and etched stair glass interrupt repeated room
      // silhouettes, particularly when several storeys are visible at once.
      float covered=screen==1.?smoothstep(.49,.52,vRoomUV.x):
                    screen==2.?1.-smoothstep(.38,.41,vRoomUV.x):screen==3.?1.:0.;
      float fold=.91+.09*cos(vRoomUV.x*55.);
      vec3 cloth=mix(vec3(.105,.127,.135),vec3(.199,.178,.143),tile*.20)*fold;
      interiorInk=mix(interiorInk,cloth,covered*.86);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(interiorInk,diffuseColor.rgb*.82,edgeGlint+.065),roomAtlasReady*.92);`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec3 lamp=vRoomLight*roomDark*mix(vec3(1.13,.87,.62),vec3(.85,.79,.70),roomSnow);
      totalEmissiveRadiance+=lamp*mix(vec3(.13,.061,.020),room*.89+.012,roomAtlasReady)*(1.-covered*.55);
     `);
   };
   material.customProgramCacheKey=()=> 'housing-glass-v1';
  }
  applyHousingWindows(housingWindow);

  function apartmentFaces(group,snowGroup,plot,house){
   const [x,z,w,d,h]=plot, base=.18,storeys=Math.max(2,Math.round(h/2.55)),pitch=h/storeys;
   const walls={positions:[],colors:[],uv:[],indices:[],swatches:[]};
   const frames={positions:[],colors:[],uv:[],indices:[]};
   const panes={positions:[],colors:[],uv:[],indices:[],lit:[],rooms:[]};
   const snow={positions:[],colors:[],uv:[],indices:[]};
   const color=new T.Color();
   const snowFace=new T.MeshStandardMaterial({vertexColors:true,roughness:.97});
   const tints=['#c1bcb0','#9da8a9','#b5aa9a','#bdc3bc','#b2b3a4','#a58573','#b8b6a5','#a09e94','#b6a18f','#b9a48c'];
   for(const [facade,nx,nz] of [[0,0,1],[1,-1,0],[2,0,-1],[3,1,0]]){
    const span=nx?d:w,depth=(nx?w:d)/2;
    const bays=Math.max(3,Math.round(span/2.55));
    const balconyBay=(house+facade+1)%bays;
    const stairBay=(balconyBay+(house%2?1:2))%bays;
    const leftEnd=-span/2,defaultSwatch=[0,1,3,1,0,2,0,3,2,2][house];
    let swatch=defaultSwatch,room;
    function quad(batch,points,tint,light=0){
     const start=batch.positions.length/3;
     for(const [u,y,v] of points){
      batch.positions.push(x+nx*(depth+v)+nz*u,y,z+nz*(depth+v)-nx*u);
      color.set(tint);
      batch.colors.push(color.r,color.g,color.b);
      batch.uv.push((u+.46*house)/3.08,(y+.21*facade)/2.48);
      if(batch.swatches)batch.swatches.push(swatch);
      if(batch.lit){
       batch.lit.push(light);
       batch.rooms.push((u-room.l)/(room.r-room.l),(y-room.sill)/(room.head-room.sill),room.tile);
      }
     }
     batch.indices.push(start,start+1,start+2,start,start+2,start+3);
    }
    function face(batch,l,r,bt,tp,v,tint,light){
     if(r-l<.0001||tp-bt<.0001)return;
     quad(batch,[[l,bt,v],[r,bt,v],[r,tp,v],[l,tp,v]],tint,light);
    }
    // A sill or lintel has a real outward face, top and end returns, sharing
    // one vertex-colour batch with every other piece of opaque joinery.
    function ledge(l,r,bt,tp,back,front,tint,snowCap=false){
     face(frames,l,r,bt,tp,front,tint);
     quad(frames,[[l,tp,front],[r,tp,front],[r,tp,back],[l,tp,back]],tint);
     quad(frames,[[l,bt,back],[r,bt,back],[r,bt,front],[l,bt,front]],tint);
     quad(frames,[[l,bt,back],[l,bt,front],[l,tp,front],[l,tp,back]],tint);
     quad(frames,[[r,bt,front],[r,bt,back],[r,tp,back],[r,tp,front]],tint);
     if(snowCap)quad(snow,[[l,tp+.017,front],[r,tp+.017,front],[r,tp+.017,back],[l,tp+.017,back]],'#d9e3e5');
    }
    for(let j=0;j<bays;j++){
     const l=leftEnd+span*j/bays,r=leftEnd+span*(j+1)/bays,mid=(l+r)*.5,width=r-l;
     const stair=j===stairBay&&(facade===1||facade===2);
     const loggia=j===balconyBay||(facade===0&&bays>=4&&j===bays-1);
     const tint=stair?stairPlaster[house%2]:tints[house];
     swatch=stair?((house%2)?3:1):defaultSwatch;
     for(let f=0;f<storeys;f++){
      const bt=base+f*pitch,tp=bt+pitch;
      const seed=(house*29+facade*53+f*19+j*11)%47;
      const glazed=(house+facade+f)%3===0;
      const isLoggia=loggia&&f>0;
      const offset=(!stair&&!isLoggia&&j%2===0)?.07:0;
      const winW=width*(isLoggia?.86:stair?.42:.67);
      const a=mid-winW/2+offset,b=mid+winW/2+offset;
      const sill=bt+(isLoggia?.19:stair?.57:.68),head=tp-(stair?.55:.38);
      const inset=isLoggia?.40:stair?.13:.11;
      const smallDoor=f===0&&facade===0&&l<.58&&r>-.58;
      if(smallDoor){face(walls,l,r,bt,tp,0,tint);continue;}
      face(walls,l,r,bt,sill,0,tint);face(walls,l,r,head,tp,0,tint);
      face(walls,l,a,sill,head,0,tint);face(walls,b,r,sill,head,0,tint);
      const trimColor=house%3===0?'#666f6b':house%3===1?'#7a817a':'#7a7068';
      const shadow='#69706b',sash='#999d94';
      // Window and loggia reveals physically recede into the shell. Their
      // silhouette, self-shadow and parallax follow the eye at street level.
      quad(frames,[[a,sill,0],[a,sill,-inset],[a,head,-inset],[a,head,0]],shadow);
      quad(frames,[[b,sill,-inset],[b,sill,0],[b,head,0],[b,head,-inset]],shadow);
      quad(frames,[[a,head,-inset],[b,head,-inset],[b,head,0],[a,head,0]],'#69736f');
      quad(frames,[[a,sill,0],[b,sill,0],[b,sill,-inset],[a,sill,-inset]],'#ada99a');
      face(frames,a,b,sill,head,-inset,trimColor);
      const frame=.047, centre=a+winW*(stair?.5:seed%3===0?.38:.56);
      const paneA=['#627579','#526a71','#74837f','#667a81','#777974'][seed%5];
      const paneB=['#526367','#738081','#5c6c70','#819087'][seed%4];
      const lit=seed<10&&!stair?.45+seed*.045:0;
      const roomIndex=(house+facade*3+j*7+f*(3+j%2))%4;
      const screen=stair?3:seed%7===1?1:seed%7===4?2:0;
      room={l:a,r:b,sill,head,tile:roomIndex+4*screen};
      face(panes,a+frame,centre-.022,sill+frame,head-frame,-inset+.009,paneA,lit);
      face(panes,centre+.022,b-frame,sill+frame,head-frame,-inset+.009,paneB,lit*.8);
      if(!stair&&seed%4===0){
       const curtain=a+winW*(.19+.03*(seed%5));
       face(frames,a+frame,curtain,sill+frame,head-frame,-inset+.013,lit?'#b5a99a':'#8d968f');
      }
      if(seed%5===1||stair){
       const cross=head-.27;
       face(frames,a+frame,b-frame,cross-.022,cross+.016,-inset+.019,sash);
      }
      if(isLoggia){
       // Street-facing balconies project. Gable-end loggias stay recessed to
       // leave the sidewalk beside the building free.
       const outer=nx?.095:.39,edge=nx?.075:outer-.04;
       ledge(a-.065,b+.065,sill-.075,sill+.025,-.10,outer,'#99958b',true);
       if(glazed){
        face(frames,a+.014,b-.014,sill+.03,sill+.60,edge,'#879b98');
        for(let k=1;k<4;k++){
         const u=a+winW*k/4;
         face(frames,u-.018,u+.018,sill+.60,head-.02,edge,sash);
        }
        face(frames,a,b,head-.10,head-.028,edge,'#798d8f');
       }else{
        face(frames,a,b,sill+.03,sill+.39,edge,'#938c80');
        const railY=sill+.71;
        ledge(a,b,railY,railY+.027,edge-.025,edge+.012,trimColor);
        for(let k=0;k<7;k++){
         const u=a+.035+(winW-.07)*k/6;
         face(frames,u-.011,u+.011,sill+.39,railY,edge,trimColor);
        }
        if(seed%3!==0){
         const pot=seed%2?a+.26:b-.23;
         face(frames,pot-.135,pot+.135,sill+.11,sill+.52,edge-.035,'#996c50');
         for(const [dx,peak] of [[-.085,.24],[.015,.33],[.10,.18]])
          face(frames,pot+dx-.05,pot+dx+.05,sill+.47,sill+.47+peak,edge-.042,'#596b50');
        }
       }
      }else{
       ledge(a-.045,b+.045,sill-.067,sill+.009,-.022,.09,'#aaa89c',true);
       // A few protected condenser units hang beside the kitchen windows.
       if(seed%8===3&&!stair&&f>0){
        const ac=b+.10,wide=Math.min(.48,r-ac-.045);
        if(wide>.20){
         ledge(ac,ac+wide,sill+.03,sill+.34,0,.138,'#9b9b8e');
         for(let slat=0;slat<4;slat++)face(frames,ac+.029,ac+wide-.029,sill+.079+slat*.049,sill+.094+slat*.049,.141,'#6e746e');
        }
       }
      }
     }
    }
    // Dark plinth, limewashed stair strip and aligned rainwater downpipes.
    face(frames,leftEnd,span/2,.175,.46,.012,'#73807a');
    const drain=(house+facade)%2===0?leftEnd+.14:span/2-.15;
    ledge(drain-.028,drain+.028,.48,h+.18,0,.055,'#818985');
    for(let f=1;f<storeys;f++){
     const y=base+f*pitch;
     if((house+facade)%3===0)ledge(leftEnd,span/2,y-.045,y+.032,0,.061,'#a69f93');
    }
   }
   function finish(batch,material,owner){
    if(!batch.indices.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(batch.colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
    if(batch.swatches)geo.setAttribute('houseSwatch',new T.Float32BufferAttribute(batch.swatches,1));
    if(batch.lit){
     geo.setAttribute('apartmentLight',new T.Float32BufferAttribute(batch.lit,1));
     geo.setAttribute('apartmentUV',new T.Float32BufferAttribute(batch.rooms,3));
    }
    geo.setIndex(batch.indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);
    mesh.castShadow=batch!==snow;mesh.receiveShadow=true;owner.add(mesh);
   }
   finish(walls,housingSkin,group);finish(frames,housingJoinery,group);finish(panes,housingWindow,group);
   finish(snow,snowFace,snowGroup);
  }

  for(const [k,[x,z,w,d,h]] of homes.entries()){
   const district=new T.Group(),caps=new T.Group(),owner='housing-'+k;
   district.name=owner;caps.name=owner+'-snow';neighborhood.add(district);snowCaps.add(caps);
   cityGroups.push({owner,group:district,snow:caps});const b=builder(district),c=builder(caps);
   paving(owner+'-court',x,z+.5,w+1.8,d+2.4,'#939f9a');
   apartmentFaces(district,caps,[x,z,w,d,h],k);
   b.box(w+.22,.18,d+.22,x,h+.27,z,detailRoof);c.box(w+.26,.075,d+.26,x,h+.40,z,'#e3ebed');
   const pitched=[1,5,6,9].includes(k);
   if(pitched){
    // Low grey-tile ridges distinguish the riverside walk-ups from the later
    // flat concrete blocks. The gable belongs to the house, within its bounds.
    const run=d/2+.105,rise=.66,eave=h+.36,angle=Math.atan2(rise,run);
    const roofing=k%2?'#55676a':'#665f62';
    for(const sign of [-1,1]){
     const posZ=z+sign*run*.5;
     b.box(w+.26,.054,.096,x,eave-.045,z+sign*run,detailMetal,{outline:false});
     b.box(w+.23,.09,Math.hypot(run,rise),x,eave+rise*.5,posZ,roofing,{rotationX:sign*angle,outline:false});
     c.box(w+.25,.044,Math.hypot(run,rise),x,eave+rise*.5+.073,posZ,'#d7e0e3',{rotationX:sign*angle,outline:false});
     for(let i=1;i<8;i++){
      const f=i/8;
      b.box(w+.19,.021,.056,x,eave+rise*(1-f)+.054,z+sign*run*f,'#748080',{rotationX:sign*angle,outline:false});
     }
     const tri=new T.BufferGeometry();
     tri.setAttribute('position',new T.Float32BufferAttribute([
      x+sign*w/2,eave,z-run,x+sign*w/2,eave+rise,z,x+sign*w/2,eave,z+run
     ],3));
     tri.setIndex(sign>0?[0,1,2]:[2,1,0]);tri.computeVertexNormals();
     const gable=new T.Mesh(tri,b.mat(k%2?'#a89b8a':'#a2a498'));gable.receiveShadow=true;b.add(gable);
    }
    b.box(w+.3,.095,.14,x,eave+rise+.039,z,'#6f7773',{outline:false});
   }else{
    for(const zz of [z-d/2,z+d/2])b.box(w,.30,.12,x,h+.49,zz,detailMetal);
    for(const xx of [x-w/2,x+w/2])b.box(.12,.30,d,xx,h+.49,z,detailMetal);
    b.box(1.4,.65,1.2,x-w*.25,h+.7,z-.5,'#728782');
    c.box(1.45,.065,1.25,x-w*.25,h+1.06,z-.5,'#e3ebed');
   }
   b.box(1.08,1.48,.08,x,.94,z+d/2+.055,'#3d5659');b.box(1.75,.13,.85,x,1.78,z+d/2+.34,'#728982');c.box(1.78,.065,.85,x,1.88,z+d/2+.34,'#e3ebed');
   b.box(1.6,.025,.8,x,.195,z+d/2+.8,'#b6b9a5');
   b.box(.65,1.05,.022,x,.99,z+d/2+.108,detailGlass,{outline:false});
   b.box(.035,.28,.035,x+.30,.98,z+d/2+.14,detailMetal,{outline:false});
   b.box(1.3,.025,.49,x,1.705,z+d/2+.34,detailWarmGlass,{outline:false});
  }
  // Street-side pocket gardens leave the sidewalk width and doors unobstructed.
  const neighborhoodTrees=[[-56.5,-60.5],[-67.8,7],[-55,18],[-50.3,-24],[34.4,5.5],[46.7,7],[17.2,9],[17.2,14],[-53,-48],[20.75,-48],[33,-48]];
  for(const [k,[x,z]] of neighborhoodTrees.entries()){
   n.box(1.05,.28,1.05,x,.27,z,'#73877d');n.cyl(.075,.12,2.0,x,1.27,z,'#756b59');
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3,xx=x+Math.cos(a)*.38,zz=z+Math.sin(a)*.38;n.tube([[x,1.55,z],[xx,2.18,zz]],.04,'#756b59');sp.sphere(.65,xx,2.35+j*.13,zz,j%2?'#a2b69a':'#c2bcad');}
   winterCrown(x,z,3,.38,2.18,'#756b59',1.55);
  }
  const streetFurniture=[];
  for(const [x,z] of [[-68.7,-5.5],[-68.7,10],[-68.7,19],[46.7,-7],[46.7,3],[46.7,20],[-53,-44.4],[20.75,-44.4],[33,-44.4]]){
   n.cyl(.045,.09,2.65,x,1.48,z,'#4b656b');n.box(.42,.12,.4,x,2.85,z,'#536c70');n.box(.30,.14,.28,x,2.73,z,'#d9d5b3',{emissive:'#dfc991',emissiveIntensity:.4});sn.box(.44,.06,.42,x,2.94,z,'#e4ecef');streetFurniture.push({x,z,w:.5,d:.5});
  }
  for(const [x,z] of [[-53.8,19.8],[40,6.6],[17.4,17]]){
   paving('pocket-seat-'+x,x,z,3.6,1.4,'#9ca79b');n.box(2.0,.12,.48,x,.65,z,'#ac9474');n.box(2,.38,.08,x,.9,z-.2,'#ac9474');for(const dx of [-.76,.76])n.box(.07,.40,.36,x+dx,.40,z,'#4d6766');sn.box(2.02,.06,.50,x,.75,z,'#e4ecef');n.box(.38,.66,.38,x+1.4,.54,z,'#637a77');streetFurniture.push({x,z,w:3.6,d:1.4});
  }
  scene.userData.residentialInfill={homes,trees:neighborhoodTrees,streetFurniture};
  // A connected street graph. All roads have a physical asphalt surface;
  // sidewalks and lane marks are cut at intersections rather than crossing them.
  const roadNetwork=[
   {name:'civic-lane',x:-8.5,z:-3.125,w:3,d:16.35},
   {name:'campus-south-street',x:-8.5,z:-10.7,w:38,d:3},
   {name:'east-lab-avenue',x:8.5,z:7.05,w:4.4,d:38.3},
   {name:'south-street',x:-5.55,z:19.3,w:31.7,d:4.2},
   {name:'campus-west-street',x:-40,z:-32.9,w:3.3,d:47.4},
   {name:'campus-north-street',x:-11,z:-41,w:128.4,d:4.2},
   {name:'north-outer-street',x:-11,z:-55,w:128.4,d:4.4},
   {name:'west-outer-avenue',x:-73,z:-15.55,w:4.4,d:83.3},
   {name:'east-outer-avenue',x:51,z:-15,w:4.4,d:84.4},
   {name:'temple-east-street',x:31,z:-8.5,w:4.4,d:69.2},
   {name:'temple-south-street',x:29.75,z:-10.7,w:46.1,d:4.35},
   {name:'west-district-street',x:-50.25,z:-10.7,w:49.9,d:3},
   {name:'west-waterfront-street',x:-58,z:24,w:34.4,d:4.2},
   {name:'east-neighborhood-street',x:29.75,z:24,w:46.1,d:4.6}
  ];
  const inside=(r,x,z,pad=0)=>Math.abs(x-r.x)<r.w/2+pad&&Math.abs(z-r.z)<r.d/2+pad;
  // Door-to-door walking routes are explicit geometry, not merely touching plots.
  // They cross streets at grade; the curb generator leaves those openings clear.
  const walkSegments=[],walkEntrances=[];
  const walk=(name,points,width=.9,owner=null,existing=false)=>{
   for(let i=1;i<points.length;i++)walkSegments.push({name,a:points[i-1],b:points[i],width,owner,existing});
  };
  const entrance=(name,point,owner)=>walkEntrances.push({name,point,owner});
  walk('north-frontage',[[-70.4,-43.55],[48.4,-43.55]],.8);
  walk('west-neighborhood',[[-70.4,-43.55],[-70.4,21.4],[-39.3,21.4]],.7);
  walk('east-neighborhood',[[48.4,-43.55],[48.4,21.4],[6.1,21.4],[6.1,-12.65]],.8);
  walk('temple-neighborhood',[[28.5,-43.55],[28.5,21.4]],.8);
  walk('campus-frontage',[[-11,-12.65],[28.5,-12.65]],.85);
  walk('campus-entry',[[-11,-27.4],[-11,-12.65]],1.6,'campus');
  walk('campus-civic-crossing',[[-11,-12.65],[-11,-8.9]],1.6);
  entrance('North Building',[-11,-27.4],'campus');entrance('University gate',[-11,-14.7],'campus');
  walk('temple-entry',[[16,-13.6],[16,-12.65]],1.3,'jiming');entrance('Jiming Temple',[16,-13.6],'jiming');
  walk('civic-north',[[-28.9,-8.9],[6.1,-8.9]],.55);
  walk('civic-lane-side',[[-10.35,-8.9],[-10.35,6]],.6);
  walk('civic-river-link',[[-28.9,6],[-10.35,6]],1.1);
  walk('gulou-entry',[[-19.8,4.4],[-19.8,6]],1.6,'gulou');entrance('Drum Tower',[-19.8,4.4],'gulou');
  walk('garden-link',[[-19.8,6],[-19.8,15.2],[-23.5,15.2],[-23.5,18.7]],1.1);
  walk('garden-south-crossing',[[-19.8,15.2],[-19.8,21.85],[6.1,21.85]],1.1);
  walk('river-east',[[-28.9,-8.9],[-28.9,39.5]],.9);
  walk('river-west',[[-39.3,-8.9],[-39.3,39.5]],.9);
  walk('river-head',[[-39.3,-8.9],[-28.9,-8.9]],.55);
  walk('hall-bridge',[[-48.5,5.45],[-48.5,18.7],[-44.5,18.7]],1.3,'fuzimiao');entrance('Dacheng Hall',[-48.5,5.45],'fuzimiao');
  walk('west-bridge-ramp',[[-44.5,18.7],[-38.65,18.7]],1.6,null,true);
  walk('arched-bridge',[[-38.65,18.7],[-29.35,18.7]],1.6,null,true);
  walk('east-bridge-ramp',[[-29.35,18.7],[-23.5,18.7]],1.6,null,true);
  walk('lab-existing-entrance',[[-1,2.2],[-1,3.25],[5.45,3.25]],.65,'slab',true);
  walk('lab-sidewalk-link',[[5.45,3.25],[6.1,3.25]],.65);
  walk('lab-civic-crossing',[[-10.35,3.8],[-7,3.8],[-7,3.45],[-5.4,3.45],[-1,3.45]],.55,null,true);
  entrance('SLAB',[-1,2.2],'slab');
  homes.forEach(([x,z,w,d],i)=>{
   const door=[x,z+d/2+.82];entrance('Home '+(i+1),door,'housing-'+i);
   if(i<5)walk('home-'+i,[door,[x,-43.55]],1,'housing-'+i);
   else if(i===5)walk('home-'+i,[door,[x,3.8],[-70.4,3.8]],.9,'housing-'+i);
   else if(i===6)walk('home-'+i,[door,[x,17.5],[-70.4,17.5]],.9,'housing-'+i);
   else if(i===7)walk('home-'+i,[door,[x,4.4],[48.4,4.4]],.9,'housing-'+i);
   else if(i===8)walk('home-'+i,[door,[x,21.4]],1,'housing-'+i);
   else walk('home-'+i,[door,[23,16],[28.5,16]],.9,'housing-'+i);
  });
  // The northern apartment and five mixed-use blocks also receive front doors.
  const frontages=[[-2,-44.18,'neighbor-0'],...urbanBlocks.map(([x,z,w,d],i)=>[x,z+d/2+.1,'urban-block-'+i])];
  frontages.forEach(([x,z,owner],i)=>{
   n.box(1.1,1.6,.10,x,1,z,'#345158');n.box(1.7,.12,.8,x,1.9,z+.25,'#7b9291');
   entrance(owner,[x,z+.2],owner);
   const points=i===0?[[x,z+.2],[x,-43.55]]:i===1?[[x,z+.2],[x,-14.4],[-70.4,-14.4]]:i===2?[[x,z+.2],[x,-24.8],[48.4,-24.8]]:i===3?[[x,z+.2],[x,29],[48.4,29],[48.4,21.4]]:i===4?[[x,z+.2],[x,-43.55]]:[[x,z+.2],[x,-26.2],[-70.4,-26.2]];
   walk(owner+'-entry',points,.9,owner);
  });
  entrance('Zifeng Tower',[-8,-60.1],'zifeng');
  walk('zifeng-entry',[[-8,-60.1],[-13,-60.1],[-13,-43.55]],1.2,'zifeng');
  entrance('Ming city gate',[-46.74,-33.76],'wall');
  walk('wall-entry',[[-46.74,-33.76],[-46.74,-32.8],[-42.4,-32.8],[-42.4,-38.3],[-37.7,-38.3],[-37.7,-43.55]],1.2,'wall');
  // The distant skyline also belongs to the city, rather than floating beyond it.
  walk('northern-park-walk',[[-75,-58.2],[48.4,-58.2],[48.4,-43.55]],1.2);
  walk('northwest-link',[[-37.7,-58.2],[-37.7,-43.55]],1.2);
  skyline.forEach(([x,z,w,d],i)=>{
   const door=[x,z+d/2+.22],owner='skyline-'+i;
   n.box(1.3,1.8,.10,x,1.0,z+d/2+.04,'#345158');entrance('Skyline '+(i+1),door,owner);
   if(i<4)walk(owner+'-entry',[door,[x,-58.2]],1.2,owner);
   else if(i===4)walk(owner+'-entry',[door,[56,door[1]],[56,-8.1],[48.4,-8.1]],1.2,owner);
   else if(i===5)walk(owner+'-entry',[door,[78,14],[68.3,14],[68.3,-8.1],[48.4,-8.1]],1.1,owner);
   else walk(owner+'-entry',[door,[-73,door[1]],[-73,28],[-70.4,28],[-70.4,21.4]],1.2,owner);
  });
  walk('south-park-entry',[[16,21.4],[16,34],[-12,34]],1.2);
  // Empty blocks have a purpose: a campus grove, a city-wall garden and
  // an eastern neighborhood green. Keep low planting below landmark sightlines.
  walk('campus-grove',[[-31.5,-38.3],[-31.5,-8.9]],1.2);
  walk('grove-north-link',[[-37.7,-38.3],[-31.5,-38.3]],1.1);
  walk('wall-garden',[[-46.74,-32.8],[-46.74,-14.65],[-70.4,-14.65]],1.1);
  walk('east-green',[[16,-12.65],[16,6],[6.1,6]],1.1);
  const publicGardens=[
   {name:'campus-west-grove',x:-34.3,z:-25.2,w:3.6,d:18},
   {name:'campus-east-grove',x:-28.4,z:-25.2,w:3.6,d:18},
   {name:'wall-west-garden',x:-50.3,z:-24,w:4.7,d:13},
   {name:'wall-east-garden',x:-43.8,z:-24,w:3.4,d:13},
   {name:'east-neighborhood-green',x:22,z:-1,w:9,d:8},
   {name:'east-reading-garden',x:12.55,z:-1,w:3.5,d:8},
   {name:'west-waterfront-meadow',x:-60,z:20,w:13,d:1.5},
   {name:'east-waterfront-meadow',x:17,z:19,w:12,d:1.5},
   {name:'northwest-green',x:-56.5,z:-66,w:12,d:10},
   {name:'northeast-green',x:17,z:-70,w:14,d:16},
   {name:'west-park-belt',x:-82,z:-20,w:8,d:65},
   {name:'east-park-belt',x:60.5,z:-20,w:6,d:20},
   {name:'south-park-north-lawn',x:0,z:30,w:27,d:5},
   {name:'south-park-south-lawn',x:0,z:38,w:27,d:5}
  ];
  const gardenTrees=[];
  for(const g of publicGardens){
   n.box(g.w,.12,g.d,g.x,.17,g.z,'#637e6e',{outline:false});
   sn.box(g.w,.065,g.d,g.x,.265,g.z,'#d9e5e5',{outline:false});
   if(g.d>4)for(let j=0,count=Math.max(2,Math.floor(g.d/6));j<count;j++){
    const x=g.x+(g.w>10?(j%2?2.2:-2.2):0),z=g.z-g.d/2+2+j*(g.d-4)/(count-1),height=2.5;
    n.cyl(.07,.12,height,x,1.4,z,'#6f6b56');
    sp.sphere(.8,x,2.9,z,'#9baf91');sp.sphere(.65,x+.4,2.65,z+.3,'#7f9d82');winterCrown(x,z,4,0,2.37,'#6f6b56');
    gardenTrees.push({x,z,w:2.1,d:2.1});
   }
  }
  const winterCanopy=new T.BufferGeometry();
  winterCanopy.setAttribute('position',new T.Float32BufferAttribute(winterWood.positions,3));
  winterCanopy.setAttribute('color',new T.Float32BufferAttribute(winterWood.colors,3));
  winterCanopy.setIndex(winterWood.indices);winterCanopy.computeVertexNormals();
  const winterBoughs=new T.Mesh(winterCanopy,new T.MeshStandardMaterial({vertexColors:true,roughness:.91}));
  winterBoughs.material.name='Frosted winter branches';
  winterBoughs.castShadow=winterBoughs.receiveShadow=true;winter.add(winterBoughs);
  const gardenSeats=[[-33.1,-16],[-29.8,-34],[-48.1,-16.4],[14.2,3],[-42.3,27.4]];
  for(const [x,z] of gardenSeats){
   for(let j=0;j<4;j++)n.box(.09,.08,1.7,x-.17+j*.115,.60,z,j%2?'#a18a6c':'#b29b7b',{outline:false});
   for(let j=0;j<3;j++)n.box(.065,.10,1.7,x-.20,.72+j*.13,z,j%2?'#a18a6c':'#b29b7b',{outline:false});
   for(const dz of [-.65,.65])n.box(.055,.62,.055,x-.20,.59,z+dz,'#536e68',{outline:false});
   for(const dz of [-.65,.65])n.box(.30,.40,.07,x,.35,z+dz,'#536e68');
   sn.box(.46,.055,1.72,x,.70,z,'#e1e8e7',{outline:false});
  }
  scene.userData.publicRealm={gardens:publicGardens,trees:gardenTrees,seats:gardenSeats};
  const routeContains=(seg,x,z,pad=0)=>Math.abs(x-(seg.a[0]+seg.b[0])/2)<=Math.abs(seg.a[0]-seg.b[0])/2+seg.width/2+pad&&Math.abs(z-(seg.a[1]+seg.b[1])/2)<=Math.abs(seg.a[1]-seg.b[1])/2+seg.width/2+pad;
  const routeCrossings=[];
  for(const seg of walkSegments){
   if(seg.existing)continue;
   const dx=seg.b[0]-seg.a[0],dz=seg.b[1]-seg.a[1],length=Math.hypot(dx,dz),cuts=[0,1];
   for(const r of roadNetwork){
    const axis=dx?0:1,center=dx?r.x:r.z,size=dx?r.w:r.d,delta=dx||dz;
    const cross=dx?seg.a[1]:seg.a[0],crossCenter=dx?r.z:r.x,crossSize=dx?r.d:r.w;
    if(Math.abs(cross-crossCenter)>crossSize/2+seg.width/2)continue;
    for(const edge of [center-size/2,center+size/2]){const t=(edge-seg.a[axis])/delta;if(t>0&&t<1)cuts.push(t);}
   }
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++){
    const t=(cuts[j-1]+cuts[j])/2,unit=length*(cuts[j]-cuts[j-1]);if(unit<.001)continue;
    const x=seg.a[0]+dx*t,z=seg.a[1]+dz*t,onRoad=roadNetwork.some(r=>inside(r,x,z,.01));
    // Flush crossing panels cannot form a raised obstruction across the street.
    const w=dx?unit+.012:seg.width,d=dz?unit+.012:seg.width;
    (onRoad?crossingSurfaces:pedestrianSurfaces).push({name:seg.name,x,z,w:dx?unit:seg.width,d:dz?unit:seg.width,top:onRoad?.055:.26});
    if(!onRoad){
     // Lower the pavement toward a crossing rather than leaving a vertical curb.
     for(const end of [cuts[j-1],cuts[j]]){
      const ex=seg.a[0]+dx*end,ez=seg.a[1]+dz*end;
      const direction=end===cuts[j-1]?1:-1;
      if(roadNetwork.some(r=>inside(r,ex-dx/length*direction*.02,ez-dz/length*direction*.02))){
       const run=Math.min(1.8,unit/2);
       curbRamps.push({x:ex+dx/length*direction*run/2,z:ez+dz/length*direction*run/2,w:dx?run:seg.width,d:dz?run:seg.width,a:[ex,ez],b:[ex+dx/length*direction*run,ez+dz/length*direction*run],low:.055,high:.26,name:seg.name});
      }
     }
    }
   }
   for(const r of roadNetwork){const horizontal=seg.a[1]===seg.b[1];if(horizontal&&r.d>r.w&&routeContains(seg,r.x,seg.a[1])&&inside(r,r.x,seg.a[1]))routeCrossings.push({x:r.x,z:seg.a[1],w:r.w,d:seg.width});if(!horizontal&&r.w>r.d&&routeContains(seg,seg.a[0],r.z)&&inside(r,seg.a[0],r.z))routeCrossings.push({x:seg.a[0],z:r.z,w:seg.width,d:r.d});}
  }
  // Gradual six-unit landings meet the real arched deck at its .66 top surface.
  const bridgeLandings=[];
  const ramp=(name,a,b,low,high,width)=>{
   bridgeLandings.push({name,a,b,low,high,width});
  };
  ramp('west-bridge-landing',[-44.5,18.7],[-38.65,18.7],.26,.66,1.65);
  ramp('east-bridge-landing',[-29.35,18.7],[-23.5,18.7],.66,.26,1.65);
  for(const [x,height] of [[-39.3,.26+(.66-.26)*5.2/5.85],[-28.9,.66-(.66-.26)*.45/5.85]]){
   ramp('promenade-north-'+x,[x,12.7],[x,18.7],.26,height,1.2);
   ramp('promenade-south-'+x,[x,18.7],[x,24.7],height,.26,1.2);
  }
  scene.userData.walkNetwork={segments:walkSegments,entrances:walkEntrances,bridgeLandings,crossings:routeCrossings};

  const pavementStrips=[],retiredRoadsideStrips=[],roadEdgeLines=[];
  for(const road of roadNetwork){
   const alongZ=road.d>road.w,length=alongZ?road.d:road.w,width=alongZ?road.w:road.d;
   // Preserve the original central street reflector: matching asphalt has no
   // extra reflective render pass, and is raised only beyond its immediate area.
   // Asphalt and snow are rendered once from the union below.
   for(let j=-length/2+.5;j<length/2;j+=1){
    const x=road.x+(alongZ?0:j),z=road.z+(alongZ?j:0);
    const junction=roadNetwork.some(r=>r!==road&&inside(r,x,z,.5));
    const sampleNumber=Math.round(j+length/2-.5);
    const openLane=!junction&&!walkSegments.some(seg=>routeContains(seg,x,z,.8));
    if(openLane && sampleNumber%4===1)
      n.box(alongZ?.075:1.15,.01,alongZ?1.15:.075,x,.063,z,'#cfb47a',{outline:false});
    if(!junction&&!walkSegments.some(seg=>routeContains(seg,x,z,.4)))for(const side of [-1.02,1.02])sn.box(alongZ?.22:1.02,.006,alongZ?1.02:.22,x+(alongZ?side:0),.19,z+(alongZ?0:side),'#738f9f',{outline:false});
    for(const sign of [-1,1]){
     const xx=x+(alongZ?sign*(width/2+.35):0),zz=z+(alongZ?0:sign*(width/2+.35));
     if(roadNetwork.some(r=>r!==road&&inside(r,xx,zz,.52)))continue;
     if(walkSegments.some(seg=>routeContains(seg,xx,zz,.1)))continue;
     const w=alongZ?.65:1.02,d=alongZ?1.02:.65;
     // End civic lane in the shared pedestrian square, not through its paving.
     if(road.name==='civic-lane'&&z>4.7)continue;
     // The connected named walking network already supplies the useful sidewalks.
     // Do not lay a second, disconnected granite ribbon on every road edge.
     retiredRoadsideStrips.push({x:xx,z:zz,w,d,road:road.name});
    }
   }

  }
  // Solid edge paint belongs on asphalt, not a raised strip beside it. Coalesce
  // samples into continuous runs, breaking before junctions and walking crossings.
  for(const road of roadNetwork){
   const alongZ=road.d>road.w,length=alongZ?road.d:road.w,width=alongZ?road.w:road.d;
   for(const side of [-1,1]){
    let start=null;
    const flush=end=>{if(start===null)return;const span=end-start;if(span>.45){const mid=(start+end)/2,x=road.x+(alongZ?side*(width/2-.14):mid),z=road.z+(alongZ?mid:side*(width/2-.14)),w=alongZ?.055:span,d=alongZ?span:.055;roadEdgeLines.push({x,z,w,d,road:road.name});n.box(w,.008,d,x,.07,z,'#b5beb7',{outline:false});}start=null;};
    for(let t=-length/2+.5;t<=length/2-.5+.001;t+=.25){
     const x=road.x+(alongZ?side*(width/2-.14):t),z=road.z+(alongZ?t:side*(width/2-.14));
     const clear=t<length/2-.5&& !roadNetwork.some(r=>r!==road&&inside(r,x,z,.8))&&!walkSegments.some(seg=>routeContains(seg,x,z,.45));
     if(clear){if(start===null)start=t;}else flush(t-.25);
    }
    flush(length/2-.5);
   }
  }
  // A zebra crossing runs between footways. Paint each bar across the walk's
  // width, at intervals along the pedestrian route, with an asphalt gap at the curb.
  const crossings=[{x:-8.5,z:3.8,w:3,d:.55}];
  for (const crossing of [...routeCrossings,...crossings]) {
    const alongX=crossing.w>=crossing.d;
    const length=alongX?crossing.w:crossing.d;
    const barLength=Math.min(1.5,(alongX?crossing.d:crossing.w)*.95);
    const count=Math.max(2,Math.floor((length-.24)/.37));
    const pitch=(length-.24)/count;
    for(let i=0;i<count;i++) {
      const along=(i+.5)*pitch-length/2+.12;
      n.box(alongX?pitch*.5:barLength,.009,alongX?barLength:pitch*.5,
        crossing.x+(alongX?along:0),.070,crossing.z+(alongX?0:along),'#c9c6ad',{outline:false});
    }
  }
  // Low planted setbacks and plazas subdivide the outer urban fabric.
  for(let j=0;j<skyline.length;j++){const [x,z,w,d]=skyline[j];paving('skyline-apron-'+j,x,z,w+3,d+3,'#788991');}
  for(const [x,z,w,d] of [[40,-19,12,9],[-58,-7.9,16,1.5]]){
   n.box(w,.14,d,x,.15,z,'#627a70',{outline:false});sn.box(w,.065,d,x,.255,z,'#d4e1e3',{outline:false});
  }
  scene.userData.masterplan={version:3,pavementStrips,crossings,principle:'connected streets, bounded civic parcels, continuous river walks'};
  // Axis-aligned rectangle subtraction gives a watertight, non-overlapping union.
  // This removes doubled junctions in both rain and snow without depth offsets.
  const extent=r=>({x0:r.x-r.w/2,x1:r.x+r.w/2,z0:r.z-r.d/2,z1:r.z+r.d/2});
  const subtract=(a,b)=>{
   const x0=Math.max(a.x0,b.x0),x1=Math.min(a.x1,b.x1),z0=Math.max(a.z0,b.z0),z1=Math.min(a.z1,b.z1);
   if(x1-x0<1e-7||z1-z0<1e-7)return [a];
   return [{x0:a.x0,x1:x0,z0:a.z0,z1:a.z1},{x0:x1,x1:a.x1,z0:a.z0,z1:a.z1},{x0,x1,z0:a.z0,z1:z0},{x0,x1,z0:z1,z1:a.z1}].filter(r=>r.x1-r.x0>1e-7&&r.z1-r.z0>1e-7);
  };
  const union=(rects,holes=[])=>{
   const result=[];
   for(const r of rects){let pieces=[extent(r)];for(const cut of [...holes.map(extent),...result]){pieces=pieces.flatMap(p=>subtract(p,cut));if(!pieces.length)break;}result.push(...pieces);}
   return result;
  };
  const planePatch=(r,height,material,build=n)=>{
   const {x0,x1,z0,z1}=r,h=typeof height==='function'?height:()=>height;
   const points=[[x0,h(x0,z0),z0],[x0,h(x0,z1),z1],[x1,h(x1,z1),z1],[x1,h(x1,z0),z0]],v=[];
   for(const i of [0,1,2,0,2,3])v.push(...points[i]);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
   const m=new T.Mesh(geo,material);m.receiveShadow=true;build.add(m);return m;
  };
  const roadCells=union(roadNetwork),crossingCells=union(crossingSurfaces);
  for(const r of roadCells){planePatch(r,.027,groundAsphalt);planePatch(r,.166,sn.mat('#91a8b8'),sn);}
  for(const r of crossingCells){planePatch(r,.055,groundStone);planePatch(r,.217,groundSnow,sn);}
  // Original SLAB pavement stays intact; only its narrow connector blends heights.
  const originalSlabPavement=[{x:-1.1,z:2.55,w:9.6,d:2.3},{x:4.75,z:-1.35,w:2.1,d:10.1}];
  const rampRects=bridgeLandings.map(r=>({x:(r.a[0]+r.b[0])/2,z:(r.a[1]+r.b[1])/2,w:Math.abs(r.a[0]-r.b[0])||r.width,d:Math.abs(r.a[1]-r.b[1])||r.width}));
  const groundCells=union(pedestrianSurfaces,[...roadNetwork,...curbRamps,...rampRects,...originalSlabPavement]);
  for(const r of groundCells){planePatch(r,.26,groundStone);planePatch(r,.3125,groundSnow,sn);}
  const rampCells=[];
  for(const r of curbRamps){
   const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],length2=dx*dx+dz*dz;
   const height=(x,z)=>r.low+(r.high-r.low)*Math.max(0,Math.min(1,((x-r.a[0])*dx+(z-r.a[1])*dz)/length2));
   const cells=union([r],rampCells.map(q=>({x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2,w:q.x1-q.x0,d:q.z1-q.z0})));
   for(const cell of cells){planePatch(cell,height,groundStone);planePatch(cell,(x,z)=>.217+(height(x,z)-.055)/.205*.0955,groundSnow,sn);}rampCells.push(...cells);
  }
  const bridgeCells=[],landingSkirts=[];
  for(const [i,r] of bridgeLandings.entries()){
   const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len2=dx*dx+dz*dz;
   const height=(x,z)=>r.low+(r.high-r.low)*Math.max(0,Math.min(1,((x-r.a[0])*dx+(z-r.a[1])*dz)/len2));
   const cells=union([rampRects[i]],rampRects.slice(0,i));
   for(const cell of cells){
    planePatch(cell,height,groundStone);planePatch(cell,(x,z)=>height(x,z)+.0525,groundSnow,sn);
    // A ramp rises above the paving it replaces. At eye level its supporting
    // masonry is visible: a top-only ramp leaves a direct ray to the sky below.
    const {x0,x1,z0,z1}=cell,ring=[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];
    for(let j=0;j<4;j++){
     const [x,z]=ring[j],[nx,nz]=ring[(j+1)%4];
     const a=[x,height(x,z),z],b=[nx,height(nx,nz),nz],lowA=[x,.025,z],lowB=[nx,.025,nz];
     landingSkirts.push(...a,...lowA,...lowB,...a,...lowB,...b);
    }
   }bridgeCells.push(...cells);
  }
  // Curb faces only on the exposed outside boundary, never across shared seams.
  const edgeMaterial=new T.MeshStandardMaterial({color:'#7e8e89',roughness:.87,metalness:0,side:T.DoubleSide});
  edgeMaterial.userData.studioSurface='bluestone';
  const edgeVertices=[],edgeSegments=[];
  const allGround=[...groundCells,...rampCells,...bridgeCells],occupied=(x,z)=>allGround.some(r=>x>r.x0-1e-6&&x<r.x1+1e-6&&z>r.z0-1e-6&&z<r.z1+1e-6);
  for(const r of groundCells)for(const [x0,z0,x1,z1,ox,oz] of [[r.x0,r.z0,r.x1,r.z0,0,-.002],[r.x1,r.z0,r.x1,r.z1,.002,0],[r.x1,r.z1,r.x0,r.z1,0,.002],[r.x0,r.z1,r.x0,r.z0,-.002,0]]){
   const dx=x1-x0,dz=z1-z0,axis=dx?'x':'z',start=dx?x0:z0,delta=dx||dz;
   const cuts=[0,1];for(const q of allGround)for(const v of [q[axis+'0'],q[axis+'1']]){const t=(v-start)/delta;if(t>0&&t<1)cuts.push(t);}cuts.sort((a,b)=>a-b);
   for(let k=1;k<cuts.length;k++){const a=cuts[k-1],b=cuts[k],mid=(a+b)/2;if(b-a<1e-6||occupied(x0+dx*mid+ox,z0+dz*mid+oz))continue;
    const p=[x0+dx*a,.26,z0+dz*a],q=[x0+dx*b,.26,z0+dz*b],lo=[p[0],.03,p[2]],lq=[q[0],.03,q[2]];
    edgeVertices.push(...p,...lo,...q,...q,...lo,...lq);edgeSegments.push([p,q]);
   }
  }
  // Coalesce tiny collinear pieces produced by clipping into full curb runs.
  const edgeRuns=new Map();
  for(const [p,q] of edgeSegments){const axis=p[0]===q[0]?2:0,fixed=p[axis===0?2:0],key=axis+':'+fixed.toFixed(6);if(!edgeRuns.has(key))edgeRuns.set(key,{axis,fixed,intervals:[]});edgeRuns.get(key).intervals.push([Math.min(p[axis],q[axis]),Math.max(p[axis],q[axis])]);}
  edgeVertices.length=0;edgeSegments.length=0;
  for(const {axis,fixed,intervals} of edgeRuns.values()){
   intervals.sort((a,b)=>a[0]-b[0]);const runs=[];for(const range of intervals){const last=runs.at(-1);if(last&&range[0]<=last[1]+1e-6)last[1]=Math.max(last[1],range[1]);else runs.push([...range]);}
   for(const [a,b] of runs){const p=axis===0?[a,.26,fixed]:[fixed,.26,a],q=axis===0?[b,.26,fixed]:[fixed,.26,b],lo=[p[0],.03,p[2]],lq=[q[0],.03,q[2]];edgeVertices.push(...p,...lo,...q,...q,...lo,...lq);edgeSegments.push([p,q]);}
  }
  const edgeGeo=new T.BufferGeometry();edgeGeo.setAttribute('position',new T.Float32BufferAttribute(edgeVertices,3));edgeGeo.computeVertexNormals();const curbMesh=new T.Mesh(edgeGeo,edgeMaterial);curbMesh.receiveShadow=true;n.add(curbMesh);
  const landingGeo=new T.BufferGeometry();landingGeo.setAttribute('position',new T.Float32BufferAttribute(landingSkirts,3));landingGeo.computeVertexNormals();
  const support=new T.Mesh(landingGeo,edgeMaterial);support.receiveShadow=true;n.add(support);
  const snowEdgeGeo=edgeGeo.clone(),snowEdgePosition=snowEdgeGeo.attributes.position;for(let i=0;i<snowEdgePosition.count;i++)snowEdgePosition.setY(i,snowEdgePosition.getY(i)>.2?.3125:.26);snowEdgeGeo.computeVertexNormals();const snowEdge=new T.Mesh(snowEdgeGeo,groundSnow);snowEdge.receiveShadow=true;sn.add(snowEdge);
  scene.userData.groundDesign={version:1,stone:groundStone,asphalt:groundAsphalt,snow:groundSnow,pedestrianSurfaces,groundCells,roadCells,crossingCells,curbRamps,rampCells,bridgeCells,edgeSegments,top:.26,jointSize:[1.2,.6]};
  // Winter-only snow sculptures; the SLAB snowman sits in the front open space, away from Lulu and the entrance walk.
  const snowmen=new T.Group();snowmen.name='winter-snowmen';winter.add(snowmen);const sm=builder(snowmen);
  const snowmanSites=[[-19,-16.1,.85,-.18],[-3.5,-17.4,.62,.2],[-47,14,.72,-.35],[-3.4,10.5,.72,.15]];
  for(let i=0;i<snowmanSites.length;i++){const [x,z,k,lean]=snowmanSites[i],g=new T.Group();g.name='snowman-'+i;g.position.set(x,.22,z);g.scale.setScalar(k);g.rotation.y=lean;snowmen.add(g);const b=builder(g);
   b.sphere(.55,0,.48,0,'#e3edf0');b.sphere(.39,.035,1.1,0,'#eef3f3');b.sphere(.28,.06,1.62,0,'#f0f4f4');
   for(const xx of [-.045,.16])b.sphere(.026,xx,1.68,.254,'#334954');b.cyl(.005,.055,.25,.065,1.60,.34,'#c88b57',{rotationX:Math.PI/2,radialSegments:8});
   b.cyl(.32,.32,.045,.06,1.85,0,'#304c61');b.cyl(.21,.23,.23,.06,1.98,0,i===1?'#845960':'#385b68');b.cyl(.40,.40,.085,.035,1.35,0,i===1?'#b99561':'#986b62');
   for(const y of [.88,1.09,1.25])b.sphere(.028,.035,y,.37,'#40545d');
   for(const sign of [-1,1]){const yy=i===2&&sign===1?1.65:1.23;b.tube([[sign*.3,1.12,0],[sign*.58,yy,.03],[sign*.74,yy+.11,.04]],.025,'#6b6760');}
  }
  scene.userData.roadNetwork=roadNetwork;scene.userData.urbanPaving=urbanPaving;scene.userData.snowmanSites=snowmanSites;

  sn.box(199.8,.10,199.8,-3,.06,-20,'#dce6e9',{outline:false});
  const sidewalkShape=new T.Shape();[[-5.9,1.4],[3.7,1.4],[3.7,-6.4],[5.8,-6.4],[5.8,3.7],[-5.9,3.7]].forEach(([x,z],i)=>i?sidewalkShape.lineTo(x,-z):sidewalkShape.moveTo(x,-z));sidewalkShape.closePath();const sidewalkSnow=new T.Mesh(new T.ShapeGeometry(sidewalkShape),sn.mat('#e5ebeb'));sidewalkSnow.rotation.x=-Math.PI/2;sidewalkSnow.position.y=.34;sn.add(sidewalkSnow);
  // Thin snow rests above the real main roof, never a fake flat image.
  const roofSnow=new T.Group();roofSnow.name="main-roof-snow";scene.add(roofSnow);const sr=builder(roofSnow);const pavilion=roof.userData.pavilion;if(pavilion)pavilion.winterCover(sr);else sr.box(10.05,.09,7.75,-1,4.99,-2,'#e2ebef',{outline:false});
  for(const [x,z,w,d] of [[-7,5,2.3,1.1],[6.6,-4,1.4,3.5],[-12,3.5,5,1.2]])sn.box(w,.05,d,x,.07,z,'#dbe5e9',{outline:false});
  cityGroups.push({owner:'jiming',group:jiming,snow:jimingSnow},{owner:'campus',group:campus,snow:campusSnow},{owner:'zifeng',group:zifeng,snow:zifengSnow},{owner:'wall',group:wallGroup,snow:wallSnow},{owner:'gulou',group:gulou,snow:gulouSnow},{owner:'fuzimiao',group:waterside,snow:watersideSnow},{owner:'screen',group:screen,snow:screenSnow});
  scene.updateMatrixWorld(true);const bounds=(name,owner,group,min,max)=>{const b=new T.Box3(new T.Vector3(...min),new T.Vector3(...max)).applyMatrix4(group.matrixWorld);return{name,owner,min:b.min.toArray(),max:b.max.toArray()};};
  scene.userData.clearanceVolumes=[
   bounds('jiming-temple','jiming',jiming,[-8,0,-7],[8,10.9,7]),
   bounds('nanjing-drum-tower','gulou',gulou,[-6.4,0,-4.4],[6.4,8.8,4.4]),
   bounds('zifeng-tower','zifeng',zifeng,[-3.6,0,-3.45],[3.6,31.05,3.45]),
   {name:'slab',owner:'slab',min:[-6.1,0,-5.9],max:[4.1,5.1,2.2]},
   bounds('north-left-wing','campus',campus,[-6.65,0,-2.3],[-.95,4.2,2.3]),
   bounds('north-right-wing','campus',campus,[.95,0,-2.3],[6.65,4.2,2.3]),
   bounds('north-tower','campus',campus,[-1.56,0,-2.3],[1.56,7.35,2.5]),
   bounds('campus-gate','campus',entry,[-3.55,0,-.5],[3.55,4.05,.95]),
   {name:'original-street-notice',owner:'notice',min:[-6.85,0,2.65],max:[-5.35,2.45,3.05]},
   {name:'power-pole-front',owner:'power',min:[-6.85,0,4.4],max:[-6.45,7.85,4.8]},
   {name:'power-pole-rear',owner:'power',min:[-6.85,0,-7.22],max:[-6.45,7.65,-6.82]},
   {name:'power-lines',owner:'power',min:[-6.8,5.9,-7.05],max:[-6.1,7.9,4.65]},
   {name:'qinhuai-waterway',owner:'water',min:[-38.2,0,-8.2],max:[-29.8,.56,40]},
   bounds('fuzimiao-dacheng-hall','fuzimiao',waterside,[-5.95,0,-4.05],[5.95,7.3,6.05]),
   bounds('dragon-screen','screen',screen,[-4.5,0,-.45],[4.5,2.5,.45]),
   bounds('wall-gate','wall',wallGroup,[4.8,0,-12.8],[9.8,5.4,-9.8]),
   ...buildings.map((b,j)=>({name:'neighbor-'+j,owner:'neighbor-'+j,min:[b.x-b.w/2-.15,0,b.z-b.d/2-.15],max:[b.x+b.w/2+.15,b.h+4.5,b.z+b.d/2+.15]})),
   ...[[-7.4,9.8],[-21,-18.2],[3.9,11.8]].map(([x,z],j)=>({name:'tree-'+j,owner:'tree-'+j,min:[x-1.15,0,z-1.15],max:[x+1.15,3.3,z+1.15]})),
   ...homes.map(([x,z,w,d,h],j)=>({name:'housing-'+j,owner:'housing-'+j,min:[x-w/2-.15,0,z-d/2-.65],max:[x+w/2+.15,h+1.1,z+d/2+.82]})),
   ...neighborhoodTrees.map(([x,z],j)=>({name:'tree-infill-'+j,owner:'tree-infill-'+j,min:[x-1.05,0,z-1.05],max:[x+1.05,3.35,z+1.05]})),
   ...urbanBlocks.map(([x,z,w,d,h],j)=>({name:"urban-block-"+j,owner:"urban-block-"+j,min:[x-w/2,0,z-d/2],max:[x+w/2,h+.5,z+d/2]})),
   ...skyline.map(([x,z,w,d,h],j)=>({name:'skyline-'+j,owner:'skyline-'+j,min:[x-w/2-.15,0,z-d/2-.15],max:[x+w/2+.15,h+.8,z+d/2+.15]}))
  ];
  // Short planted verge modules replace selected redundant ribbons. Their outer
  // envelope includes the concrete rim, foliage and winter cap. Keep the complete
  // walking surface and every crossing clear, not merely the route centerline.
  const vergePlanters=[],rectOverlap=(a,b,pad=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad;
  const reserved=[...roadNetwork,...pedestrianSurfaces,...publicGardens,...streetFurniture,...gardenTrees,...gardenSeats.map(([x,z])=>({x,z,w:.5,d:1.8})),...scene.userData.clearanceVolumes.map(v=>({x:(v.min[0]+v.max[0])/2,z:(v.min[2]+v.max[2])/2,w:v.max[0]-v.min[0],d:v.max[2]-v.min[2]}))];
  const curbBlock=new T.MeshStandardMaterial({color:'#91928a',roughness:.82});
  curbBlock.userData.studioSurface='bluestone';
  const hedgeCrown=new T.IcosahedronGeometry(1,1);
  const hedgePigments=['#54745b','#5e795e','#6a825f'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true}));
  const hedgeTransforms=[[],[],[]], snowTufts=[], stoneCourses=[];
  const sprig=new T.Object3D();
  for(const road of roadNetwork){
   if(road.name==='civic-lane')continue;
   const alongZ=road.d>road.w,length=alongZ?road.d:road.w,width=alongZ?road.w:road.d;
   for(const side of [-1,1])for(let t=-length/2+5;t<length/2-5;t+=12){
    const p={name:'verge-'+road.name+'-'+side+'-'+t,x:road.x+(alongZ?side*(width/2+.48):t),z:road.z+(alongZ?t:side*(width/2+.48)),w:alongZ?.6:3.6,d:alongZ?3.6:.6};
    if(reserved.some(r=>rectOverlap(p,r,.16))||vergePlanters.some(r=>rectOverlap(p,r,1)))continue;
    vergePlanters.push(p);
    // Recess the setting bed between three hand-sized coping courses.
    // A narrow, irregular hedge sits below the bollard sightline.
    sprig.rotation.set(0,0,0);sprig.position.set(p.x,.135,p.z);sprig.scale.set(p.w-.035,.17,p.d-.035);
    sprig.updateMatrix();stoneCourses.push(sprig.matrix.clone());
    for(let course=-1;course<=1;course++){
     const offset=course*1.2;
     sprig.position.set(p.x+(alongZ?0:offset),.275,p.z+(alongZ?offset:0));
     sprig.scale.set(alongZ?p.w:1.19,.13,alongZ?1.19:p.d);
     sprig.updateMatrix();stoneCourses.push(sprig.matrix.clone());
    }
    n.box(p.w-.13,.04,p.d-.13,p.x,.354,p.z,'#514f3f',{outline:false});
    for(let j=0;j<7;j++){
     const along=(j-3)*.445, across=.018*Math.sin(j*2.37), alongRadius=.395+.023*Math.cos(j*3),
      height=.119+.024*Math.sin(j*2.1),x=p.x+(alongZ?across:along),z=p.z+(alongZ?along:across);
     sprig.rotation.y=(alongZ?1:0)*.09*Math.sin(j*1.73);sprig.position.set(x,.447,z);sprig.scale.set(alongZ?.213:alongRadius,height,alongZ?alongRadius:.213);
     sprig.updateMatrix();hedgeTransforms[(j+vergePlanters.length)%3].push(sprig.matrix.clone());
     sprig.position.y=.496;sprig.scale.multiplyScalar(.95);sprig.updateMatrix();snowTufts.push(sprig.matrix.clone());
    }
    scene.userData.clearanceVolumes.push({name:p.name,owner:'verge',min:[p.x-p.w/2,0,p.z-p.d/2],max:[p.x+p.w/2,.65,p.z+p.d/2]});
   }
  }
  // Hundreds of plant and snow clumps share the same small crown geometry.
  // Instance each pigment once rather than duplicating vertices in the city mesh.
  function instanceDetails(matrices,geometry,material,parent){
   if(!matrices.length)return;
   const batch=new T.InstancedMesh(geometry,material,matrices.length);
   batch.castShadow=batch.receiveShadow=true;
   matrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));
   batch.computeBoundingSphere();parent.add(batch);
  }
  hedgeTransforms.forEach((matrices,k)=>instanceDetails(matrices,hedgeCrown,hedgePigments[k],neighborhood));
  instanceDetails(snowTufts,hedgeCrown,sn.mat('#dce7e6'),snowCaps);
  instanceDetails(stoneCourses,new T.BoxGeometry(1,1,1),curbBlock,neighborhood);
  scene.userData.roadsideDesign={retiredRoadsideStrips,roadEdgeLines,vergePlanters};
  // Keep the western landmarks solid from every orbit distance and angle.
  // Their silhouettes are city content, not removable foreground panels. Other
  // districts retain the existing lab cutaway; normal depth occlusion still applies.
  const fadedOwners=new Set(),focus=new T.Vector3(-1,2.2,-1.5),focusNdc=new T.Vector3(),focusSamples=[focus,new T.Vector3(-5,1,-5),new T.Vector3(3,1,-5),new T.Vector3(-5,3,1.6),new T.Vector3(3,3,1.6)];
  const segmentHits=(from,to,v,pad=0)=>{let near=0,far=1;for(let k=0;k<3;k++){const axis=k===0?'x':k===1?'y':'z',o=from[axis],d=to[axis]-o;if(Math.abs(d)<1e-7){if(o<v.min[k]-pad||o>v.max[k]+pad)return false;}else{let a=(v.min[k]-pad-o)/d,b=(v.max[k]+pad-o)/d;if(a>b){const t=a;a=b;b=t;}near=Math.max(near,a);far=Math.min(far,b);}}return near<=far&&far>0&&near<.98;};
  const occludingVolumes=scene.userData.clearanceVolumes.filter(v=>cityGroups.some(g=>g.owner===v.owner));
  scene.userData.isCityOccluded=(from,to)=>occludingVolumes.some(v=>!fadedOwners.has(v.owner)&&segmentHits(from,to,v));
  const updateCityCutaway=camera=>{if(!camera||camera.userData?.guidedWalk)return;let coreInView=true;if(camera.isCamera){focusNdc.copy(focus).project(camera);coreInView=Math.abs(focusNdc.x)<.85&&Math.abs(focusNdc.y)<.9&&focusNdc.z>-1&&focusNdc.z<1;}for(const district of cityGroups){const hit=!(district.owner==='gulou'||district.owner==='fuzimiao')&&coreInView&&district.volumes.some(v=>focusSamples.some(point=>segmentHits(camera.position,point,v,fadedOwners.has(district.owner)?1.4:.55)));const target=hit?0:1;district.opacity=target; // direct response to camera, no autonomous motion
   if(hit)fadedOwners.add(district.owner);else fadedOwners.delete(district.owner);district.group.visible=target>0;district.snow.visible=target>0;for(const entry of landmarkLights)if(entry.owner===district.owner)entry.light.intensity=hit?0:entry.power*(current==='clear'?0:current==='winter'?.83:1);for(const o of district.renderables)o.castShadow=hit?false:o.userData.originalCastShadow;
   for(const m of district.materials){m.opacity=m.userData.baseOpacity*target;const transparent=m.userData.baseTransparent||hit;if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}m.depthWrite=hit?false:m.userData.baseDepthWrite;}
  }};
  scene.userData.updateCityCutaway=updateCityCutaway;
  // Shared roof map covers the complete modeled city, including transformed landmarks.
  const weatherRoofs=[
   ...scene.userData.clearanceVolumes.filter(v=>v.owner==='campus'||v.owner==='jiming'||v.owner==='gulou'||v.owner==='wall'||v.owner==='screen'||v.owner.startsWith('skyline-')||v.owner.startsWith('urban-block-')||v.owner.startsWith('housing-')),
   ...buildings.map(b=>({min:[b.x-b.w/2-.2,0,b.z-b.d/2-.2],max:[b.x+b.w/2+.2,b.h+.4,b.z+b.d/2+.2]})),
   bounds('temple-roof','weather',waterside,[-5.95,0,-4.05],[5.95,7.3,3.9]),
   bounds('zifeng-podium','weather',zifeng,[-3.6,0,-3.45],[3.6,2.4,3.45]),
   bounds('zifeng-core','weather',zifeng,[-2.6,0,-2.65],[2.6,27.4,2.65])
  ];
  const roofAt=(x,z)=>{let y=.062;for(const p of urbanPaving)if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)y=Math.max(y,p.top+.07);if(x>-38.2&&x<-29.8&&z>-10&&z<40)y=.22;
   if((z>1.4&&z<3.7&&x>-5.9&&x<5.8)||(x>3.7&&x<5.8&&z>-6.4&&z<3.7))y=.34;
   if(pavilion&&x>=pavilion.minX&&x<=pavilion.maxX&&z>=pavilion.back&&z<=pavilion.front)y=pavilion.height(x)+.15;
   else if(!pavilion&&x>-6.25&&x<4.25&&z>-6.05&&z<2.35)y=5.1;
   for(const b of weatherRoofs)if(x>b.min[0]&&x<b.max[0]&&z>b.min[2]&&z<b.max[2])y=Math.max(y,b.max[1]+.06);
   return y;};window.itongWorldRoofAt=roofAt;scene.userData.weatherRoofAt=roofAt;scene.userData.weatherCoverage={minX:-103,maxX:97,minZ:-120,maxZ:80,rainCount:7200,snowCount:3600};
  // Physical surfaces share one restrained palette; printed signs and existing custom
  // glazing retain their own materials. No texture downloads or extra render passes.
  const physicalPalette=new Map();
  const roofColors=new Set(['3d5058','42565c','3f535b','3e525b','3e535d','3f5259','40545b','455957','435b5c','354d57','3f5059','41535b']);
  const glassColors=new Set(['2e484d','304752','354b51','344954','355261','365261','304b59','365160','4a7380','7b9b9c','b6b69b','9b9d86']);
  const metalColors=new Set(['a4b6b4','6c919c','b6c6bf','d0d8c9','91aaa9','7e999d','8da7a6','a8bab2','88a4a6']);
  neighborhood.traverse(o=>{const m=o.material;if(!o.isMesh||!m?.isMeshToonMaterial)return;
   if(!physicalPalette.has(m)){
    const hex=m.color.getHexString(),isRoof=roofColors.has(hex),isGlass=glassColors.has(hex),isMetal=metalColors.has(hex);
    const material=new T.MeshStandardMaterial({color:m.color,roughness:isGlass?.28:isMetal?.43:isRoof?.78:.9,metalness:isGlass?.08:isMetal?.35:isRoof?.055:0,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,map:m.map,transparent:m.transparent,opacity:m.opacity,side:m.side,depthWrite:m.depthWrite});
    Object.assign(material.userData,m.userData);
    material.userData.surfaceKind=isGlass?'glazing':isMetal?'metal':isRoof?'tile':'masonry';
    physicalPalette.set(m,material);
   }o.material=physicalPalette.get(m);
  });
  // Three modest freestanding street lamps, placed beside rather than on civic
  // facades. All poles stand on paved forecourts, off the entrance axes and signs.
  const landmarkLights=[];
  for(const [owner,x,z,power] of [['jiming',25.8,-13.35,10],['gulou',-27,4.8,2.4],['fuzimiao',-54.7,6.5,10]]){
   const y=4.6,arm=.55,light=new T.PointLight(owner==='gulou'?'#ffc081':'#ffe1b3',power,18,2);light.name=owner+'-street-light';light.position.set(x+arm,y-.15,z);light.castShadow=false;scene.add(light);landmarkLights.push({owner,light,power,x,z});
   n.cyl(.16,.20,.16,x,.34,z,'#53656a',{radialSegments:8});n.cyl(.055,.085,4.16,x,2.5,z,'#4c6269',{radialSegments:8});
   n.box(.72,.075,.08,x+.30,4.56,z,'#4c6269',{outline:false});n.box(.44,.10,.30,x+arm,4.53,z,'#4c6269',{outline:false});
   n.box(.34,.035,.23,x+arm,4.46,z,'#d6cbb0',{emissive:'#ffe1b3',emissiveIntensity:.65,outline:false});
  }
  // Reuse both existing North Building garden lanterns, with no extra campus pole.
  for(const x of [-15.4,-6.6]){const light=new T.PointLight('#ffe1b3',6,13,2);light.position.set(x,4.1,-26.2);light.name='campus-existing-garden-lamp';scene.add(light);landmarkLights.push({owner:'campus',light,power:6,x,z:-26.2,existing:true});}
  scene.userData.cityLighting={landmarkLights,pointLightBudget:9,extraShadowMaps:0,physicalPalette};
  // The original merge helper bakes WORLD transforms. Reset each merged
  // district to identity to avoid double transforms and retain cutaway control.
  const mergeDistricts=parent=>{const direct=new T.Group();parent.add(direct);for(const child of [...parent.children]){if(child===direct)continue;if(child.isGroup){merge(child);child.position.set(0,0,0);child.rotation.set(0,0,0);child.scale.set(1,1,1);}else direct.attach(child);}merge(direct);for(const mesh of [...direct.children])parent.attach(mesh);parent.remove(direct);};
  mergeDistricts(neighborhood);mergeDistricts(snowCaps);
  for(const district of cityGroups){district.opacity=1;district.volumes=occludingVolumes.filter(v=>v.owner===district.owner);district.materials=[];district.renderables=[];for(const group of [district.group,district.snow])group.traverse(o=>{if(o.material){o.userData.originalCastShadow=o.castShadow;district.renderables.push(o);o.material=o.material.clone();o.material.userData={...o.material.userData,baseOpacity:o.material.opacity,baseTransparent:o.material.transparent,baseDepthWrite:o.material.depthWrite};district.materials.push(o.material);}});}
  // Three's material clone preserves textures but discards compilation hooks.
  // Reattach the painted-light blend after districts receive their cutaway copies.
  for(const district of cityGroups)for(const material of district.materials){
   if(material.userData.housingMasonry)applyHousingSkin(material);
   if(material.userData.housingWindows)applyHousingWindows(material);
   if(!material.userData.paintedElevation)continue;
   material.onBeforeCompile=elevationPaint.onBeforeCompile;
   material.customProgramCacheKey=elevationPaint.customProgramCacheKey;
  }
merge(spring);merge(winter);merge(roofSnow);roofSnow.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;}});
  const autumn=spring.clone(true);autumn.name='autumn-crowns';autumn.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.color.set(o.material.color.getHexString()==='a2b69a'?'#ad784d':'#c49c61');}});scene.add(autumn);
  const summerCrowns=spring.clone(true);summerCrowns.name='summer-crowns';summerCrowns.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.color.set(o.material.color.getHexString()==='a2b69a'?'#718e78':'#879f7e');}});scene.add(summerCrowns);
  // City-wide snowfall: 650 local flakes and 2,950 broad-city flakes in one draw.
  // A CSS-pixel size floor keeps distant snow visible on Retina screens, without
  // inflating nearby flakes or tying motion to camera distance. Shared clock stays frozen under reduced motion.
  const count=3600,pos=new Float32Array(count*3),phase=new Float32Array(count),floorY=new Float32Array(count),ceiling=new Float32Array(count);
  let seed=84;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let j=0;j<count;j++){const near=j<650,x=near?random()*31-18:random()*200-103,z=near?random()*27-16:random()*200-120,y=roofAt(x,z);pos[j*3]=x;pos[j*3+1]=random();pos[j*3+2]=z;phase[j]=random();floorY[j]=y;ceiling[j]=Math.max(near?14:60,y+8);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('phase',new T.BufferAttribute(phase,1));geo.setAttribute('floorY',new T.BufferAttribute(floorY,1));geo.setAttribute('ceiling',new T.BufferAttribute(ceiling,1));
  const snowMaterial=new T.ShaderMaterial({uniforms:{time:{value:0},weatherFade:{value:1},pixelRatio:{value:Math.min(window.devicePixelRatio||1,1.7)}},transparent:true,depthWrite:false,vertexShader:'attribute float phase;attribute float floorY;attribute float ceiling;uniform float time;uniform float pixelRatio;varying float fade;void main(){vec3 p=position;float span=ceiling-floorY;p.y=ceiling-mod(position.y*span+time*(.5+phase*.55),span);p.x+=sin(time*.15+phase*6.)*.12;fade=smoothstep(floorY,floorY+.7,p.y)*(1.-smoothstep(ceiling-3.,ceiling,p.y));vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((2.+phase*2.)*42./max(1.,-mv.z),1.25+phase*.75,4.2)*pixelRatio;}',fragmentShader:'uniform float weatherFade;varying float fade;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.18,.5,d))*fade*.85;if(a<.02)discard;gl_FragColor=vec4(.87,.94,1.,a*weatherFade);}'});
  const snow=new T.Points(geo,snowMaterial);snow.name='seasonal-snowflakes';snow.frustumCulled=false;scene.add(snow);
  // A single low-frequency storm dome follows the shared reduced-motion clock.
  const cloudMaterial=new T.ShaderMaterial({uniforms:{time:{value:0},strength:{value:1}},side:T.BackSide,transparent:true,depthWrite:false,
   vertexShader:'varying vec3 sky;void main(){sky=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float time;uniform float strength;varying vec3 sky;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}void main(){vec2 p=sky.xz/max(.25,sky.y+.3)*2.8+vec2(time*.007,time*.003);float n=noise(p)*.58+noise(p*2.1)*.28+noise(p*4.2)*.14;float a=smoothstep(.16,.53,n)*smoothstep(-.02,.16,sky.y)*.84;vec3 c=mix(vec3(.025,.044,.065),vec3(.12,.16,.19),n);gl_FragColor=vec4(c,a*strength);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const clouds=new T.Mesh(new T.SphereGeometry(170,40,20),cloudMaterial);clouds.name='summer-storm-clouds';clouds.position.set(-3,0,-10);clouds.renderOrder=-10;scene.add(clouds);
  // Daylight dome: one opaque sky draw, with the sun aligned to the existing key light.
  const sunPosition=new T.Vector3(-95,15,-110);
  const sunDirection=sunPosition.clone().normalize();
  const clearSkyMaterial=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
   uniforms:{cloudPigment:{value:paintedSky||null},cloudReady:{get value(){return paintedSky?.image?.width ? 1 : 0;}},sunDirection:{value:sunDirection.clone()},daylight:{value:1},nightColor:{value:new T.Color("#131f30")}},
   vertexShader:'varying vec3 sky;void main(){sky=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 sky;uniform vec3 sunDirection;uniform float daylight;uniform vec3 nightColor;uniform sampler2D cloudPigment;uniform float cloudReady;
   float clearHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float clearNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(clearHash(i),clearHash(i+vec2(1.,0.)),f.x),mix(clearHash(i+vec2(0.,1.)),clearHash(i+vec2(1.)),f.x),f.y);}
   void main(){
    vec3 direction=normalize(sky);float height=max(0.,direction.y);
    vec3 color=mix(vec3(.27,.56,.82),vec3(.025,.22,.58),pow(height,.65));
    vec2 cloudUV=direction.xz/max(.17,direction.y+.22)*3.3;
    float billow=clearNoise(cloudUV)*.65+clearNoise(cloudUV*2.05)*.25+clearNoise(cloudUV*4.1)*.10;
    vec2 paintedUV=vec2(fract(.76+atan(direction.z,direction.x)/6.2831853),clamp(.10+1.56*asin(height),.012,.985));
    float brushValue=dot(texture2D(cloudPigment,paintedUV).rgb,vec3(.2126,.7152,.0722));
    float cloudEdge=billow+.08*cloudReady*(smoothstep(.055,.33,brushValue)-.46);
    float cloud=smoothstep(.62,.74,cloudEdge)*smoothstep(-.035,.06,direction.y)*(1.-smoothstep(.65,.9,direction.y));
    float cirrus=smoothstep(.19,.45,brushValue)*cloudReady*smoothstep(.05,.24,height)*(1.-smoothstep(.59,.94,height));
    color=mix(color,vec3(.70,.81,.90),cirrus*.30);
    vec3 cloudColor=mix(vec3(.63,.74,.79),vec3(1.22,1.22,1.15),smoothstep(.61,.78,billow));
    color=mix(color,cloudColor,cloud);
    float angle=dot(direction,sunDirection);
    // Solar disk and atmospheric scattering live in the same celestial dome.
    // A soft angular edge avoids a flat sphere pasted in front of the clouds.
    float disc=smoothstep(cos(.010),cos(.006),angle);
    float halo=pow(max(0.,angle),2400.);
    float haze=pow(max(0.,angle),150.);
    color+=vec3(1.,.78,.45)*(halo*.55+haze*.11)*daylight;
    color=mix(color,vec3(5.,4.6,3.8),disc*(1.-cloud*.65)*daylight);
    float dusk=1.-daylight;
    color=mix(color,vec3(.16,.10,.095),dusk*(1.-dusk)*1.1*(1.-height));
    color=mix(color,nightColor,smoothstep(0.,1.,dusk));
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  const clearSky=new T.Mesh(new T.SphereGeometry(170,40,20),clearSkyMaterial);
  clearSky.name='clear-day-sun-sky';clearSky.renderOrder=-11;clearSky.frustumCulled=false;scene.add(clearSky);
  // Celestial sun: camera translation cancels finite-distance parallax.
  // Its world-space bearing is identical to the directional light, at every orbit.
  const sunDisc=new T.Object3D(); // Directional marker; the dome renders the sun and halo together.
  sunDisc.name='clear-day-sun-disc';sunDisc.position.copy(sunPosition);scene.add(sunDisc);

  const starPositions=[],starSizes=[],starPhases=[];for(let j=0;j<180;j++){const a=random()*Math.PI*2,y=.32+Math.pow(random(),.74)*.68,r=Math.sqrt(1-y*y);starPositions.push(Math.cos(a)*r*140-3,y*140,Math.sin(a)*r*140-10);starSizes.push(j%17===0?1.8:.8+random()*.65);starPhases.push(random()*6.28);}
  const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(starPositions,3));starGeo.setAttribute('size',new T.Float32BufferAttribute(starSizes,1));starGeo.setAttribute('phase',new T.Float32BufferAttribute(starPhases,1));
  const starMaterial=new T.ShaderMaterial({uniforms:{time:{value:0},weatherFade:{value:1},pixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},transparent:true,depthWrite:false,vertexShader:'attribute float size;attribute float phase;uniform float time;uniform float pixelRatio;varying float glow;void main(){glow=.88+.12*sin(time*.17+phase);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*pixelRatio;}',fragmentShader:'uniform float weatherFade;varying float glow;void main(){float a=(1.-smoothstep(.05,.5,length(gl_PointCoord-.5)))*glow;if(a<.02)discard;gl_FragColor=vec4(.83,.89,.98,a*.28*weatherFade);}'});
  const stars=new T.Points(starGeo,starMaterial);stars.name='winter-starfield';stars.frustumCulled=false;scene.add(stars);
  // A restrained masonry finish in world units survives geometry merging and
  // district cutaways. No images, new meshes, render passes or shadow maps.
  const masonryColors=new Set(['a9534d','b35c55','af5951','91938a','62777c']);
  const masonryMaterials=new Set();
  neighborhood.traverse(o=>{const m=o.material;if(!(m?.isMeshToonMaterial||m?.isMeshStandardMaterial)||!m.color||!masonryColors.has(m.color.getHexString())||masonryMaterials.has(m))return;
   masonryMaterials.add(m);
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vMasonryWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMasonryWorld=(modelMatrix*vec4(position,1.0)).xyz;');
    shader.fragmentShader='varying vec3 vMasonryWorld;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 masonryUV=vec2(vMasonryWorld.x+vMasonryWorld.z,vMasonryWorld.y)/vec2(.70,.32);
     masonryUV.x+=mod(floor(masonryUV.y),2.0)*.5;
     vec2 edge=min(fract(masonryUV),1.0-fract(masonryUV));
     vec2 aa=max(fwidth(masonryUV),vec2(.002));
     vec2 joint=1.0-smoothstep(vec2(.018),vec2(.018)+aa,edge);
     float fade=1.0-smoothstep(.16,.55,max(aa.x,aa.y));
     float grain=sin(vMasonryWorld.x*7.0+vMasonryWorld.z*6.0)*sin(vMasonryWorld.y*10.0);
     diffuseColor.rgb*=1.0-fade*(.065*max(joint.x,joint.y)+.012*(grain+1.0));
    `);
   };
   m.customProgramCacheKey=()=> 'itong-masonry-v1';m.needsUpdate=true;
  });
  // Finite, world-scale ceramic courses break up smooth landmark roofs. The
  // derivative fade suppresses subpixel lines in distant and overhead views.
  const finishMaterials=new Set(),finishCounts={tile:0,glazing:0,metal:0};
  neighborhood.traverse(o=>{
   const m=o.material,kind=m?.userData.surfaceKind;
   if(!m?.isMeshStandardMaterial||!['tile','glazing','metal'].includes(kind)||finishMaterials.has(m))return;
   finishMaterials.add(m);finishCounts[kind]++;
   if(kind==='metal')return;
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vFinishWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinishWorld=(modelMatrix*vec4(position,1.0)).xyz;');
    shader.fragmentShader='varying vec3 vFinishWorld;\n'+shader.fragmentShader;
    if(kind==='tile')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float course=vFinishWorld.y/.19;
     float courseAA=max(fwidth(course),.002);
     float courseEdge=min(fract(course),1.0-fract(course));
     float courseJoint=1.0-smoothstep(.045,.045+courseAA,courseEdge);
     float courseFade=1.0-smoothstep(.2,.65,courseAA);
     float tileVariation=sin(vFinishWorld.x*3.4+vFinishWorld.z*2.7)*.018;
     diffuseColor.rgb*=1.0-courseFade*(.10*courseJoint+tileVariation);
    `);
    // A restrained sky-facing sheen, not a second scene reflection. Existing
    // window emissive values remain untouched so SLAB stays the visual focus.
    if(kind==='glazing')shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float skySheen=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
     outgoingLight+=vec3(.025,.042,.052)*(.2+.8*skySheen);
     #include <opaque_fragment>
    `);
   };
   m.customProgramCacheKey=()=> 'itong-finish-v1-'+kind;m.needsUpdate=true;
  });
  scene.userData.surfaceFinishes={counts:finishCounts,materials:finishMaterials,extraRenderPasses:0,extraLights:0};
  scene.userData.materialPolish={masonryMaterials:masonryMaterials.size,roadSnow:'#91a8b8',freshSnow:'#dce6e9',extraRenderPasses:0};
  // Six quiet neighborhood cars. This closed block is the connected part of the
  // street graph around SLAB / Jiming, not the civic cul-de-sac or river walks.
  const trafficGroup=new T.Group();trafficGroup.name='neighborhood-traffic';scene.add(trafficGroup);
  const makeLane=(offset,reverse)=>{
   const x0=8.5+offset,x1=31-offset,z0=-10.7+offset,z1=24-offset,r=3.25-offset;
   const pieces=[],line=(x,z,dx,dz,length)=>pieces.push({x,z,dx,dz,length}),arc=(x,z,a)=>pieces.push({x,z,a,r,length:Math.PI*r/2});
   line(x0+r,z0,1,0,x1-x0-2*r);arc(x1-r,z0+r,-Math.PI/2);
   line(x1,z0+r,0,1,z1-z0-2*r);arc(x1-r,z1-r,0);
   line(x1-r,z1,-1,0,x1-x0-2*r);arc(x0+r,z1-r,Math.PI/2);
   line(x0,z1-r,0,-1,z1-z0-2*r);arc(x0+r,z0+r,Math.PI);
   const length=pieces.reduce((n,p)=>n+p.length,0);
   const pose=distance=>{let d=((reverse?-distance:distance)%length+length)%length;for(const p of pieces){if(d<=p.length){if(p.r){const a=p.a+d/p.r,dx=-Math.sin(a),dz=Math.cos(a);return{x:p.x+Math.cos(a)*p.r,z:p.z+Math.sin(a)*p.r,yaw:Math.atan2(reverse?-dx:dx,reverse?-dz:dz),turn:true};}return{x:p.x+p.dx*d,z:p.z+p.dz*d,yaw:Math.atan2(reverse?-p.dx:p.dx,reverse?-p.dz:p.dz),turn:false};}d-=p.length;}return pose(0);};
   // Stop at the approach to actual crosswalks, not on the pedestrian strip.
   const occupied=d=>{const p=pose(d);return routeCrossings.some(c=>Math.abs(p.x-c.x)<c.w/2+1.86&&Math.abs(p.z-c.z)<c.d/2+1.86);};
   const stops=[];for(let d=0;d<length;d+=.05)if(occupied(d)&&!occupied(d-.05))stops.push(d-.10);
   return{length,pose,stops,reverse,turnRadius:r};
  };
  const trafficLanes = [makeLane(1.02, false), makeLane(-1.02, true)];
  const trafficCars = [];
  const parkedCar = { x: -4.15, z: 6.80, yaw: Math.PI };
  const carScale = 1.38;
  const trafficPalette=['#a8b8ac','#c06d55','#548888','#c8b174','#8a9bac','#a87175','#ddc6a3'];

  // One shared commuter chassis. Keep the lift nacelles physically separate
  // from the shell so their dark hot ends and the gap underneath read at street level.
  const hull=[],glass=[],machinery=[],inlay=[],frontLight=[],aftLight=[];
  function triangle(part,a,b,c,color){part.push([a,b,c,color]);}
  function patch(part,a,b,c,d,color){
    triangle(part,a,b,c,color);
    triangle(part,a,c,d,color);
  }
  function joinRings(part,a,b,shade,closed=true){
    const edges=closed?a.length:a.length-1;
    for(let i=0;i<edges;i++){
      const k=(i+1)%a.length;
      patch(part,a[i],b[i],b[k],a[k],typeof shade==='function'?shade(i):shade);
    }
  }
  // Each section has a different shoulder width, deck height and rocker tuck;
  // the short, wide Kamm tail and low tapered nose stay distinct in silhouette.
  const bodySections=[
    [-1.20,.32,.425,.178],[-1.14,.422,.464,.149],[-.94,.477,.505,.135],
    [-.68,.483,.517,.132],[-.31,.459,.504,.128],[.05,.451,.482,.121],
    [.38,.45,.447,.12],[.69,.43,.405,.128],[.91,.429,.366,.14],
    [1.08,.407,.329,.153],[1.193,.335,.302,.178],[1.225,.225,.289,.193]
  ];
  function bodyLoop([z,w,deck,keel]){
    return [[-.57*w,keel,z],[-.86*w,keel+.052,z],[-w,deck-.097,z],
      [-w*.994,deck-.05,z],[-w*.86,deck-.014,z],[-w*.47,deck+.011,z],
      [0,deck+.024,z],[w*.47,deck+.011,z],[w*.86,deck-.014,z],[w*.994,deck-.05,z],
      [w,deck-.097,z],[.86*w,keel+.052,z],[.57*w,keel,z]];
  }
  const bodyLoops=bodySections.map(bodyLoop);
  const skin=['#88989a','#a2aca9','#e2e4df','#f0f2ee','#ffffff','#fafcf8',
    '#f8faf6','#ffffff','#f0f2ee','#d9dfdb','#9da6a4','#849596','#596769'];
  for(let i=0;i<bodyLoops.length-1;i++)joinRings(hull,bodyLoops[i],bodyLoops[i+1],j=>skin[j]);
  for(const [ring,reverse] of [[bodyLoops[0],false],[bodyLoops.at(-1),true]]){
    const center=[0,(ring[0][1]+ring[6][1])/2,ring[0][2]];
    for(let j=0;j<ring.length;j++){
      const next=ring[(j+1)%ring.length];
      triangle(hull,center,reverse?next:ring[j],reverse?ring[j]:next,'#b7c1bd');
    }
  }

  // The continuous bubble is a set of compound curves, with a thin structural
  // arch behind the front seats and a narrow painted keel over the rear screen.
  const canopy=[
    [-.983,.205,.479,.046],[-.877,.33,.475,.122],[-.730,.396,.464,.243],
    [-.56,.412,.454,.327],[-.38,.417,.451,.371],[-.17,.416,.444,.385],
    [.02,.415,.431,.363],[.21,.405,.418,.307],[.40,.382,.411,.217],
    [.58,.343,.389,.133],[.692,.282,.382,.054],[.75,.20,.374,.019]
  ];
  function paneAt([z,w,base,top],a,lift=0){
    return [Math.sin(a)*(w+lift),base+(top+lift)*Math.pow(Math.max(0,Math.cos(a)),.84),z];
  }
  const arcs=20;
  const roofShoulder=[1.38,1.34,1.18,.94,.88,.85,.85,.85,.85,.85,.85,.85];
  // Make glass and paint adjacent panels of the same surface: a second skin
  // would intersect the fastback where its curvature changes at the tail.
  const paneBands=canopy.map((station,i)=>{
    const shoulder=roofShoulder[i],sky=.43;
    const cuts=[-Math.PI/2,-shoulder,-sky,0,sky,shoulder,Math.PI/2];
    return cuts.slice(0,-1).map((start,band)=>Array.from({length:6},(_,j)=>
      paneAt(station,start+(cuts[band+1]-start)*j/5)));
  });
  for(let i=0;i<canopy.length-1;i++){
    for(let band=0;band<6;band++){
      const flank=band===0||band===5;
      const skylight=(band===2||band===3)&&i>=2&&i<=3;
      const painted=i<5&&!flank&&!skylight;
      joinRings(painted?hull:glass,paneBands[i][band],paneBands[i+1][band],
        painted?'#ebece5':flank?'#526e73':'#728b8b',false);
    }
  }
  for(let i=0;i<canopy.length-1;i++){
    const a=canopy[i], b=canopy[i+1];
    for(const sign of [-1,1])patch(inlay,paneAt(a,sign*1.57,.003),paneAt(b,sign*1.57,.003),
      paneAt(b,sign*1.46,.006),paneAt(a,sign*1.46,.006),'#a8aaa1');
  }
  const arch=canopy[4];
  for(let j=0;j<arcs;j++){
    const a=-Math.PI/2+j*Math.PI/arcs,b=a+Math.PI/arcs;
    const behind=[arch[0]-.030,...arch.slice(1)];
    patch(inlay,paneAt(behind,a,.006),paneAt(arch,a,.006),paneAt(arch,b,.006),paneAt(behind,b,.006),'#52676a');
  }
  // Paint wraps over the rear quarter of the roof, leaving a small skylight
  // above the passengers. The swept A pillars land ahead of the door handles.
  function canopyPoint(z,a,lift){
    let i=0;
    while(i<canopy.length-2&&canopy[i+1][0]<z)i++;
    const start=canopy[i],end=canopy[i+1],u=(z-start[0])/(end[0]-start[0]);
    return paneAt(start.map((v,n)=>v+(end[n]-v)*u),a,lift);
  }
  for(let j=0;j<16;j++){
    const a=-1.34+2.68*j/16,b=a+2.68/16;
    const lineA=-.14+.27*Math.sin(a)**2,lineB=-.14+.27*Math.sin(b)**2;
    patch(inlay,canopyPoint(lineA,a,.011),canopyPoint(lineA+.046,a,.011),
      canopyPoint(lineB+.046,b,.011),canopyPoint(lineB,b,.011),'#45565b');
  }
  for(const sign of [-1,1]){
    for(let i=4;i<canopy.length-1;i++){
      const a=canopy[i][0],b=canopy[i+1][0];
      // Bright thin roof gutters catch the long reflection from the eaves.
      patch(inlay,canopyPoint(a,sign*.90,.009),canopyPoint(b,sign*.90,.009),
        canopyPoint(b,sign*.96,.009),canopyPoint(a,sign*.96,.009),'#a1aeac');
    }
    // Layered three-dimensional intake cheek; its high ridge turns light
    // independently of the main door skin instead of a line drawn on the shell.
    const shoulder=[[-.98,.472,.370],[-.79,.482,.389],[-.54,.486,.385],[-.31,.465,.349],
      [-.04,.459,.323],[.28,.463,.311],[.52,.449,.304],[.69,.432,.309]];
    for(let i=0;i<shoulder.length-1;i++){
      const [a,w,y]=shoulder[i],[b,q,v]=shoulder[i+1],edge=(i===0||i===6) ? .012 : .038;
      patch(inlay,[sign*(w+.005),y+.012,a],[sign*(q+.007),v+.012,b],
        [sign*(q+edge),v-.013,b],[sign*(w+edge),y-.013,a],'#b6b6a7');
      patch(machinery,[sign*(w+edge),y-.013,a],[sign*(q+edge),v-.013,b],
        [sign*q,v-.057,b],[sign*w,y-.054,a],'#273b41');
    }
    // Four discrete heat-interchange slots between the aft nacelle and door.
    for(let j=0;j<4;j++){
      const z=-.89+j*.055;
      patch(machinery,[sign*.476,.463,z],[sign*.482,.468,z+.021],
        [sign*.491,.406,z+.057],[sign*.486,.401,z+.038],'#3a4848');
    }
    // Dark dash, headrests and the two seat backs remain visible through
    // the smoked front screen at close range.
    const seatX=sign*.183;
    const seatBack=[[seatX-.105,.493,-.085],[seatX-.087,.708,-.21],
      [seatX+.088,.708,-.21],[seatX+.105,.493,-.085]];
    patch(machinery,...seatBack,'#263639');
    patch(inlay,[seatX-.072,.70,-.202],[seatX-.061,.766,-.220],[seatX+.061,.766,-.220],
      [seatX+.072,.70,-.202],'#44504c');
  }
  patch(machinery,[-.29,.492,.30],[-.315,.463,.50],[.315,.463,.50],[.29,.492,.30],'#27383b');
  // Lower shoulder blades and recessed door handles. Vary the paint/metal along
  // the sill instead of trying to draw a door with a screen-space outline.
  for(const side of [-1,1]){
    const sill=[[-.96,.414,.224],[-.68,.466,.249],[-.32,.449,.26],[.18,.438,.238],[.66,.412,.215],[.95,.407,.207]];
    for(let i=0;i<sill.length-1;i++){
      const [z0,x0,y0]=sill[i],[z1,x1,y1]=sill[i+1];
      patch(machinery,[side*x0,y0,z0],[side*x1,y1,z1],[side*(x1-.022),y1-.049,z1],
        [side*(x0-.022),y0-.049,z0],'#394e52');
    }
    patch(inlay,[side*.464,.410,-.28],[side*.473,.432,-.28],[side*.468,.426,-.08],
      [side*.463,.414,-.09],'#4c585b');
  }
  // Four independent, outward-canted ducted lift units. Looking from the side
  // reveals an oval shroud, copper diffuser blades, a recessed cyan stator and hub.
  const tilt=.57,statorSegments=24;
  for(const side of [-1,1])for(const z of [-.695,.676]){
    const podX=.405,podY=.177,rx=.146,rz=.315;
    const point=(a,scale,up)=>{
      const lateral=Math.cos(a)*rx*scale;
      return [side*(podX+lateral*Math.cos(tilt)-up*Math.sin(tilt)),podY+lateral*Math.sin(tilt)+up*Math.cos(tilt),z+Math.sin(a)*rz*scale];
    };
    const profiles=[[.10,.089],[.61,.091],[.91,.066],[1,.021],[1,-.018],[.92,-.052],
      [.82,-.064],[.73,-.052],[.65,-.020],[.32,-.010],[.15,-.031]];
    const layers=[[hull,'#f5f4e9'],[hull,'#ffffff'],[hull,'#e4e8df'],[inlay,'#9da5a0'],
      [machinery,'#4d6063'],[inlay,'#b59164'],[frontLight,'#88cdc4'],[machinery,'#2a4147'],
      [machinery,'#2a373b'],[inlay,'#879188']];
    for(let k=0;k<profiles.length-1;k++){
      const [from,up]=profiles[k],[to,low]=profiles[k+1];
      for(let v=0;v<statorSegments;v++){
        const a=v*2*Math.PI/statorSegments,b=(v+1)*2*Math.PI/statorSegments;
        const corners=[point(a,from,up),point(b,from,up),point(b,to,low),point(a,to,low)];
        if(side<0)corners.reverse();
        patch(layers[k][0],...corners,layers[k][1]);
      }
    }
    for(let v=0;v<12;v++){
      const a=v*2*Math.PI/12;
      patch(inlay,point(a,.22,-.034),point(a+.12,.24,-.035),point(a+.53,.64,-.031),point(a+.33,.65,-.031),'#b3ab92');
    }
    // The shadow gap between the pod and hull is bridged by a short black pylon.
    patch(machinery,[side*.26,.198,z-.085],[side*.41,.179,z-.080],[side*.41,.182,z+.080],[side*.26,.206,z+.074],'#26383b');
  }
  // Split front blade and a fine swept marker each side, with amber asymmetric
  // indicators at the corners. At the back a continuous stop light folds around the tail.
  for(const side of [-1,1]){
    const ribbon=(part,points,height,color)=>{
      for(let i=0;i<points.length-1;i++){
        const [x0,y0,z0]=points[i],[x1,y1,z1]=points[i+1];
        patch(part,[side*x0,y0,z0],[side*x1,y1,z1],[side*x1,y1+height,z1],[side*x0,y0+height,z0],color);
      }
    };
    ribbon(frontLight,[[.032,.240,1.228],[.224,.251,1.226],[.335,.265,1.197],[.404,.282,1.087],[.436,.298,.909]],.023,'#e7f5dc');
    ribbon(aftLight,[[0,.355,-1.210],[.326,.368,-1.206],[.426,.385,-1.155],[.481,.407,-1.019],[.488,.420,-.934]],.029,'#f67145');
    ribbon(inlay,[[.233,.394,.71],[.28,.365,.90],[.329,.335,1.02]],.012,'#7b9190');
    for(let v=0;v<4;v++)ribbon(machinery,[[.14,.31-v*.023,-1.210],[.315,.314-v*.023,-1.210]],.010,'#384747');
  }

  function vehicleMesh(faces,name,material){
    const p=[],c=[],color=new T.Color(),normal=new T.Vector3();
    const blendNormals=new Map();
    const normals=[],keys=[],edgeOne=new T.Vector3(),edgeTwo=new T.Vector3(),start=new T.Vector3();
    for(const [a,b,d,hex] of faces){
      color.set(hex);
      start.fromArray(a);edgeOne.fromArray(b).sub(start);edgeTwo.fromArray(d).sub(start);
      normal.crossVectors(edgeOne,edgeTwo).normalize();
      for(const vertex of [a,b,d]){
        p.push(...vertex);c.push(color.r,color.g,color.b);
        // Parts are separate even at seams, so the canopy can stay optically
        // smooth where it meets the hard painted sill or the metallic duct.
        const key=vertex.map(v=>Math.round(v*100000)).join(',');
        if(!blendNormals.has(key))blendNormals.set(key,new T.Vector3());
        blendNormals.get(key).add(normal);keys.push(key);
      }
    }
    for(const key of keys){const n=blendNormals.get(key).clone().normalize();normals.push(n.x,n.y,n.z);}
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
    const mesh=new T.InstancedMesh(geometry,material,trafficPalette.length);
    mesh.name='skimmer-'+name;mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;trafficGroup.add(mesh);
    return mesh;
  }
  const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.19,side:T.DoubleSide});
  const canopyGlass=new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.19,side:T.FrontSide,transparent:true,opacity:.95,depthWrite:false});
  canopyGlass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 glassRay=reflect(-normalize(vViewPosition),normal);
      vec3 outside=inverseTransformDirection(glassRay,viewMatrix);
      float highSky=smoothstep(.05,.78,outside.y);
      float horizonBand=1.-smoothstep(.0,.09,abs(outside.y-.20-.06*sin(outside.x*4.)));
      vec3 reflected=mix(vec3(.020,.034,.045),vec3(.11,.185,.235),highSky);
      reflected+=vec3(.12,.093,.063)*horizonBand;
      float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      outgoingLight=outgoingLight*.24+reflected*(.62+.38*edge);
      #include <opaque_fragment>`);
  };
  canopyGlass.customProgramCacheKey=()=> 'city-skimmer-glass';
  const graphite=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.24,side:T.DoubleSide});
  const alloy=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.31,side:T.DoubleSide});
  const phosphor=new T.MeshStandardMaterial({vertexColors:true,emissive:'#8ee3d2',emissiveIntensity:.62,side:T.DoubleSide});
  const brake=new T.MeshStandardMaterial({vertexColors:true,emissive:'#fe734b',emissiveIntensity:.69,side:T.DoubleSide});
  const coachwork=vehicleMesh(hull,'enamel',coat);
  trafficPalette.forEach((color,i)=>coachwork.setColorAt(i,new T.Color(color)));
  const batches=[coachwork,vehicleMesh(glass,'canopy',canopyGlass),vehicleMesh(machinery,'duct-and-keel',graphite),
    vehicleMesh(inlay,'alloy',alloy),vehicleMesh(frontLight,'lift-and-headlamp',phosphor),vehicleMesh(aftLight,'stop-lamp',brake)];

  // A ground-locked soft contact patch is needed even in light rendering mode
  // where shadow mapping is off. It stays on the road while the body floats.
  const shadowGeometry=new T.PlaneGeometry(.99,2.35);
  shadowGeometry.rotateX(-Math.PI/2);
  const shadowMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 footprint;void main(){footprint=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 footprint;void main(){vec2 d=abs(footprint);float mask=1.-smoothstep(.46,1.0,pow(pow(d.x,3.)+pow(d.y,3.),1./3.));gl_FragColor=vec4(.017,.027,.035,.39*mask);}'});
  const contacts=new T.InstancedMesh(shadowGeometry,shadowMaterial,trafficPalette.length);
  contacts.name='skimmer-contact';contacts.frustumCulled=false;contacts.renderOrder=2;
  contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);trafficGroup.add(contacts);
  for (let i=0;i<6;i++) {
    const lane=trafficLanes[i%2];
    const fraction=(Math.floor(i/2)/3+(i%2)*.13+.83)%1;
    trafficCars.push({lane:i%2,distance:lane.length*fraction,speed:0,laps:0});
  }
  const trafficDummy=new T.Object3D();
  function placeTraffic(){
    for (let i=0;i<trafficPalette.length;i++) {
      const car=trafficCars[i];
      const pose=car?trafficLanes[car.lane].pose(car.distance):parkedCar;
      if(car)car.pose=pose;
      trafficDummy.scale.setScalar(carScale);
      const surfaceY=.083+.16*snowBlend;
      trafficDummy.position.set(pose.x,surfaceY+(car ? .137 : .066),pose.z);
      trafficDummy.rotation.y=pose.yaw;
      trafficDummy.updateMatrix();
      for (const mesh of batches) mesh.setMatrixAt(i,trafficDummy.matrix);
      trafficDummy.position.y=surfaceY+.012;
      trafficDummy.updateMatrix();
      contacts.setMatrixAt(i,trafficDummy.matrix);
    }
    for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true;
    contacts.instanceMatrix.needsUpdate=true;
  }
  let trafficClock=0,lastTrafficTime=0;
  const reducedTraffic=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const updateTraffic=(time,cold)=>{let remaining=Math.min(.1,Math.max(0,time-lastTrafficTime));lastTrafficTime=time;if(reducedTraffic?.matches)remaining=0;
   while(remaining>1e-8){const dt=Math.min(remaining,.025);remaining-=dt;trafficClock+=dt;const crossingOpen=trafficClock%24>=5;
    const moves=trafficCars.map(car=>{const lane=trafficLanes[car.lane];let free=Infinity;for(const other of trafficCars)if(other!==car&&other.lane===car.lane)free=Math.min(free,(other.distance-car.distance+lane.length)%lane.length-4.4);
     if(!crossingOpen)for(const stop of lane.stops){const gap=(stop-car.distance+lane.length)%lane.length;free=Math.min(free,gap);}
     const cruise=(cold?.9:1.25)*(lane.pose(car.distance).turn?.6:1),target=Math.min(cruise,Math.sqrt(Math.max(0,2*1.6*(free-.08))));
     car.speed=Math.max(0,Math.min(target,car.speed+.7*dt));return Math.max(0,Math.min(car.speed*dt,free));});
    trafficCars.forEach((car,i)=>{const length=trafficLanes[car.lane].length;car.distance+=moves[i];if(car.distance>=length){car.distance-=length;car.laps++;}});
   }placeTraffic();
  };
  scene.userData.traffic={lanes:trafficLanes,cars:trafficCars,halfWidth:.552*carScale,halfLength:1.23*carScale,parkedCar,update:updateTraffic,group:trafficGroup};
  let handles=null,current='summer';try{const saved=localStorage.getItem('itong-season');if(saved==='winter'||saved==='clear')current=saved;else current='summer';if(saved==='spring'||saved==='autumn')localStorage.setItem('itong-season','summer');}catch{}
  // Keep the rain/snow palette intact. Sunny surfaces use their own dry albedo,
  // while neutral sky fill opens shaded facades without flattening sun shadows.
  const daylightMaterials=new Map(),nightEmitters=new Map(),originalStreetLights=new Map(),originalGlowMaterials=new Map();
  scene.traverse(o=>{if(o.name==="slab-street-lamp-light")originalStreetLights.set(o,o.intensity);if(o.name==="slab-street-lamp-bulb")nightEmitters.set(o.material,o.material.emissiveIntensity);if(o.name==="slab-night-glow")originalGlowMaterials.set(o.material,o.material.opacity);});
  neighborhood.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m?.emissive&&m.emissiveIntensity>0&&m.emissive.getHex()!==0&&!m.map)nightEmitters.set(m,m.emissiveIntensity);});
  // Sunny and rainy weather share the exact same paving albedo and texture.
  // Only illumination and the existing reflector's wetness change.
  const dryPalette=new Map();
  const prepareDaylight=()=>{
   scene.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material])){
    if(!m?.color||daylightMaterials.has(m))continue;
    const hex=m.color.getHexString(),dry=dryPalette.get(hex);
    if(!dry&&!m.userData.surfaceKind&&!nightEmitters.has(m))continue;
    const color=m.color.clone(),day=color.clone();
    if(nightEmitters.has(m))day.set('#8ca9ad');
    else if(dry)day.set(dry);
    else if(m.userData.surfaceKind==='tile')day.lerp(new T.Color('#81918c'),.30);
    else if(m.userData.surfaceKind==='glazing')day.lerp(new T.Color('#a1c4d0'),.24);
    // Masonry and paving retain their authored material color in every weather state.
    daylightMaterials.set(m,{color,day,roughness:m.roughness});
   }});
  };
  scene.userData.daylight={sunDirection,sunPosition,sunDisc,materials:daylightMaterials,nightEmitters,originalStreetLights,originalGlowMaterials};
  // A warm horizon key and a broad overcast sky share the same endpoints
  // during weather changes. Keep the open-air bounce visible under canopies.
  const lightTints = {
   key: ['#ffdbc3', '#dce8ef', '#fff7e6'],
   fill: ['#b7c1d2', '#a4bdcf', '#e2eff8'],
   sky: ['#c3cbd9', '#b3c6d6', '#dcefff'],
   ground: ['#aa9995', '#98aab8', '#b9ac8b']
  };
  for(const channel of Object.values(lightTints))
   for(let i=0;i<channel.length;i++)channel[i]=new T.Color(channel[i]);
  const duskDirection=new T.Vector3(-26,20,11).normalize();
  const hemisphere=[];
  const setLightTint=(output,colors,day,snow)=>{
   const rain=Math.max(0,1-day-snow);
   output.setRGB(rain*colors[0].r + snow*colors[1].r + day*colors[2].r,
                 rain*colors[0].g + snow*colors[1].g + day*colors[2].g,
                 rain*colors[0].b + snow*colors[1].b + day*colors[2].b);
  };
  function updateSkyLight(day,snow,dayKey,duskKey){
   const rain=Math.max(0,1-day-snow);
   setLightTint(handles.key.color,lightTints.key,day,snow);
   handles.key.intensity=3.8*dayKey+(1.61-.64*snow)*duskKey;
   const shadow=handles.key.shadow;
   shadow.intensity=.60*rain+.50*snow+day;
   shadow.radius=2.7*rain+3.25*snow+1.15*day;
   setLightTint(handles.fill.color,lightTints.fill,day,snow);
   handles.fill.intensity=.52*rain+snow+.8*day;
   handles.fill.position.set(8,11+5*day,-10+34*day);
   for(const h of hemisphere){
    h.intensity=1.22*rain+1.35*snow+1.65*day;
    setLightTint(h.color,lightTints.sky,day,snow);
    setLightTint(h.groundColor,lightTints.ground,day,snow);
   }
   handles.renderer.toneMappingExposure=1.055*rain+1.035*snow+1.05*day;
  }
  const apply=()=>{placeTraffic();if(!handles)return;const summer=current==='summer',cold=current==='winter',clear=current==='clear';clearSky.visible=clear;sunDisc.visible=clear;for(const[l,p]of originalStreetLights)l.intensity=clear?0:p;for(const[m,o]of originalGlowMaterials)m.opacity=clear?0:o;for(const [m,power] of nightEmitters)m.emissiveIntensity=clear?0:power;prepareDaylight();for(const [m,base] of daylightMaterials){m.color.copy(clear?base.day:base.color);if(base.roughness!==undefined)m.roughness=clear&&dryPalette.has(base.color.getHexString())?.94:base.roughness;}handles.rain.visible=summer;clouds.visible=summer;stars.visible=cold;riverUniforms.waterColor.value.set(cold?'#2b424c':summer?'#294655':'#345363');riverUniforms.skyColor.value.set(cold?'#70869e':summer?'#df9e93':'#becfdb');scene.traverse(o=>{if(o.name==='seasonal-wet-marks')o.visible=summer;});handles.wet.visible=summer&&handles.getQuality?.()!=='light';if(handles.wet.material?.uniforms?.wetness)handles.wet.material.uniforms.wetness.value=clear?0:1;snow.visible=cold;snowCaps.visible=cold;roofSnow.visible=cold;winter.visible=cold;spring.visible=current==='spring';summerCrowns.visible=summer||clear;autumn.visible=current==='autumn';
   scene.background.set(clear?'#a6d2e8':summer?'#131f30':cold?'#8196a9':current==='autumn'?'#9caaa7':'#b7c8c7');handles.ground.material.color.set(clear?'#a6d2e8':summer?'#131f30':cold?'#8196a9':current==='autumn'?'#9caaa7':'#b7c8c7');handles.key.target.position.set(-3,0,-10);
   if(!handles.key.target.parent)scene.add(handles.key.target);
   handles.key.target.updateMatrixWorld();
   handles.key.position.copy(clear?sunDirection:duskDirection).multiplyScalar(180).add(handles.key.target.position);
   const shadow=handles.key.shadow, shadowCamera=shadow.camera;
   shadowCamera.left=shadowCamera.bottom=-100;shadowCamera.right=shadowCamera.top=100;
   shadowCamera.far=380;shadowCamera.updateProjectionMatrix();
   shadow.bias=-.00022;shadow.normalBias=.055;
   updateSkyLight(clear?1:0,cold?1:0,clear?1:0,clear?0:1);
   for(const entry of landmarkLights)entry.light.intensity=entry.power*(clear?0:cold?.83:1);
   document.documentElement.dataset.season=current;window.dispatchEvent(new CustomEvent('itong:season-changed',{detail:{season:current}}));};
  // The reversible transition has one scalar timeline. Repeated choices never
  // queue animations: a new target continues from the currently rendered blend.
  let weatherTransition=null,dayBlend=current==='clear'?1:0,snowBlend=current==='winter'?1:0;
  const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const motionReduced=()=>{let saved=false;try{saved=localStorage.getItem('yutong-motion')==='off';}catch{}return saved||document.documentElement.classList?.contains('lab-motion-off')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;};
  const rainMaterials=new Map(),wetMaterials=new Map(),snowFadeMaterials=new Map(),leafFadeMaterials=new Map();
  const collectFade=(group,map)=>group.traverse(o=>{for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m&&!map.has(m))map.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});
  for(const g of[snowCaps,roofSnow,winter])collectFade(g,snowFadeMaterials);collectFade(summerCrowns,leafFadeMaterials);
  // Keep layered snow in one render queue, with depth writes throughout melt.
  // The city blanket must never paint over the higher road/crossing/sidewalk
  // caps. Blend cleanly into the already-rendered permanent ground, without
  // screen-space stippling or a render-queue change on the first melting frame.
  for(const [m]of snowFadeMaterials){m.transparent=true;if('baseTransparent'in m.userData)m.userData.baseTransparent=true;m.needsUpdate=true;}
  // Opacity alone does not fade Three.js shadow depth. Give seasonal foliage
  // and snow the same stable coverage fade in the shadow pass as in the color pass.
  const seasonalDepth=[];
  for(const [group,isSnow]of [[snowCaps,true],[roofSnow,true],[winter,true],[summerCrowns,false]]){
   const coverage={value:1},depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
   depth.onBeforeCompile=shader=>{shader.uniforms.weatherCoverage=coverage;shader.fragmentShader='uniform float weatherCoverage;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('void main() {','void main() {\nif(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>weatherCoverage)discard;');};
   depth.customProgramCacheKey=()=> 'weather-depth-coverage-v1';group.traverse(o=>{if(o.isMesh)o.customDepthMaterial=depth;});seasonalDepth.push({coverage,isSnow});
  }
  const fadeMaterials=(map,amount)=>{if(map===snowFadeMaterials){for(const[m,b]of map){m.opacity=b.opacity*amount;m.transparent=true;m.depthWrite=b.depthWrite;}return;}for(const[m,b]of map){m.opacity=b.opacity*amount;const transparent=amount<.999||b.transparent;if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}m.depthWrite=amount<.999?false:b.depthWrite;}};
  const collectTransitionMaterials=()=>{handles.rain.traverse(o=>{for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m&&!rainMaterials.has(m))rainMaterials.set(m,m.opacity);});scene.traverse(o=>{if(o.isHemisphereLight&&!hemisphere.includes(o))hemisphere.push(o);if(o.name==='seasonal-wet-marks')o.traverse(n=>{if(n.material&&!wetMaterials.has(n.material))wetMaterials.set(n.material,n.material.opacity);});});};
  const skyDirection=clearSkyMaterial.uniforms.sunDirection.value;
  const renderWeatherBlend=()=>{
   const day=dayBlend,night=1-day,cold=snowBlend,rainAmount=smooth(.66,.98,night)*(1-cold),snowAmount=cold*smooth(.45,.85,night),moon=smooth(.82,1,night);
   clearSky.visible=day>.001;clearSkyMaterial.uniforms.daylight.value=day;
   clearSkyMaterial.uniforms.nightColor.value.set('#131f30').lerp(new T.Color('#8196a9'),cold);scene.background.copy(clearSkyMaterial.uniforms.nightColor.value);
   snow.visible=snowAmount>.005;snowMaterial.uniforms.weatherFade.value=snowAmount;
   snowCaps.visible=roofSnow.visible=winter.visible=cold>.005;fadeMaterials(snowFadeMaterials,cold);for(const d of seasonalDepth)d.coverage.value=d.isSnow?cold:1-cold;summerCrowns.visible=cold<.995;fadeMaterials(leafFadeMaterials,1-cold);
   stars.visible=cold>.005;starMaterial.uniforms.weatherFade.value=cold;
   skyDirection.copy(sunDirection);skyDirection.y-=night*.32;skyDirection.normalize();sunDisc.visible=day>.02;
   clouds.visible=night>.12&&cold<.995;cloudMaterial.uniforms.strength.value=smooth(.12,.72,night)*(1-cold);
   handles.rain.visible=rainAmount>.005;for(const [m,opacity]of rainMaterials){m.opacity=opacity*rainAmount;if(m.uniforms?.weatherFade)m.uniforms.weatherFade.value=rainAmount;}
   handles.wet.visible=rainAmount*(1-cold)>.0001&&handles.getQuality?.()!=='light';if(handles.wet.material?.uniforms?.wetness)handles.wet.material.uniforms.wetness.value=rainAmount*(1-cold);
   scene.traverse(o=>{if(o.name==='seasonal-wet-marks')o.visible=rainAmount>.1;});for(const [m,opacity]of wetMaterials)m.opacity=opacity*rainAmount;
   for(const [m,b]of daylightMaterials){m.color.copy(b.color).lerp(b.day,day);if(b.roughness!==undefined)m.roughness=b.roughness+((dryPalette.has(b.color.getHexString())?.94:b.roughness)-b.roughness)*day;}
   const lamps=smooth(.3,.82,night);for(const[l,p]of originalStreetLights)l.intensity=p*lamps;for(const[m,o]of originalGlowMaterials)m.opacity=o*lamps;for(const [m,power]of nightEmitters)m.emissiveIntensity=power*lamps;
   for(const e of landmarkLights)e.light.intensity=fadedOwners.has(e.owner)?0:e.power*lamps*(1-.17*cold);
   handles.key.target.position.set(-3,0,-10);handles.key.target.updateMatrixWorld();
   handles.key.position.copy(skyDirection).lerp(duskDirection,moon);
   handles.key.position.y=Math.max(.025,handles.key.position.y);
   handles.key.position.normalize().multiplyScalar(180).add(handles.key.target.position);
   updateSkyLight(day,cold,1-smooth(.05,.8,night),moon);
   handles.ground.material.color.set('#131f30').lerp(new T.Color('#8196a9'),cold).lerp(new T.Color('#a6d2e8'),day);
   riverUniforms.waterColor.value.set('#294655').lerp(new T.Color('#2b424c'),cold).lerp(new T.Color('#345363'),day);riverUniforms.skyColor.value.set('#df9e93').lerp(new T.Color('#70869e'),cold).lerp(new T.Color('#becfdb'),day);
  };
  const finishWeather=()=>{weatherTransition=null;dayBlend=current==='clear'?1:0;snowBlend=current==='winter'?1:0;for(const d of seasonalDepth)d.coverage.value=1;fadeMaterials(snowFadeMaterials,1);fadeMaterials(leafFadeMaterials,1);snowMaterial.uniforms.weatherFade.value=1;starMaterial.uniforms.weatherFade.value=1;clearSkyMaterial.uniforms.daylight.value=1;skyDirection.copy(sunDirection);cloudMaterial.uniforms.strength.value=1;for(const[m,o]of rainMaterials){m.opacity=o;if(m.uniforms?.weatherFade)m.uniforms.weatherFade.value=1;}for(const[m,o]of wetMaterials)m.opacity=o;apply();};
  function updateWeather(tourSeconds){
   const blend=weatherTransition;
   if(!blend)return;
   if(motionReduced()){finishWeather();return;}
   const now=blend.tourClock?tourSeconds*1000:performance.now();
   const t=Math.max(0,Math.min(1,(now-blend.start)/3200));
   if(t>=1-1e-12){finishWeather();return;}
   if(t===blend.lastFraction)return;
   blend.lastFraction=t;
   const weight=smooth(0,1,t);
   dayBlend=blend.from+(blend.to-blend.from)*weight;
   snowBlend=blend.fromSnow+(blend.toSnow-blend.fromSnow)*weight;
   renderWeatherBlend();
  }
  scene.userData.weatherTransition={get active(){return !!weatherTransition;},get daylight(){return dayBlend;},get snowfall(){return snowBlend;},get sunDirection(){return skyDirection;}};
  function setWeather(next,tourStart=null,immediate=false){
   const tourClock=tourStart!==null;
   if(next===current&&!weatherTransition){if(!tourClock)apply();return;}
   if(next===current&&!immediate&&weatherTransition?.tourClock===tourClock)return;
   current=next;
   if(immediate||!handles?.camera||typeof performance==='undefined'||motionReduced()){finishWeather();return;}
   collectTransitionMaterials();
   weatherTransition={from:dayBlend,to:current==='clear'?1:0,fromSnow:snowBlend,toSnow:current==='winter'?1:0,
                      tourClock,start:tourClock?tourStart*1000:performance.now()};
   document.documentElement.dataset.season=current;
   window.dispatchEvent(new CustomEvent('itong:season-changed',{detail:{season:current}}));
   renderWeatherBlend();
  }
  window.addEventListener('itong:set-season',e=>{
   if(!['spring','summer','autumn','winter','clear'].includes(e.detail?.season))return;
   const next=['winter','clear'].includes(e.detail.season)?e.detail.season:'summer';
   try{localStorage.setItem('itong-season',next);}catch{}
   setWeather(next);
  });
  return {setTourWeather:(cue,immediate)=>setWeather(cue.season,cue.start,immediate),connect:opts=>{handles=opts;handles.wet.renderOrder=-2;collectTransitionMaterials();apply();},update:(time,roofOpacity=1,tourSeconds=0)=>{updateTraffic(time,current==='winter');updateCityCutaway(handles?.camera);updateWeather(tourSeconds);if(handles?.camera){clearSky.position.copy(handles.camera.position);sunDisc.position.copy(handles.camera.position).addScaledVector(skyDirection,150);}riverUniforms.time.value=time;riverUniforms.lampNight.value=1-dayBlend;cloudMaterial.uniforms.time.value=time;starMaterial.uniforms.time.value=time;const dt=Math.max(0,time-lastBoatTime);lastBoatTime=time;boatTravel+=dt*(.28-.09*snowBlend);placeBoats();if(snow.visible)snowMaterial.uniforms.time.value=time;roofSnow.visible=(weatherTransition?snowBlend:current==='winter'?1:0)>.005&&roofOpacity>.025;roofSnow.traverse(o=>{if(o.material)o.material.opacity=roofOpacity*(weatherTransition?snowBlend:1);});}};
 };
 const switcher=document.querySelector('.season-switch');let ready=false;
 const sync=()=>{switcher.hidden=!ready||document.querySelector('#home-overlay').classList.contains('is-open')||!document.querySelector('#lab-settings').hidden||!document.querySelector('#lab-menu').hidden;};
 for(const el of [document.querySelector('#home-overlay'),document.querySelector('#lab-settings'),document.querySelector('#lab-menu')])new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class','hidden']});
 switcher.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('itong:set-season',{detail:{season:b.dataset.season}}))));
 window.addEventListener('itong:season-changed',e=>{switcher.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.season===e.detail.season)));});
 window.addEventListener('lab:ready',()=>{ready=true;sync();});
})();
