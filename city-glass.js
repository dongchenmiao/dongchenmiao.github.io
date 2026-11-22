// Reflect the painted sky on the real panes. The material stays transparent so
// furniture, both sliding door leaves and the clear view inside still work.
window.itongCityGlass = {
  mount(T, scene) {
    const sky=window.itongSurfacePalette.load(T).sky;
    const skyReady={get value(){return sky.image?.width>0 ? 1 : 0;}};
    const daylight={get value(){return scene.userData.weatherTransition?.daylight ?? 0;}};
    const snowfall={get value(){return scene.userData.weatherTransition?.snowfall ?? 0;}};
    const panes=new Set();
    const paper=new Set();
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
        if(material.userData.exteriorGlazing)panes.add(material);
        if(material.userData.windowPaper)paper.add(material);
      }
    });
    for(const material of paper){
      const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
      material.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        shader.uniforms.paperDay=daylight;
        shader.vertexShader='varying vec2 vPaper;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPaper=uv;');
        shader.fragmentShader='varying vec2 vPaper;uniform float paperDay;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          // Light diffuses out from a sheltered lamp. The top rail and roller
          // shade the margins; the paper stays matte in daylight.
          vec2 paperOffset=(vPaper-vec2(.57,.34))*vec2(1.26,1.);
          float pool=exp(-4.6*dot(paperOffset,paperOffset));
          float crease=.5+.5*sin(vPaper.x*39.+.4*sin(vPaper.y*8.));
          float sill=smoothstep(.0,.12,vPaper.y)*(1.-.53*smoothstep(.78,1.,vPaper.y));
          totalEmissiveRadiance*=mix(vec3(.39,.32,.28),vec3(1.48,1.14,.89),pool)*sill*(.92+.08*crease)*(1.-.96*paperDay);
          `);
      };
      material.customProgramCacheKey=()=>key+'/window-paper';material.needsUpdate=true;
    }
    for(const material of panes){
      const previous=material.onBeforeCompile;
      const key=material.customProgramCacheKey();
      material.onBeforeCompile=function(shader,renderer){
        previous.call(this,shader,renderer);
        shader.uniforms.glassSky={value:sky};
        shader.uniforms.glassSkyReady=skyReady;
        shader.uniforms.glassDay=daylight;
        shader.uniforms.glassSnow=snowfall;
        shader.uniforms.serviceTint={value:material.userData.exteriorGlazing==='service' ? .12 : 0};
        shader.fragmentShader=`uniform sampler2D glassSky;
          uniform float glassSkyReady,glassDay,glassSnow,serviceTint;
          `+shader.fragmentShader.replace('#include <opaque_fragment>',`
          // normal and vViewPosition are both in view space (including backfaces).
          vec3 sight=normalize(vViewPosition);
          vec3 reflected=inverseTransformDirection(reflect(-sight,normal),viewMatrix);
          float h=clamp(reflected.y,0.,1.);
          vec2 skyUV=vec2(fract(.76+atan(reflected.z,reflected.x)/6.2831853),
                         clamp(.10+1.56*asin(h),.012,.985));
          vec3 cloud=texture2D(glassSky,skyUV,1.).rgb;
          vec3 clearSky=mix(vec3(.50,.69,.74),vec3(.20,.47,.72),smoothstep(0.,.65,h));
          vec3 winterSky=mix(vec3(.26,.32,.37),vec3(.07,.12,.19),smoothstep(0.,.65,h));
          cloud=mix(vec3(.25,.27,.32),cloud,glassSkyReady);
          cloud=mix(mix(cloud,clearSky,glassDay),winterSky,glassSnow);
          float air=smoothstep(-.035,.16,reflected.y);
          float glancing=pow(1.-clamp(dot(sight,normal),0.,1.),2.5);
          outgoingLight=mix(vec3(.085,.125,.12),cloud,.97*air);
          diffuseColor.a=mix(.045,.145,air)+glancing*(.10+.32*air)+serviceTint;
          #include <opaque_fragment>`);
      };
      material.forceSinglePass=true;
      material.customProgramCacheKey=()=>key+'/hankou-glazing-r1';
      material.needsUpdate=true;
    }
  }
};
