// Pigment at an actual architectural edge has a direction and a source:
// a sheltered reveal, splash at the waterline, or light grazing a worn arris.
(() => {
  const marks = `
    varying vec3 vMasonryPoint;
    float masonryHash(vec2 ij){
      vec3 q=fract(vec3(ij.xyx)*.1031); q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float masonryGrain(vec2 uv){
      vec2 cell=floor(uv), t=fract(uv); t=t*t*(3.-2.*t);
      return mix(mix(masonryHash(cell),masonryHash(cell+vec2(1.,0.)),t.x),
                 mix(masonryHash(cell+vec2(0.,1.)),masonryHash(cell+1.),t.x),t.y);
    }
  `;
  function bridgeWash(role){
    const carved=role==='bridge-ring'||role==='bridge-panel';
    if(role==='bridge-mortar')return 'outgoingLight*=vec3(.64,.70,.73);';
    return `
      vec3 p=vMasonryPoint-vec3(-34.,0.,18.7);
      vec3 face=normalize(cross(dFdx(p),dFdy(p)));
      float railBase=.66+1.46*cos(p.x*.3378057);
      float h=p.y-railBase;
      float grain=masonryGrain(vec2(p.x*3.3+h*.61,p.y*5.4));
      float wash=masonryGrain(vec2(p.x*.85,p.y*1.4+p.z*.67));
      float detail=masonryGrain(vec2(p.x*13.,p.y*18.));
      float lampSide=clamp(.60-.22*p.x,.05,1.);
      vec2 rockingUV=abs(face.y)>.60?p.xz:vec2((abs(face.x)>.60?p.z:p.x),p.y);
      vec3 stonePlate=texture2D(landmarkPlate,${carved?'vCarvingUV':'rockingUV/vec2(1.85,1.09)'}).rgb;
      // The source stone is already sunlit. Retain scene orientation and damp
      // shelter when borrowing its pigment instead of projecting baked light.
      float stoneValue=dot(stonePlate,vec3(.2126,.7152,.0722));
      float existingValue=dot(outgoingLight,vec3(.2126,.7152,.0722));
      float plateLuminance=mix(existingValue,stoneValue,landmarkReady*.44);
      vec3 plateStone=stonePlate*(plateLuminance/max(.021,stoneValue));
      ${carved?`
        // Each ring stone and pierced screen has its own rectified swatch.
        // Shaded soffits and freshly worn edges still come from physical normals.
        float dusk=clamp(dot(face,normalize(vec3(-.67,.63,.39))),-.6,.94);
        vec3 flatPaint=mix(vec3(stoneValue),stonePlate,.80);
        // Gouache stains on a small stone stay quieter than the cut between
        // stones. The donor pigment's broad marks need less contrast on screen.
        flatPaint=mix(vec3(.132,.109,.094),flatPaint,${role==='bridge-panel'?'.55':'.73'});
        flatPaint*=.95+.075*detail;
        float stoneTint=clamp(dot(diffuse,vec3(.2126,.7152,.0722))/.30,.72,1.18);
        vec3 carvedPaint=flatPaint*stoneTint*(.85+.42*dusk)*vec3(1.04,1.01,.947);
        outgoingLight=mix(outgoingLight,carvedPaint,landmarkReady*.88);
      `:`
        plateStone=mix(vec3(dot(plateStone,vec3(.2126,.7152,.0722))),plateStone,.61);
        outgoingLight=mix(outgoingLight,plateStone,landmarkReady*.36);
      `}
      // Cool damp foot and a single shaded mass within the barrel, rather than
      // an individually outlined vault block for each segment of the arch.
      float splash=(1.-smoothstep(.28,.95,p.y+.21*wash))*.57;
      outgoingLight=mix(outgoingLight,outgoingLight*vec3(.58,.71,.65),splash);
      ${role==='bridge-vault'?`
        float barrel=smoothstep(.12,.71,-face.y);
        float depth=1.-smoothstep(.45,.85,abs(p.z));
        outgoingLight*=mix(vec3(1.),vec3(.41,.49,.55),barrel*(.72+.23*depth));
        float bed=(1.-smoothstep(.008,.085,abs(h+.095+.031*(grain-.5))))*(.10+.14*wash);
        outgoingLight*=1.-bed;
      `:`
        float top=smoothstep(.25,.91,face.y);
        float feather=smoothstep(.36,.85,.48*grain+.43*wash+.14*detail);
        float edge=${role==='bridge-cap'?'(.19+.74*top)':role==='bridge-ring'?'smoothstep(.22,.80,top)*(1.-smoothstep(.80,.97,abs(face.z)))':'top*smoothstep(.47,.71,h)'};
        // The front-facing sandstone gets touched by sunset from the left.
        outgoingLight+=vec3(.12,.058,.016)*lampSide*feather*edge;
        float bottom=${role==='bridge-cap'?'smoothstep(.18,.82,-face.y)':'(1.-smoothstep(.055,.27,h)) * smoothstep(-.014,.04,h)'};
        outgoingLight*=mix(vec3(1.),vec3(.54,.59,.62),bottom);
        float patina=(1.-smoothstep(-.14,.12,h+.29*(grain-.5)))*
                     smoothstep(.42,.71,wash)*(.48+.52*detail);
        outgoingLight=mix(outgoingLight,outgoingLight*vec3(.65,.76,.56),patina*.58);
      `}
    `;
  }
  function towerWash(role){
    return `
      vec3 p=(vMasonryPoint-vec3(-19.8,0.,-2.))/vec3(1.30,1.45,1.45);
      vec3 face=normalize(cross(dFdx(p),dFdy(p)));
      float side=step(abs(face.z),abs(face.x));
      float u=mix(p.x,p.z,side),h=p.y;
      float broad=masonryGrain(vec2(u*.66,h*1.03+u*.11));
      float grain=masonryGrain(vec2(u*3.1+h*.54,h*5.5));
      float tip=masonryGrain(vec2(u*13.,h*17.));
      float lightSide=clamp(-face.x*.55+face.y*.29+.49,.19,1.);
      ${role==='drum-plinth'?`
        vec2 frontUV=clamp(vec2(p.x/12.+.5,(h-.55)/3.),.001,.999);
        vec2 sideUV=clamp(vec2(p.z/8.+.5,(h-.55)/3.),.001,.999);
        vec3 wallPlate=mix(texture2D(landmarkPlate,frontUV).rgb,texture2D(landmarkWest,sideUV).rgb,side);
        float elevation=step(.55,h)*(1.-step(3.55,h))*max(smoothstep(.79,.97,abs(face.z)),smoothstep(.79,.97,abs(face.x)));
        // The plate is a dusk reference. Keep some cast-light variation from
        // the renderer, and let the sun restore more of the live material.
        float irradiance=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.033,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
        float redEarth=max(wallPlate.r-wallPlate.g,0.);
        vec3 clay=vec3(wallPlate.r*.93,wallPlate.g+redEarth*.091,wallPlate.b+redEarth*.046);
        vec3 pigment=clay*clamp(.70+.30*irradiance,.67,1.20);
        outgoingLight=mix(outgoingLight,pigment,landmarkReady*elevation*(.90-.16*landmarkDay));
        // Exposed lime shows through in small connected islands. These tend to
        // gather below coping, around damp footings and at the platform corners.
        float localWear=max(.66*(1.-smoothstep(.64,1.65,h)),
                          .6*(1.-smoothstep(.02,.66,abs(h-3.40))));
        localWear+=.19*smoothstep(4.4,6.,abs(p.x));
        float chipField=.61*broad+.30*grain+.13*tip+localWear*.18;
        float chips=smoothstep(.759,.81,chipField);
        float joints=abs(fract(h/.17)-.5), row=floor(h/.17+.5);
        float head=abs(fract(u/.41+mod(row,2.)*.5)-.5);
        float mortar=max(1.-smoothstep(.012,.092,joints),1.-smoothstep(.009,.045,head));
        float mortarPatch=smoothstep(.70,.79,chipField);
        vec3 lime=mix(vec3(.255,.103,.059),vec3(.377,.215,.109),tip);
        outgoingLight=mix(outgoingLight,lime*(.69+.49*lightSide),chips*mix(.76,.22,landmarkReady*elevation));
        outgoingLight=mix(outgoingLight,outgoingLight*vec3(.64,.56,.55),mortarPatch*mortar*.64);
        float ledge=1.-smoothstep(.045,.34,3.53-h+.060*(grain-.5));
        float underLedge=ledge*(1.-step(3.54,h));
        outgoingLight*=mix(vec3(1.),vec3(.59,.64,.70),underLedge);
        float foot=1.-smoothstep(.49,1.30,h+.20*(broad-.5));
        outgoingLight*=mix(vec3(1.),vec3(.58,.65,.69),foot);
      `:role==='drum-course'?`
        // The lip catches isolated ochre highlights; the vertical dress face
        // relates to the red platform so its full belt never turns bright white.
        float chisel=smoothstep(.37,.72,.44*grain+.56*broad);
        outgoingLight*=mix(vec3(.79,.73,.65),vec3(1.02,.96,.84),smoothstep(.12,.81,face.y));
        outgoingLight+=vec3(.185,.101,.043)*chisel*lightSide*(.55+.45*max(0.,face.y));
      `:role==='drum-hall'?`
        float eave=h>5.5?6.98:5.38;
        float shadow=1.-smoothstep(.24,.97,eave-h+(grain-.5)*.10);
        outgoingLight*=mix(vec3(1.),vec3(.44,.49,.55),shadow);
      `:role==='drum-slate'?`
        vec2 roofUV=abs(face.z)>.1?vec2(p.x,p.z):vec2(p.z,p.x);
        vec3 roofPlate=texture2D(landmarkPlate,roofUV/vec2(2.8,2.15)).rgb;
        float roofTone=dot(roofPlate,vec3(.2126,.7152,.0722));
        float existingTone=dot(outgoingLight,vec3(.2126,.7152,.0722));
        outgoingLight=mix(outgoingLight,roofPlate*(.81+.19*clamp(existingTone/max(.035,roofTone),.35,1.8)),landmarkReady*.81);
        float sun=max(0.,dot(face,normalize(vec3(-.71,.48,.39))));
        float glint=smoothstep(.57,.88,.57*grain+.43*broad)*smoothstep(.20,.85,sun);
        outgoingLight*=mix(vec3(.69,.76,.84),vec3(.96,.98,.99),sun);
        outgoingLight+=vec3(.028,.016,.008)*glint;
      `:`
        outgoingLight*=mix(vec3(.39,.51,.60),vec3(.84,.83,.79),max(0.,face.y));
        float eaveHeight=h>6.?6.98:5.38;
        float lip=smoothstep(-.19,-.065,h-eaveHeight)*smoothstep(.25,.82,length(p.xz)/3.);
        float strokes=smoothstep(.37,.71,.61*broad+.39*grain);
        outgoingLight+=vec3(.091,.037,.012)*lip*strokes*lightSide;
      `}
    `;
  }
  function mount(T,scene){
    if(scene.userData.stoneworkMounted)return;
    const found=new Set(),loader=new T.TextureLoader(),plates=new Map(),counts={};
    function loadPlate(file,repeat=false){
      if(plates.has(file))return plates.get(file);
      const item={ready:false};
      item.texture=loader.load('./materials/'+file+'.webp',()=>{item.ready=true;});
      item.texture.colorSpace=T.SRGBColorSpace;item.texture.anisotropy=4;
      if(repeat)item.texture.wrapS=item.texture.wrapT=T.MirroredRepeatWrapping;
      plates.set(file,item);return item;
    }
    scene.traverse(mesh=>{
      const m=mesh.material,role=m?.userData?.landmarkStonework;
      if(!role||found.has(m))return;
      found.add(m);counts[role]=(counts[role]||0)+1;
      const carved=role==='bridge-ring'||role==='bridge-panel';
      const plate=carved?loadPlate('qinhuai-carved-stones'):role.startsWith('bridge-')?loadPlate('qinhuai-cut-stone',true):
        role==='drum-plinth'?loadPlate('gulou-plaster-front'):role==='drum-slate'?loadPlate('gulou-roof-paint',true):null;
      const west=role==='drum-plinth'?loadPlate('gulou-plaster-west'):null;
      const compile=m.onBeforeCompile, key=m.customProgramCacheKey();
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        let uniforms='';
        if(plate){
          shader.uniforms.landmarkPlate={value:plate.texture};
          shader.uniforms.landmarkReady={get value(){return plate.ready&&(!west||west.ready)?1:0;}};
          uniforms+='uniform sampler2D landmarkPlate; uniform float landmarkReady;\n';
        }
        if(west){
          shader.uniforms.landmarkWest={value:west.texture};
          shader.uniforms.landmarkDay={get value(){return scene.userData.weatherTransition?.daylight||0;}};
          uniforms+='uniform sampler2D landmarkWest; uniform float landmarkDay;\n';
        }
        shader.vertexShader='varying vec3 vMasonryPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvMasonryPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
        if(carved){
          shader.vertexShader='varying vec2 vCarvingUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCarvingUV=uv;');
          uniforms+='varying vec2 vCarvingUV;\n';
        }
        shader.fragmentShader=uniforms+marks+shader.fragmentShader.replace('#include <opaque_fragment>',
          '{'+(role.startsWith('bridge-')?bridgeWash(role):towerWash(role))+'}\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey=()=>key+'/stonework/'+role;
      m.needsUpdate=true;
    });
    scene.userData.stoneworkMounted=counts;
  }
  window.itongStonework={mount};
})();
