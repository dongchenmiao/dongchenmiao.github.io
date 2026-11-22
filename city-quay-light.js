// Light from the paper lanterns lands on stone as well as water. Compute the
// view-dependent wet reflection on the real surface, including ramps and coping.
window.itongQuayLight={
 mount(T,scene){
  const sources=scene.userData.quayLights;
  if(!sources?.length)return;
  const ground=scene.userData.groundDesign, materials=new Set([ground.stone,ground.asphalt]);
  scene.traverse(o=>{
   if(!o.isMesh)return;
   for(const m of Array.isArray(o.material)?o.material:[o.material])
    if(m?.userData.quayStone)materials.add(m);
  });
  const mineral=window.itongSurfacePalette.load(T).bluestone;
  const flagsReady={value:0};
  const flags=new T.TextureLoader().load('./materials/quay-flagstones.webp',()=>{flagsReady.value=1});
  flags.name='Qinhuai cleft bluestone';flags.colorSpace=T.SRGBColorSpace;
  flags.wrapS=flags.wrapT=T.MirroredRepeatWrapping;flags.anisotropy=4;
  const weather=scene.userData.weatherTransition;
  const night={get value(){return 1-(weather?.daylight||0)}};
  const rain={get value(){return (1-(weather?.snowfall||0))*night.value}};
  for(const m of materials){
   const isPaving=m===ground.stone;
   const previous=m.onBeforeCompile, key=m.customProgramCacheKey();
   m.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    Object.assign(shader.uniforms,{
     quayLights:{value:sources},quayStoneMap:{value:mineral.albedo},
     quayStoneReady:mineral.ready,quayNight:night,quayRain:rain
    });
    if(isPaving){
     shader.uniforms.quayFlags={value:flags};
     shader.uniforms.flagsReady=flagsReady;
     // The river walks and the two projecting bridge approaches have their
     // own paving courses. Preserve the cast light and material BRDF.
     shader.fragmentShader='uniform sampler2D quayFlags;uniform float flagsReady;\n'+
      shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
       vec3 flagAlbedo=vec3(0.);
       float flagCoverage=0.;
       if(quayPoint.y<1.3 && quayPoint.z>=-8.2 && quayPoint.z<=40.){
        bool walks=(quayPoint.x>=-41.697 && quayPoint.x<=-38.62)
                ||(quayPoint.x>=-29.51 && quayPoint.x<=-28.29);
        bool landings=abs(quayPoint.z-18.7)<.825 && quayPoint.x>-44.55 && quayPoint.x<-23.44;
        bool screenCourt=quayPoint.x>=-48.495 && quayPoint.x<=-41.695 && quayPoint.z>=5.45 && quayPoint.z<=21.88;
        if(walks||landings||screenCourt){
         vec2 courses=quayPoint.zx/vec2(2.8,1.97);
         flagAlbedo=texture2D(quayFlags,courses).rgb;
         float split=dot(flagAlbedo,vec3(.21,.72,.07));
         float film=quayRain*(.35+.65*smoothstep(.035,.091,split));
         flagCoverage=flagsReady;
         // The joints stay in ink. Exposed cleft faces hold neutral mineral
         // light and weather warmer than the original indigo source painting.
         float stoneFace=smoothstep(.027,.065,split);
         vec3 neutralFace=mix(flagAlbedo,vec3(split),.48*stoneFace);
         vec3 dryInk=neutralFace*mix(vec3(1.),vec3(1.85,1.49,1.11),stoneFace);
         diffuseColor.rgb=mix(diffuseColor.rgb,dryInk*mix(1.29,1.04,film),flagCoverage);
         roughnessFactor=mix(roughnessFactor,mix(.86,.44,film),flagCoverage);
        }
       }`);
    }
    shader.vertexShader='varying vec3 quayPoint;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nquayPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=`varying vec3 quayPoint;
     uniform vec3 quayLights[${sources.length}];
     uniform float quayStoneReady,quayRain,quayNight;
     uniform sampler2D quayStoneMap;
     vec2 lanternPool(vec3 lamp,vec3 p,vec3 N,vec3 V,float brokenFilm){
      vec3 d=lamp-p;
      float dd=dot(d,d), fall=1./(1.+dd*.46);
      float diffuse=max(0.,dot(normalize(d),N)) * fall * (1.-smoothstep(6.,46.,dd));
      // Mirror point on the local horizontal stone plane. The elongated shape
      // is an angular reflection of the hanging light, so it follows the eye.
      float eyeHeight=max(.01,cameraPosition.y-p.y);
      float lampHeight=max(.05,lamp.y-p.y);
      vec2 mirrored=mix(cameraPosition.xz,lamp.xz,eyeHeight/(eyeHeight+lampHeight));
      vec2 delta=p.xz-mirrored;
      vec2 sight=cameraPosition.xz-lamp.xz;
      vec2 along=sight/max(length(sight),.01);
      float lengthwise=dot(delta,along),widthwise=dot(delta,vec2(-along.y,along.x));
      float size=1.-max(0.,V.y);
      float spec=exp2(-widthwise*widthwise/(.011+.060*size)-lengthwise*lengthwise/(.21+1.23*size));
      return vec2(diffuse,spec*brokenFilm*max(0.,N.y)*smoothstep(.01,.32,lamp.y-p.y));
     }
     `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(quayNight>.001&&quayPoint.y<3.6){
       bool bank=quayPoint.x>-49.&&quayPoint.x<-28.&&quayPoint.z>-8.&&quayPoint.z<40.;
       bool studio=quayPoint.x>-8.&&quayPoint.x<6.&&quayPoint.z>1.3&&quayPoint.z<10.;
       if(bank||studio){
        vec3 P=quayPoint, N=inverseTransformDirection(normal,viewMatrix);
        vec3 V=normalize(cameraPosition-P);
        vec2 filmUV=P.xz*vec2(.78,1.54)+vec2(.12*P.z,0.);
        float grain=texture2D(quayStoneMap,filmUV).g;
        float broad=texture2D(quayStoneMap,P.xz*.13+vec2(.32,.09)).r;
        float film=mix(.18,smoothstep(.056,.154,grain)*(.1+.9*smoothstep(.045,.147,broad)),quayStoneReady);
        ${isPaving?`float mineralCleft=smoothstep(.038,.099,dot(flagAlbedo,vec3(.21,.72,.07)));
        film*=mix(1.,.06+.94*mineralCleft,flagCoverage);`:''}
        float wetStone=quayRain*(.30+.70*film)*max(0.,N.y);
        float influence=bank?1.-smoothstep(2.,8.5,abs(P.x+39.)):1.-smoothstep(2.3,7.,P.z-1.45);
        outgoingLight*=mix(vec3(1.),vec3(.49,.54,.64),wetStone*influence${isPaving?'*(1.-flagCoverage)':''});
        vec2 lit=vec2(0.);
        if(bank){
         for(int i=0;i<${sources.length};i++)lit+=lanternPool(quayLights[i],P,N,V,film);
        }else{
         lit=.58*(lanternPool(vec3(-4.40,3.10,1.52),P,N,V,film)+lanternPool(vec3(-1.74,3.10,1.52),P,N,V,film));
        }
        outgoingLight+=quayNight*lit.x*(.052+.75*diffuseColor.rgb)*vec3(1.42,.58,.21)
                      +quayRain*lit.y*(bank?vec3(1.28,.54,.19):vec3(1.06,.43,.12));
       }
      }
      #include <opaque_fragment>`);
   };
   m.customProgramCacheKey=()=>key+(isPaving?'/quay-flagstones':'/quay-lamp');
   m.needsUpdate=true;
  }
 }
};
