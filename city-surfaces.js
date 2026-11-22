// Painted color plus a packed tangent-space relief / roughness texture per finish.
// Surface types share maps across the entire street, and use world units after merging.
(() => {
  const definitions={
    asphalt:   {mean:[.0567,.059,.060],span:[2.2,2.2],relief:.65,strength:.80},
    moss:      {mean:[.0627,.0994,.0242],span:[1.67,1.67],relief:.57,strength:.85},
    elm:       {mean:[.3332,.1333,.0338],span:[1.85,.75],relief:.58,strength:.83},
    copper:    {mean:[.0357,.1029,.0949],span:[1.53,1.53],relief:.28,strength:.73},
    limestone: {mean:[.5984,.4446,.2674],span:[1.22,1.22],relief:.63,strength:.84},
    bluestone: {mean:[.0742,.0993,.1046],span:[1.65,1.65],relief:.66,strength:.83},
    brick:     {mean:[.2617,.0398,.0213],span:[3.65,2.7],relief:.64,strength:.78},
    ceramic:   {mean:[.0343,.0551,.0787],span:[1.8,1.8],relief:.34,strength:.70},
    paper:     {mean:[.8199,.5448,.2558],span:[.62,.62],relief:.20,strength:.65},
    metal:     {mean:[.1248,.1231,.1178],span:[.95,.95],relief:.31,strength:.64}
  };
  // Brush shapes must be legible from the tour camera. Their painted footprint
  // is independent of the smaller-scale relief in the underlying material.
  const gouache={
    limestone:{name:'plaster',mean:[.7993,.4218,.2312],span:[5.7,4.0],weight:.94},
    ceramic:{name:'tile',mean:[.0547,.0708,.0905],span:[2.60,2.10],weight:.85},
    brick:{name:'brick',mean:[.5589,.0782,.0601],span:[4.1,3.05],weight:.91},
    elm:{name:'timber',mean:[.3012,.0523,.0248],span:[2.24,.62],weight:.83}
  };
  let palette;
  function load(T){
    if(palette)return palette;
    const loader=new T.TextureLoader();
    palette={};
    Object.defineProperty(palette,'sky',{configurable:true,get(){
      const t=loader.load('./evening-clouds.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;
      Object.defineProperty(palette,'sky',{value:t});return t;
    }});
    for(const [name,setting] of Object.entries(definitions)){
      Object.defineProperty(palette,name,{configurable:true,get(){
        const ready={value:0};let count=0;
        const complete=()=>{if(++count===2)ready.value=1};
        function texture(file,color,onLoad=complete){
          const t=loader.load('./materials/'+file,onLoad);
          t.name=file;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
          t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
        }
        const pair={...setting,ready,albedo:texture(name+'.jpg',true),normal:texture(name+'-normal.png',false)};
        if(gouache[name]){
          const brushReady={value:0}, brush=gouache[name];
          pair.paint={...brush,ready:brushReady,texture:texture('brush-'+brush.name+'.jpg',true,()=>{brushReady.value=1})};
        }
        Object.defineProperty(palette,name,{value:pair});return pair;
      }});
    }
    return palette;
  }

  // Explicit paint references for the original model. Miscellaneous props, labels,
  // smooth glass, vegetation, the mascot, and moving vehicles keep their own finishes.
  const finishes = {
    moss:'607c69 6c7c66 738971 77866a 70866e 6c846d 64816c',
    elm:'493d36 796647 694435 8d5546 7c5543 775343 745342 8e6c45 80563f b6935e cab27b a98f6d b99a73 947557 76694f 655b4e 514845 765648 6d594b',
    limestone:'c5bda9 8b9188 829592 a0927e 7c8d96 62777c 91938a b8b8a8 687c83 70818a 51676e 5e7275 c6cabd 9da99e d4d7c9 d1d6c7 b2ac8f dfd5b4 93a6a2 d8b78b c7c5b3 c29b43 c29c43 c69f49 c5a149 bfa054 a4a99a 677b76 6c7f76',
    bluestone:'8b8c7d b0ac98 a1aca0 adb9a8 bcc6b4 848a8b b0b4b3 899ba1 a6afb1 929f9b 899591 8c9895 b2b9a4 bbc2aa',
    ceramic:'455957 3f535b 52696b 354b46 627267 455c69 384e5a',
    brick:'a9534d b35c55 af5951 924d48 915047 925248 9b5348 854b49 874d43 a4624f 964e47 92564d',
    metal:'4b656b 536c70 81928d 485e59 708386 87a7a6 63868a 667a73',
    paper:'e1be8c e6c79d efd5aa f0d5ac ee9b69 e96f49 df6b41 d8d3ab d9d5b3'
  };
  const byColor=new Map(Object.entries(finishes).flatMap(([kind,hexes])=>hexes.split(' ').map(hex=>[hex,kind])));
  const named={timber:'elm',copper:'copper',roof:'copper',plaster:'limestone',stone:'bluestone',bluestone:'bluestone',
    metal:'metal',ceramic:'ceramic',brick:'brick',paper:'paper',floorboards:'elm'};
  function mount(T,scene){
    const maps=load(T);
    const visited=new Set(),counts={};
    scene.traverse(mesh=>{
      if(!mesh.isMesh||mesh.isInstancedMesh&&!mesh.userData.architecturalFinish)return;
      const m=mesh.material;
      if(m===scene.userData.groundDesign?.stone||m===scene.userData.groundDesign?.asphalt)return;
      if(!m||Array.isArray(m)||visited.has(m)||(!m.isMeshToonMaterial&&!m.isMeshStandardMaterial))return;
      visited.add(m);
      if(m.map||m.vertexColors||m.userData.exteriorGlazing||m.userData.luluBlink||m.wireframe||m.opacity<.985)return;
      const source=m.userData.studioSurface;
      const courtyard=m.userData.courtyard===true;
      const assigned=courtyard?'bluestone':named[source]||byColor.get(m.color.getHexString());
      const surface=assigned||(
        {masonry:'limestone',tile:'ceramic',metal:'metal'}[m.userData.surfaceKind]);
      if(!surface)return;
      const finish=maps[surface],axis=m.userData.grainAxis||'x';
      const paint=source!=='floorboards'&&(assigned||surface==='ceramic')?finish.paint:null;
      const pavilion=m.userData.paintElevation==='pavilion';
      // In an already-batched mesh the world-position projection stays continuous
      // across triangles; a beam's saved long axis determines its grain direction.
      const preferred=axis==='z'?'vec3(0.,0.,1.)':axis==='y'?'vec3(0.,1.,0.)':'vec3(1.,0.,0.)';
      const prev=m.onBeforeCompile,key=m.customProgramCacheKey();
      m.onBeforeCompile=function(shader,renderer){
        prev.call(this,shader,renderer);
        Object.assign(shader.uniforms,{
          paintedColor:{value:finish.albedo},paintedRelief:{value:finish.normal},
          finishMean:{value:new T.Vector3(...finish.mean)},finishSpan:{value:new T.Vector2(...finish.span)},
          finishReady:finish.ready
        });
        if(paint)Object.assign(shader.uniforms,{
          brushSheet:{value:paint.texture},brushMean:{value:new T.Vector3(...paint.mean)},
          brushSpan:{value:new T.Vector2(...paint.span)},brushReady:paint.ready
        });
        shader.vertexShader='varying vec3 vFinishPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vec4 finishVertex=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            finishVertex=instanceMatrix*finishVertex;
          #endif
          vFinishPoint=(modelMatrix*finishVertex).xyz;`);
        shader.fragmentShader=`varying vec3 vFinishPoint; uniform sampler2D paintedColor,paintedRelief;
          uniform vec3 finishMean;uniform vec2 finishSpan;uniform float finishReady;
          ${paint?'uniform sampler2D brushSheet; uniform vec3 brushMean; uniform vec2 brushSpan; uniform float brushReady;':''}\n`+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec3 finishFace=normalize(cross(dFdx(vFinishPoint),dFdy(vFinishPoint)));
          vec3 preferredAxis=${surface==='elm'?preferred:"(abs(finishFace.y)>.995?vec3(1.,0.,0.):normalize(vec3(finishFace.z,0.,-finishFace.x)))"};
          if(abs(dot(preferredAxis,finishFace))>.97)preferredAxis=abs(finishFace.y)>.8?vec3(0.,0.,1.):vec3(0.,1.,0.);
          vec3 finishU=normalize(preferredAxis-finishFace*dot(preferredAxis,finishFace));
          vec3 finishV=normalize(cross(finishFace,finishU));
          vec2 paintedUV=vec2(dot(vFinishPoint,finishU),dot(vFinishPoint,finishV))/finishSpan;
          ${source==='floorboards'?`float row=floor(dot(vFinishPoint,finishV)/.20);
            float board=floor(dot(vFinishPoint,finishU)/1.85+mod(row,3.)*.37);
            paintedUV+=fract(sin(vec2(row+board*.57,board-row*.31)*17.1)*3268.73);`:''}
          vec3 actualPaint=texture2D(paintedColor,paintedUV).rgb;
          vec4 reliefSample=texture2D(paintedRelief,paintedUV);
          vec3 pigmentRatio=clamp(actualPaint/finishMean,vec3(.32),vec3(2.35));
          ${paint?`vec2 brushUV=vec2(dot(vFinishPoint,finishU),dot(vFinishPoint,finishV))/brushSpan;
            ${surface==='limestone'?`// Vary the starting height and slope of a wash across adjacent piers.
              float streetAlong=dot(vFinishPoint.xz,vec2(.21,.14));
              brushUV.y+=.39*sin(streetAlong)+.19*sin(streetAlong*2.43+.6);
              brushUV.x+=.10*sin(brushUV.y*2.71+streetAlong);
            `:''}
            vec3 brushInk=texture2D(brushSheet,brushUV).rgb;
            vec3 paintedRatio=clamp(brushInk/brushMean,vec3(.25),vec3(2.50));
            ${surface==='limestone'?`paintedRatio=mix(vec3(dot(paintedRatio,vec3(.21,.72,.07))),paintedRatio,.81);`:''}
            pigmentRatio=mix(pigmentRatio,paintedRatio,brushReady*${paint.weight.toFixed(2)});`:''}
          diffuseColor.rgb*=mix(vec3(1.),pigmentRatio,finishReady*${finish.strength.toFixed(2)});
          ${pavilion&&paint?`float px=vFinishPoint.x,py=vFinishPoint.y;
            float rake=4.31+.45/1.79*(px+6.44);
            rake+=max(0.,px+4.65)*(1.77/2.81-.45/1.79);
            rake+=max(0.,px+1.84)*(-1.55/2.96-1.77/2.81);
            rake+=max(0.,px-1.12)*(-.72/3.27+1.55/2.96);
            float gap=rake-py+(brushInk.g-brushMean.g)*.18;
            float eave=1.-smoothstep(.17,.98,gap);
            vec2 drips=abs(px-vec2(-4.65,1.12)) + (brushInk.r-.65)*.031;
            float runoff=max(1.-smoothstep(.016,.065,drips.x),1.-smoothstep(.021,.097,drips.y));
            runoff*=1.-smoothstep(.42,1.21,gap);
            // The ends of the real rafters project a series of short oblique
            // shadows. Their feet soften where the plaster catches window light.
            float oblique=px+5.71-.54*gap;
            float fromEnd=abs(fract(oblique/.76+.5)-.5)*.76;
            float rafterShade=(1.-smoothstep(.042,.11+.09*gap,fromEnd))*(1.-smoothstep(.22,.84,gap));
            vec3 rakeWash=mix(vec3(1.),vec3(.67,.74,.84),max(eave,rafterShade*.57));
            diffuseColor.rgb*=mix(vec3(1.),rakeWash*(1.-.20*runoff),brushReady);`:''}
          ${courtyard?`// Large worn concrete bays between the house and the public pavement.
            vec2 bay=vFinishPoint.xz/vec2(2.07,2.83);
            bay.x+=mod(floor(bay.y),2.)*.5;
            vec2 aa=clamp(fwidth(vFinishPoint.xz)/vec2(2.07,2.83),.001,1.);
            vec2 line=1.-smoothstep(vec2(.001),aa+.005,abs(fract(bay+.5)-.5));
            float seams=max(line.x*min(1.,.008/aa.x),line.y*min(1.,.008/aa.y));
            float variation=fract(sin(dot(floor(bay+.5),vec2(41.17,73.91)))*4537.16);
            diffuseColor.rgb*=mix(.93,1.06,variation)*(1.-.29*seams);`:''}
          ${source==='floorboards'?`vec2 planks=vec2(dot(vFinishPoint,finishU)/1.85,dot(vFinishPoint,finishV)/.20);
            planks.x+=mod(floor(planks.y),3.)*.37;
            vec2 joint=abs(fract(planks+.5)-.5);
            vec2 seam=1.-smoothstep(vec2(.001,.008),max(vec2(.004,.019),fwidth(planks)*1.4),joint);
            diffuseColor.rgb*=1.-max(seam.x,seam.y)*.38;`:''}`);
        // The roof masks a wider part of the sky at the back of the porch.
        // Attenuate only the indirect lobes; lamps still reach sheltered timber.
        if(source&&m.isMeshStandardMaterial){
          shader.uniforms.studioDusk={get value(){return 1-(scene.userData.weatherTransition?.daylight??0);}};
          shader.fragmentShader='uniform float studioDusk;\n'+shader.fragmentShader.replace(
            '#include <aomap_fragment>', `#include <aomap_fragment>
            vec3 pos=vFinishPoint;
            float porchX=smoothstep(-6.2,-5.68,pos.x)*(1.-smoothstep(3.72,4.20,pos.x));
            float covered=porchX*smoothstep(1.21,1.44,pos.z)*(1.-smoothstep(1.63,2.74,pos.z))
                        *smoothstep(2.55,3.4,pos.y)*(1.-smoothstep(3.59,3.93,pos.y));
            float hatch=1.-smoothstep(1.48,1.84,pos.z);
            float visibility=1.-covered*(.26+.17*hatch);
            reflectedLight.indirectDiffuse*=visibility;
            reflectedLight.indirectSpecular*=mix(1.,visibility,.80);
            // Two paper transoms emit into the sheltered lintel and jambs.
            float alongX=(1.-smoothstep(1.18,1.82,abs(pos.x+4.40)))
                        +(1.-smoothstep(1.18,1.82,abs(pos.x+1.74)));
            float windowBounce=alongX*(1.-smoothstep(.03,.84,abs(pos.y-3.105)))
                              *(1.-smoothstep(.08,.78,abs(pos.z-1.49)));
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.19,.084,.035)*windowBounce*studioDusk;`);
        }
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          vec2 fineSlope=(reliefSample.rg*2.-1.)*finishReady*${finish.relief.toFixed(2)};
          normal=normalize(normal+mat3(viewMatrix)*(finishU*fineSlope.x+finishV*fineSlope.y));`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=clamp(roughnessFactor+finishReady*(reliefSample.a-.5)*.47,.12,1.);`);
      };
      m.customProgramCacheKey=()=>key+'/painted/'+surface+'/'+axis+'/'+(source==='floorboards'?'boards':'plain')+(paint?'/gouache':'')+(courtyard?'/concrete':'')+(pavilion?'/gable':'')+(source&&m.isMeshStandardMaterial?'/porch':'');
      if(paint)m.userData.architecturalPaint=paint.name;
      m.userData.paintedFinish=surface;m.needsUpdate=true;
      counts[surface]=(counts[surface]||0)+1;
    });
    scene.userData.paintedFinishes=counts;
  }
  window.itongSurfacePalette={load,mount};
})();
