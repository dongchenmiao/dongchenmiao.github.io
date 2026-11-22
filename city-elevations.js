// Paint the shadow shapes that belong to the *modelled* cornices, balcony slabs
// and sills. This mask is a front and side elevation, not a repeating texture.
(() => {
  // Cut the exposed arrises into the stone itself. The gate receives close
  // three-quarter views where a painted line cannot change the silhouette.
  function dressGate(T,builder){
    const stones=new Set(['#c6cabd','#9da99e','#d4d7c9','#d1d6c7']);
    const originalBox=builder.box;
    builder.box=function(w,h,d,x,y,z,color,options){
      if(!stones.has(color))return originalBox.call(this,w,h,d,x,y,z,color,options);
      const block=originalBox.call(this,w,h,d,x,y,z,color,{...options,outline:false});
      const vertices=[],indices=[],uvs=[];
      const baseBevel=Math.min(w*.085,h*.18,d*.077);
      const joint=Math.min(h*.13,.025);
      const sections=h>1?[-h/2,-h/2+joint,-h*.34,h*.31,h/2-joint,h/2]:
        [-h/2,-h/2+joint,h/2-joint,h/2];
      const ring=(level)=>{
        const edge=level===0||level===sections.length-1;
        const rx=w/2-(edge?joint*.64:0),rz=d/2-(edge?joint*.64:0);
        const cuts=[0,1,2,3].map(i=>{
          const chisel=.67+.29*Math.sin(x*3.34+i*4.1+y);
          // Feet weather from splashing and contact, while the sheltered upper
          // portion retains a narrow edge. Worn corners differ on each pier.
          const foot=h>1 && level<3 ? .72+.68*Math.cos(x*2.9+i*2.1)*Math.cos(level) : 0;
          return baseBevel*(chisel+foot);
        });
        const [a,b,c,e]=cuts;
        return [[-rx+a,rz],[rx-b,rz],[rx,rz-b],[rx,-rz+c],
                [rx-c,-rz],[-rx+e,-rz],[-rx,-rz+e],[-rx,rz-a]];
      };
      const rings=sections.map((_,level)=>ring(level));
      for(let s=0;s<8;s++){
        const start=vertices.length/3,next=(s+1)%8;
        for(let k=0;k<sections.length;k++){
          for(const [u,corner] of [[0,s],[1,next]]){
            const [px,pz]=rings[k][corner];vertices.push(px,sections[k],pz);
            uvs.push(u,(sections[k]+h/2)/h);
          }
          if(k){const a=start+2*(k-1);indices.push(a,a+1,a+2,a+1,a+3,a+2);}
        }
      }
      for(const top of [false,true]){
        const k=top?sections.length-1:0,head=vertices.length/3;
        for(const [px,pz] of rings[k]){vertices.push(px,sections[k],pz);uvs.push(px/w+.5,pz/d+.5);}
        for(let i=1;i<7;i++)indices.push(head,head+(top?i:i+1),head+(top?i+1:i));
      }
      const stone=new T.BufferGeometry();
      stone.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      stone.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
      stone.setIndex(indices);stone.computeVertexNormals();
      block.geometry=stone;block.scale.set(1,1,1);
      return block;
    };
  }

  // The front of the hall is recessed behind the porch supports. Each bracket
  // steps away from the wall to carry the projecting timber under the hip roof.
  function templePorch(T,group,origin){
    const positions=[],normals=[],colors=[];
    const cube=new T.BoxGeometry(1,1,1).toNonIndexed();
    const bracket=new T.Shape();
    [[-.25,.12],[-.25,.055],[-.17,.055],[-.12,0],[.12,0],[.17,.055],[.25,.055],[.25,.12]]
      .forEach(([x,y],i)=>i?bracket.lineTo(x,y):bracket.moveTo(x,y));
    bracket.closePath();
    const arm=new T.ExtrudeGeometry(bracket,{depth:.15,bevelEnabled:false});
    const tint=new T.Color();
    function place(geo,x,y,z,w,h,d,color,across=false){
      tint.set(color);
      const pos=geo.getAttribute('position'),norm=geo.getAttribute('normal');
      for(let i=0;i<pos.count;i++){
        const px=pos.getX(i)*w,py=pos.getY(i)*h,pz=pos.getZ(i)*d;
        positions.push(x+(across?pz:px),y+py,z+(across?-px:pz));
        normals.push(across?norm.getZ(i):norm.getX(i),norm.getY(i),across?-norm.getX(i):norm.getZ(i));
        colors.push(tint.r,tint.g,tint.b);
      }
    }
    const timber=['#92553d','#854b36','#935840','#81503a'];
    for(let i=0;i<8;i++){
      const x=-3.5+i;
      place(cube,x,1.68,3.62,.24,.17,.25,'#817970');
      place(cube,x,2.28,3.62,.14,1.08,.15,timber[i%4]);
      place(cube,x,2.84,3.62,.23,.09,.24,'#603e32');
      place(arm,x-.075,2.88,3.63,1.09,1,1,'#925c43',true);
      place(arm,x,2.97,3.70,.96,.80,1,'#9c6749');
      place(cube,x,3.04,3.73,.72,.085,.14,'#593f37');
    }
    place(cube,0,3.035,3.86,8.96,.084,.105,'#543d36');
    for(const x of [-1.38,1.38]){
      place(arm,x-.055,2.23,4.50,.86,.75,.77,'#975f40',true);
      place(arm,x,2.30,4.53,.92,.85,1,'#80583f');
    }
    cube.dispose();arm.dispose();
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const porch=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
    porch.name='jiming-porch-timber';porch.position.copy(origin);porch.scale.setScalar(1.4);
    porch.castShadow=porch.receiveShadow=true;group.add(porch);
  }

  function drawElevation(T, campus) {
    const sheet=document.createElement('canvas');
    sheet.width=1024; sheet.height=512;
    const ctx=sheet.getContext('2d');
    const halfWidth=campus?6.5:6, height=campus?7.5:4.6;
    ctx.fillStyle='#000';ctx.fillRect(0,0,sheet.width,sheet.height);
    let seed=campus?381:157;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Red = cool pigment settling under masonry; green = lime caught on the
    // exposed face; blue = ochre weathering along the foot of the wall.
    function wash(x0,x1,y,depth,ink,power) {
      if(x1<=x0)return;
      const fade=ctx.createLinearGradient(0,y,0,y-depth);
      fade.addColorStop(0,`rgba(${ink},${power})`);
      fade.addColorStop(.46,`rgba(${ink},${power*.63})`);
      fade.addColorStop(1,`rgba(${ink},0)`);
      ctx.fillStyle=fade;
      ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);
      // A broken, tapered lower edge rather than a perfectly horizontal decal.
      for(let i=12;i>=0;i--){
        const t=i/12, taper=.68+.27*Math.sin(Math.PI*t);
        ctx.lineTo(x0+t*(x1-x0),y-depth*taper*(.77+.34*random()));
      }
      ctx.closePath();ctx.fill();
    }
    function jambStreak(x,y,width,drop){
      ctx.fillStyle='rgba(255,0,0,.36)';ctx.beginPath();
      ctx.moveTo(x-width,y);ctx.lineTo(x+width,y);
      ctx.quadraticCurveTo(x+width*.55,y-drop*.39,x-width*.3,y-drop);
      ctx.quadraticCurveTo(x-width*.4,y-drop*.48,x-width,y);ctx.fill();
    }
    function lime(x,y,len,span){
      ctx.fillStyle='rgba(0,255,0,.46)';
      for(let i=0;i<8;i++){
        const offset=random()*span,start=x+random()*.2*len,stop=x+len*(.60+.35*random());
        ctx.beginPath();ctx.moveTo(start,y+offset);
        ctx.quadraticCurveTo((start+stop)/2,y+offset+.016,stop,y+offset-.004);
        ctx.lineTo(stop-len*.12,y+offset+.018);
        ctx.closePath();ctx.fill();
      }
    }
    for(let side=0;side<2;side++){
      ctx.save();ctx.beginPath();ctx.rect(side*512,0,512,512);ctx.clip();
      ctx.translate(side*512+256,512);ctx.scale(256/halfWidth,-512/height);
      ctx.globalCompositeOperation='lighter';
      if(campus && !side){
        for(const x of [-3.75,3.75]){
          const l=x-2.47, r=x+2.47;
          wash(l,r,2.56,.35,'255,0,0',.94);
          wash(l,r,1.345,.17,'255,0,0',.72);
          wash(l,r,.48,.25,'0,0,255',.7);lime(l+.20,1.43,2.5,.07);
        }
        for(const x of [-5.75,-4.78,-3.81,-2.84,-1.87,1.87,2.84,3.81,4.78,5.75]){
          for(const y of [.88,2.0]){
            const sill=y-.435;wash(x-.35,x+.35,sill,.19,'255,0,0',.85);
            jambStreak(x-.21,sill,.034,.15+random()*.16);
            jambStreak(x+.23,sill,.018,.12+random()*.15);
          }
        }
        for(const [y,w,drop] of [[6.14,2.3,.44],[5.115,1.95,.48],[1.52,1.85,.37]]){
          wash(-w/2,w/2,y,drop,'255,0,0',.94);
        }
        for(const y of [3.18,4.28]){wash(-.32,.32,y,.26,'255,0,0',.85);jambStreak(.2,y,.027,.29);}
        lime(-.88,4.89,.72,.14);lime(.29,3.23,.63,.19);
      }else if(campus){
        wash(-2.01,2.01,2.56,.36,'255,0,0',.9);
        wash(-2.13,2.23,6.12,.50,'255,0,0',.9);
        for(const z of [-1.25,0,1.25])for(const y of [.49,1.61])wash(z-.34,z+.34,y,.21,'255,0,0',.8);
      }else if(!side){
        // The stair interrupts the low forewall. Each wing has its own drip edge.
        for(const center of [-3.6,3.6]){
          wash(center-1.85,center+1.85,1.69,.34,'255,0,0',1);
          wash(center-1.85,center+1.85,.98,.30,'0,0,255',.75);
          lime(center-1.53,1.18,2.28,.14);
          jambStreak(center-1.68,1.66,.073,.53);jambStreak(center+.76,1.66,.044,.39);
        }
        wash(-4.1,4.1,3.115,.42,'255,0,0',.96);
        for(let x=-3;x<=3;x++)wash(x-.34,x+.34,1.72,.18,'255,0,0',.69);
      }else{
        wash(-4.03,4.03,2.61,.41,'255,0,0',1);
        wash(-3.98,4.02,1.50,.28,'0,0,255',.78);
        for(const z of [-3.4,-.65,2.8])jambStreak(z,2.6,.052,.58);
        lime(-2.8,1.94,2.84,.12);
      }
      ctx.restore();
    }
    const texture=new T.CanvasTexture(sheet);texture.anisotropy=4;
    texture.name=campus?'North Building sill washes':'Jiming lime and eave washes';
    return {texture,halfWidth,height};
  }

  // Break the rows of equally bright rails and tile ribs back into the roof
  // mass. Only exposed patches of glaze and stone carry the glancing light.
  function dressTrim(material,kind,campus,origin,scene){
    const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
    const treatment={
      roof:`float slopeShade=smoothstep(-.08,.73,face.y);
        diffuseColor.rgb*=mix(vec3(.62,.75,.89),vec3(.94,.98,1.),slopeShade);
        diffuseColor.rgb+=vec3(.020,.012,.005)*catchLight*max(.22,face.y);`,
      rib:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.041,.055,.063),.86);
        diffuseColor.rgb+=vec3(.16,.092,.036)*catchLight;
        diffuseColor.rgb*=mix(vec3(.68,.76,.87),vec3(1.),litSide);`,
      trim:`float downward=1.-smoothstep(-.79,.2,face.y);
        float castWash=${campus?
          `max(1.-smoothstep(.01,.72,abs(ep.y-2.61)),.5*(1.-smoothstep(.02,.55,abs(ep.y-5.17))))`:
          `1.-smoothstep(.01,.97,abs(ep.y-2.40))`};
        diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.69,.76),max(downward,castWash*(1.-litSide)*.68));
        diffuseColor.rgb+=vec3(.077,.044,.017)*catchLight*smoothstep(-.2,.55,face.y);`,
      ochre:`// The long roof shades openings, plaster and lintels together.
        float distanceBelow=3.13-ep.y+(ep.x*.06);
        float portico=step(.43,ep.z)*(1.-smoothstep(3.7,4.18,ep.z))*(1.-smoothstep(4.08,4.29,abs(ep.x)));
        float galleryShadow=(1.-smoothstep(.18,1.32,distanceBelow))*portico*step(1.5,ep.y);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.53,.62),galleryShadow);
        diffuseColor.rgb+=vec3(.048,.024,.008)*catchLight*(1.-galleryShadow);`,
      pagoda:`float storey=fract((ep.y-2.)/1.06);
        float shadow=smoothstep(.22,.71,storey);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.39,.50,.63),shadow*.88);
        diffuseColor.rgb+=vec3(.052,.025,.008)*catchLight*(1.-shadow);`,
      screen:`float bay=floor(ep.x+.5);
        vec2 paper=vec2((ep.x-bay)/.60+.5,(ep.y-1.72)/1.06);
        vec2 sticks=abs(fract(paper*vec2(4.,4.)+.5)-.5);
        vec2 aa=max(fwidth(paper)*vec2(4.,4.),vec2(.015));
        vec2 lattice=1.-smoothstep(vec2(.045,.046),vec2(.045,.046)+aa,sticks);
        float wood=max(max(lattice.x,lattice.y),1.-smoothstep(.025,.07,min(paper.y,1.-paper.y)));
        wood=max(wood,1.-smoothstep(.008,.028,abs(paper.y-.72)));
        float lamp=exp(-.5*pow((bay-1.55)/.93,2.))+.45*exp(-.5*pow((bay+2.3)/.55,2.));
        float glow=lamp*mix(.76,1.,sin(paper.y*2.67+paper.x*.65))*(1.-.88*edgeDaylight);
        vec3 screenPaper=mix(vec3(.23,.264,.21),vec3(.92,.48,.135),glow);
        float reveal=smoothstep(.04,.14,paper.y)*(1.-smoothstep(.82,1.,paper.y)*.56);
        diffuseColor.rgb=mix(diffuseColor.rgb,screenPaper,.88*reveal*(1.-wood)*step(3.49,ep.z));`,
      window:`float top=ep.y>2.70?.325:.39;
        float center=ep.y>2.70?(ep.y>4.15?4.65:3.55):(ep.y>1.35?2.0:.88);
        float lintelShadow=1.-smoothstep(.015,.32,center+top-ep.y);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.62,.75),lintelShadow);
        float glow=1.-smoothstep(.19,.47,min(length((ep.xy-vec2(-3.81,.88))*vec2(1.,.8)),length((ep.xy-vec2(1.87,2.))*vec2(1.,.8))));
        diffuseColor.rgb+=vec3(.25,.108,.034)*glow*(1.-edgeDaylight)*(1.-.70*lintelShadow)*step(1.4,ep.z);`
    }[kind];
    material.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.edgeOrigin={value:origin};
      shader.uniforms.edgeDaylight={get value(){return scene.userData.weatherTransition?.daylight||0;}};
      shader.vertexShader='varying vec3 vTrimPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvTrimPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 vTrimPoint;uniform vec3 edgeOrigin;uniform float edgeDaylight;\n'+
        shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        {vec3 ep=(vTrimPoint-edgeOrigin)/${campus?'2.0':'1.4'};
        vec3 face=normalize(cross(dFdx(vTrimPoint),dFdy(vTrimPoint)));
        vec3 keyDir=normalize(vec3(-1.,.33,.42));
        #if NUM_DIR_LIGHTS > 0
          keyDir=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
        #endif
        float litSide=smoothstep(-.18,.78,dot(keyDir,face));
        float longMark=sin(ep.x*2.73+ep.z*1.27+ep.y*.65)+.58*sin(ep.x*6.13-ep.z*3.21+ep.y*2.64);
        float catchLight=litSide*smoothstep(.21,1.17,longMark);
        ${treatment}}`);
    };
    material.customProgramCacheKey=()=>key+'/selective-edges/'+(campus?'north/':'temple/')+kind;
    material.needsUpdate=true;
  }

  function mount(T,scene){
    const density={value:1};
    for(const campus of [true,false]){
      const name=campus?'nanjing-university':'jiming-temple';
      const group=scene.getObjectByName(name);if(!group)continue;
      const origin=campus?new T.Vector3(-11,0,-33):new T.Vector3(16,0,-23.5);
      const trimColors=campus?{
        roof:['455957'],rib:['748078','7c8980'],window:['2e484d'],
        trim:['b8b8a8','a4a99a','879e91','d4d7c9','d1d6c7']
      }:{
        roof:['3d5058','3e525b','3f5259','40545b','3e535d'],rib:['617176','4c6169','697a70'],
        trim:['3f535b','42565c'],ochre:['c29b43','b5a06c','a97b38'],screen:['564737'],pagoda:['956449']
      };
      const byPaint=new Map(Object.entries(trimColors).flatMap(([kind,colors])=>colors.map(color=>[color,kind])));
      const trimmed=new Set();
      if(!campus)templePorch(T,group,origin);
      const colors=new Set(campus
        ? ['91938a','b8b8a8','a4a99a','677b76','6c7f76','b2ac8f']
        : ['c29b43','c5a149','c29c43','c69f49','bfa054']);
      const materials=new Set();
      group.traverse(mesh=>{
        // Default box-edge wireframes duplicate the stonework's silhouette
        // and ink over all of its sheltered joints.
        if(mesh.isLineSegments){mesh.visible=false;return;}
        for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
          if(!m?.color||m.map)continue;
          const hex=m.color.getHexString(),kind=byPaint.get(hex);
          if(kind&&!trimmed.has(m)){dressTrim(m,kind,campus,origin,scene);trimmed.add(m);}
          if(colors.has(hex))materials.add(m);
        }
      });
      if(!materials.size)continue;
      const plate=drawElevation(T,campus);
      for(const m of materials){
        const oldCompile=m.onBeforeCompile,oldKey=m.customProgramCacheKey();
        m.onBeforeCompile=function(shader,renderer){
          oldCompile.call(this,shader,renderer);
          shader.uniforms.elevationPlate={value:plate.texture};
          shader.uniforms.elevationOrigin={value:origin};
          shader.uniforms.elevationDensity=density;
          if(!campus)shader.uniforms.winterWash={get value(){return scene.userData.weatherTransition?.snowfall||0;}};
          shader.vertexShader='varying vec3 elevationPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\nelevationPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
          shader.fragmentShader=(campus?'':'uniform float winterWash;\n')+'uniform sampler2D elevationPlate;uniform vec3 elevationOrigin;uniform float elevationDensity;varying vec3 elevationPoint;\n'+
            shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
             {vec3 ep=(elevationPoint-elevationOrigin)/${campus?'2.0':'1.4'};
             vec3 plane=abs(normalize(cross(dFdx(ep),dFdy(ep))));
             float side=step(plane.z,plane.x);
             float widthCoord=mix(ep.x,ep.z,side);
             vec2 elevUV=vec2((widthCoord/${(plate.halfWidth*2).toFixed(1)}+.5+side)*.5,ep.y/${plate.height.toFixed(1)});
             vec3 strokes=texture2D(elevationPlate,elevUV).rgb;
             float onWall=smoothstep(.75,.97,max(plane.x,plane.z));
             strokes*=onWall*elevationDensity;
             diffuseColor.rgb*=mix(vec3(1.),${campus?'vec3(.54,.65,.72)':'vec3(.56,.52,.45)'},strokes.r);
             diffuseColor.rgb*=mix(vec3(1.),vec3(.69,.72,.58),strokes.b*.82);
             diffuseColor.rgb+=${campus?'vec3(.13,.112,.078)':'vec3(.16,.11,.036)'}*strokes.g;
             ${campus?'':`// Snow cover returns diffuse blue-grey light onto the ochre limewash.
               // Keep its local colour, quieter in the open court than under the eaves.
               float value=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
               float snowLift=winterWash*(.43-.14*strokes.r)*onWall;
               diffuseColor.rgb=mix(diffuseColor.rgb,vec3(value*.93,value,value*1.06),snowLift);`}
            }`);
        };
        m.customProgramCacheKey=()=>oldKey+'/architectural-wash/'+name;
        m.needsUpdate=true;
      }
    }
  }
  window.itongElevations={mount,dressGate};
})();
