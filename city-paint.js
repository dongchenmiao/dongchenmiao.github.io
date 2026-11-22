/* Object-space pigments and cel lighting for the buildings and trees on Hankou Road. */
(() => {
  'use strict';

  // These swatches identify the existing model materials. Tinting in the shader
  // leaves the underlying dry, wet and seasonal colors available to the scene.
  const swatches = {
    plaster: {
      '8b9188': '#d5bba1', '829592': '#94b8ac', 'a0927e': '#d1a282',
      '7c8d96': '#a1aac8', '62777c': '#a9a4b1', '51676e': '#65768c',
      '5e7275': '#879399', '91938a': '#b6b2a4', 'b8b8a8': '#d2cab0'
    },
    tile: { '455957': '#425d68', '3f535b': '#465970', '52696b': '#556e73' },
    enamel: { '304c55': '#396968', '43646a': '#659c96', '263d49': '#344752' },
    canvas: { '426963': '#477a72', '728982': '#a06250' },
    foliage: { '718e78': '#51856c', '879f7e': '#91ab70', '6c7c66': '#63805f' }
  };
  const swatchByColor = new Map();
  for (const [kind, colors] of Object.entries(swatches)) {
    for (const [from, to] of Object.entries(colors)) swatchByColor.set(from, {kind, to});
  }

  // The red channel is a tiled dry-brush wash. Green is a separate foliage
  // plate. Both are painted once, mipmapped and subsequently sampled in local
  // street coordinates, so the marks hold still while the camera orbits.
  function makeBrushPlate(THREE) {
    const canvas = document.createElement('canvas');
    const size = canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgb(124,100,0)';
    ctx.fillRect(0, 0, size, size);
    let seed = 22;
    const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    const periodic = (draw) => {
      for (const dx of [-size, 0, size]) {
        for (const dy of [-size, 0, size]) {
          ctx.save();
          ctx.translate(dx, dy);
          draw();
          ctx.restore();
        }
      }
    };
    for (let i = 0; i < 230; i++) {
      const x = random() * size, y = random() * size;
      const length = 5 + random() * 37, depth = 0.8 + random() * 4;
      const pigment = Math.round(72 + random() * 113);
      ctx.fillStyle = 'rgba(' + pigment + ',100,0,0.75)';
      periodic(() => {
        ctx.beginPath();
        ctx.moveTo(x - length, y);
        ctx.quadraticCurveTo(x - length * .25, y - depth, x + length, y - depth * 1.2);
        ctx.quadraticCurveTo(x + length * .5, y + depth * .55, x - length, y);
        ctx.fill();
      });
    }
    const base = ctx.getImageData(0, 0, size, size);
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      const cx = random() * size, cy = random() * size;
      const radius = 5 + random() * 10;
      const leaf = Math.round(55 + random() * 177);
      ctx.fillStyle = 'rgb(' + [leaf, leaf, leaf].join(',') + ')';
      periodic(() => {
        ctx.beginPath();
        ctx.moveTo(cx - radius, cy + radius * .4);
        ctx.quadraticCurveTo(cx - radius * .8, cy - radius * .1, cx - radius * .2, cy - radius * .16);
        ctx.quadraticCurveTo(cx, cy - radius * .7, cx + radius * .35, cy - radius * .3);
        ctx.quadraticCurveTo(cx + radius * .7, cy - radius * .5, cx + radius, cy - radius * .28);
        ctx.quadraticCurveTo(cx + radius * .6, cy + radius * .52, cx - radius, cy + radius * .4);
        ctx.fill();
      });
    }
    const foliage = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < base.data.length; i += 4) base.data[i + 1] = foliage.data[i];
    ctx.putImageData(base, 0, 0);
    const plate = new THREE.CanvasTexture(canvas);
    plate.name = 'Hankou wall brush and plane-tree leaves';
    plate.wrapS = plate.wrapT = THREE.RepeatWrapping;
    return plate;
  }

  function shadeSurface(kind) {
    const brush = kind === 'foliage' ? `
      streetUV = vec2(vStreetPosition.x*.79 + vStreetPosition.z*.61,
                      vStreetPosition.y + vStreetPosition.z*.23);
      float foliagePatch = texture2D(streetBrushPlate, streetUV * .93).g;
      float leafTips = smoothstep(.40,.78,foliagePatch + streetFacing*.23);
      streetPigment *= mix(vec3(.64,.76,.84),vec3(1.13,1.18,.90),leafTips);
      streetFacing += (foliagePatch-.48)*.16;` : `
      float wallWash = texture2D(streetBrushPlate, streetUV * .42).r - .49;
      streetPigment *= 1.0 + wallWash * .64;`;
    const stripe = kind === 'canvas' ? `
      // Wide screen-printed stripes on the bookshop and residential door awnings.
      float awningWave = cos(vStreetPosition.x * 14.);
      float stripe = smoothstep(-.42,.34,awningWave);
      stripe = mix(stripe,.50,smoothstep(.15,1.0,fwidth(vStreetPosition.x)*2.2));
      streetPigment = mix(streetPigment,vec3(1.85,1.59,1.17),stripe*.66);` : '';
    return `
      vec3 streetNormal = inverseTransformDirection(normal, viewMatrix);
      // The two planes meet on an edge of the mesh, so brush marks don't swim.
      vec2 streetUV = abs(streetNormal.y)>.72 ? vStreetPosition.xz
          : vec2(vStreetPosition.x + vStreetPosition.z, vStreetPosition.y);
      float streetFacing = streetNormal.y;
      #if NUM_DIR_LIGHTS > 0
        streetFacing=dot(normal,directionalLights[0].direction);
      #endif
      vec3 streetPigment = streetTint;
      ${brush}
      ${stripe}
      float softEdge = max(.065,fwidth(streetFacing)*1.5);
      float halfTone = smoothstep(-.08-softEdge,-.08+softEdge,streetFacing);
      float sunTone = smoothstep(.55-softEdge,.55+softEdge,streetFacing);
      vec3 shadowInk = mix(vec3(.64,.73,1.06),vec3(.72,.80,.92),streetDaylight);
      vec3 lightInk = mix(vec3(1.20,1.065,.90),vec3(1.16,1.065,.94),streetDaylight);
      // Cold overcast light flattens the warm sun-facing band. Keep the
      // material pigment, so old red brick stays distinct from grey plaster.
      shadowInk=mix(shadowInk,vec3(.81,.87,.96),streetSnow);
      lightInk=mix(lightInk,vec3(1.01,1.035,1.07),streetSnow);
      vec3 cel = mix(shadowInk,vec3(.94,.96,.98),halfTone);
      cel = mix(cel,lightInk,sunTone);
      // Only the diffuse component receives pigment. Local lamp emissions,
      // reflections, specular highlights, and real cast shadows retain their light.
      vec3 streetDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
      outgoingLight = max(vec3(0.), outgoingLight + streetDiffuse*(streetPigment*cel-1.));
      #include <opaque_fragment>`;
  }

  // Broad underpaint carries the crown at distance. Broken groups of plane-tree
  // leaves cut the rim of each spray; small subordinate strokes sit inside it.
  function leafSprayAtlas(THREE,random) {
    const tile=256, canvas=document.createElement('canvas');
    canvas.width=tile*4;canvas.height=tile;
    const c=canvas.getContext('2d');
    function dab(x,y,rx,ry,angle,ink){
      c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=ink;
      c.beginPath();c.moveTo(-rx,0);
      c.bezierCurveTo(-rx*.48,-ry*1.03,rx*.40,-ry*.94,rx,0);
      c.bezierCurveTo(rx*.46,ry*.43,-rx*.34,ry*1.30,-rx,0);c.fill();c.restore();
    }
    for(let i=0;i<4;i++){
      c.save();c.translate(i*tile,0);
      const patches=[];
      for(let j=0;j<13;j++){
        const a=j*2.39996,r=Math.sqrt(j/13),x=125+Math.cos(a)*r*(68+13*random()),
              y=131+Math.sin(a)*r*(53+14*random())-Math.max(0,x-120)*.11;
        const w=22+14*random(),h=14+10*random();
        patches.push({x,y,w,h});
        // Broad strokes overlap. Resist filling the perimeter with lone dots.
        dab(x,y,w*1.02,h,random()*.43-.23,'#b8c2b5');
        for(let e=0;e<13;e++){
          const t=e*2.4,radius=.69+.45*random(),dx=Math.cos(t)*w*radius,dy=Math.sin(t)*h*radius;
          dab(x+dx,y+dy,5+8*random(),3+4*random(),.87*Math.sin(t),'#b9beaf');
        }
      }
      // On the outline the last few blades separate into small tapered fingers.
      // Thick bases prevent disconnected leaves from vanishing in distant mips.
      for(const {x,y,w,h} of patches.slice(7)){
        const a=Math.atan2(y-130,x-125),dx=Math.cos(a),dy=Math.sin(a);
        const ox=x+dx*.89*w,oy=y+dy*.88*h;
        for(let n=0;n<4;n++){
          const spread=(n-1.5)*.32,turn=a+spread;
          dab(ox+Math.cos(turn)*9,oy+Math.sin(turn)*7,12+random()*6,2.8+random()*1.9,turn,'#abb7a8');
        }
      }
      for(const {x,y,w,h} of patches){
        const sun=.35+(130-y)/178;
        dab(x-w*.11,y-h*.17,w*.62,h*.43,-.20,sun>.4?'#d7d7ba':'#b5c1b0');
        for(let k=0;k<23;k++){
          const a=k*2.39996,r=Math.sqrt(random()),px=x+Math.cos(a)*r*w,py=y+Math.sin(a)*r*h;
          const lit=random()+sun*.54+(y-py)*.021;
          const ink=lit>1.14?'#e7e1bd':lit>.86?'#d8d9bd':lit>.51?'#c4ccb9':'#a6b3aa';
          dab(px,py,2.4+7*random(),1.6+3.6*random(),.84*Math.sin(a)-.25,ink);
        }
      }
      c.restore();
    }
    const map=new THREE.CanvasTexture(canvas);map.name='Painted plane tree · four leaf sprays';
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
  }

  function paintTreeCrowns(THREE, scene, crowns) {
    if (!crowns) return 0;
    const trees=(scene.userData.clearanceVolumes||[]).filter(v=>/^tree-(?:infill-)?\d+$/.test(v.owner))
      .map(v=>({x:(v.min[0]+v.max[0])/2,z:(v.min[2]+v.max[2])/2,y:2.48}));
    for(const {x,z} of scene.userData.publicRealm?.trees||[])trees.push({x,z,y:2.86});
    const sources=crowns.children.filter(mesh=>mesh.isMesh&&mesh.material?.color);
    if(!trees.length||!sources.length)return 0;
    let seed=199041;
    const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const map=leafSprayAtlas(THREE,random);
    const material=sources[0].material,oldDepth=sources[0].customDepthMaterial;
    // Reusing the seasonal material preserves rain-to-snow opacity. The same
    // alpha mask and seasonal depth program are shared by color and shadow.
    material.color.set('#ffffff');material.map=map;material.alphaTest=.34;material.side=THREE.DoubleSide;
    material.forceSinglePass=true;
    const depth=oldDepth.clone();depth.map=map;depth.alphaTest=.34;depth.side=THREE.DoubleSide;
    depth.onBeforeCompile=oldDepth.onBeforeCompile;depth.customProgramCacheKey=oldDepth.customProgramCacheKey;
    const prior=material.onBeforeCompile, key=material.customProgramCacheKey();
    material.onBeforeCompile=function(shader,renderer){
      prior.call(this,shader,renderer);
      shader.uniforms.leafDay={get value(){return scene.userData.weatherTransition?.daylight||0;}};
      shader.vertexShader='varying float leafyHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleafyHeight=uv.y;');
      shader.fragmentShader='varying float leafyHeight;uniform float leafDay;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`// Shared crown lighting keeps edge-on cards from turning into black strips.
        vec3 shelter=mix(vec3(.66,.77,.99),vec3(1.02,1.,.93),smoothstep(.14,.83,leafyHeight));
        vec3 bodyColor=diffuseColor.rgb*shelter*(.96+.24*leafDay);
        outgoingLight=mix(bodyColor,outgoingLight,.18+.11*leafDay);
        #include <opaque_fragment>`);
    };
    material.customProgramCacheKey=()=>key+'/painted-plane-tree';material.needsUpdate=true;
    sources.forEach(mesh=>{mesh.visible=false});
    const groups=[[],[],[],[]], ink=new THREE.Color('#354c47'), sage=new THREE.Color('#788662'),gold=new THREE.Color('#b4a366');
    trees.forEach(tree=>{
      const phase=random()*Math.PI*2, bend=.14*random();
      // Choose density against the entire fixed track; crossing a range
      // boundary during a shot never makes a crown pop or turn toward the eye.
      const tourDistance=Math.min(...[[3,10],[-39,29],[-23,-9],[28,-3]].map(([x,z])=>Math.hypot(tree.x-x,tree.z-z)));
      const near=tourDistance<20,middle=tourDistance<43;
      const tiers=near?[7,8,5]:middle?[5,6,4]:[4,4,3];
      function card(x,y,z,yaw,pitch,roll,w,h,light){
        const o=new THREE.Object3D();o.position.set(x,y,z);o.rotation.set(pitch,yaw,roll,'YXZ');o.scale.set(w,h,1);o.updateMatrix();
        const k=Math.floor(random()*4), color=ink.clone().lerp(sage,Math.min(1,light*1.55));
        color.lerp(gold,Math.max(0,(light-.57)/.43));color.multiplyScalar(.91+.16*random());
        groups[k].push({matrix:o.matrix,color});
      }
      // A dark crossed heart nests the branch ends under a single canopy mass.
      for(let j=0;j<3;j++)card(tree.x,tree.y+.08,tree.z,phase+j*Math.PI/3,.16,.1*Math.sin(j),2.27,1.13,.26);
      for(let tier=0;tier<3;tier++)for(let j=0;j<tiers[tier];j++){
        // Radiate in fans from three branch tips rather than building a ball of
        // concentric rings. The gaps between two sprays expose the darker heart.
        const b=j%3, row=Math.floor(j/3), n=1+Math.floor((tiers[tier]-1-b)/3);
        const a=phase+b*Math.PI*2/3+(row-(n-1)/2)*.43+tier*.18+random()*.24;
        const dx=Math.cos(a),dz=Math.sin(a),r=[1.02,.81,.43][tier]*(.76+.32*random());
        const light=Math.min(1,Math.max(.06,.31+.22*tier+.30*(-.84*dx+.53*dz)+.10*(random()-.5)));
        const y=tree.y-.22+.31*tier+[.15,-.07,.02][b]+.13*random();
        card(tree.x+r*dx+bend*tier,y,tree.z+r*dz,Math.PI*.5-a+(random()-.5)*.66,
             -.31-.41*random(),.14*dx+(random()-.5)*.37,
             (1.42+random()*.34)*(near?1:1.12),(.87+random()*.26)*(tier===2?.86:1),light);
      }
    });
    for(let i=0;i<4;i++){
      const g=new THREE.PlaneGeometry(1,1,2,1),pos=g.attributes.position,uv=g.attributes.uv;
      for(let v=0;v<pos.count;v++){
        pos.setZ(v,.115*(1-4*pos.getX(v)**2)+pos.getY(v)*.090);
        uv.setX(v,(i+uv.getX(v))/4);
      }
      g.computeVertexNormals();
      const batch=new THREE.InstancedMesh(g,material,groups[i].length);
      for(const [j,{matrix,color}] of groups[i].entries()){batch.setMatrixAt(j,matrix);batch.setColorAt(j,color);}
      batch.name='Plane tree · layered sprays '+i;batch.castShadow=batch.receiveShadow=true;
      batch.customDepthMaterial=depth;batch.computeBoundingSphere();crowns.add(batch);
    }
    return trees.length;
  }

  function paintServiceWall(THREE, scene) {
    // Two passes of wall ink. Unprinted plaster forms the sky, arch openings,
    // roof highlights and water. The image has no rectangular backing panel.
    const canvas = document.createElement('canvas');
    canvas.width=1024;canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.lineCap='round';ctx.lineJoin='round';
    const ink='#315962',clay='#ad7058';
    const draw=(d,color,width=0) => {
      const path=new Path2D(d);
      if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);}
      else {ctx.fillStyle=color;ctx.fill(path,'evenodd');}
    };

    // Zhongshan ridges beyond the river. Gaps at the foot of each contour let
    // the bank, rather than a frame, establish the edge of the painting.
    ctx.globalAlpha=.80;
    draw('M295 118 Q346 100 375 101 Q411 96 438 76 Q451 64 466 66 Q486 67 504 80 Q526 84 553 65 Q575 45 592 47 Q612 44 631 30 Q642 23 655 30 Q677 42 696 46 Q737 48 759 64 Q784 73 804 64 Q827 50 848 55 Q878 58 902 83 Q930 103 970 110',clay,4);
    draw('M355 122 Q400 111 422 108 Q454 103 475 86 Q486 79 500 86 M503 93 Q534 93 566 71 Q599 64 623 47 M636 42 Q651 40 673 51 M723 64 Q747 66 762 77 M804 78 Q829 63 852 68 Q870 70 887 84',clay,1.8);
    draw('M509 125 Q550 106 581 100 Q603 96 626 81 Q649 67 666 72 Q690 80 707 74 Q733 66 749 71 M781 100 Q810 84 838 87 Q871 90 903 110 L938 119',ink,2.8);

    // Low riverside dwellings with upturned tiled eaves, open doors and a line
    // of pilings. Minor changes of pitch give the quay a handmade silhouette.
    const house=(x,y,w,h) => {
      ctx.save();ctx.translate(x,y);ctx.scale(w/75,h/39);
      draw('M0 3 Q9 6 16 1 L28 -12 L54 -11 Q60 0 75 3 L69 7 L10 7 Z',ink);
      draw('M12 9L12 31M25 10L25 31M58 10L58 31M68 9L68 31M9 32L71 32',ink,2.2);
      draw('M32 13H44V30H32Z',clay);
      draw('M48 13H55V20H48Z',ink);
      ctx.restore();
    };
    ctx.globalAlpha=.90;
    house(332,123,70,35);house(405,116,88,43);house(490,125,60,32);
    house(744,124,68,33);house(810,121,81,37);
    draw('M315 163 Q437 160 521 163 L564 160 M697 162 Q773 158 898 160',ink,3.8);
    // A pagoda crest sits on the foothill and stays below the clerestory.
    ctx.save();ctx.translate(705,55);
    draw('M0 -15V2',ink,2);
    for(let j=0;j<5;j++){
      const width=8+j*3.7, y=j*12;
      draw('M'+(-width)+' '+(y+5)+' Q'+(-width*.45)+' '+(y+3)+' 0 '+(y-2)+' Q'+(width*.55)+' '+(y+4)+' '+width+' '+(y+5)+' L'+(width-4)+' '+(y+8)+' H'+(-width+4)+' Z',ink);
      draw('M'+(-width*.48)+' '+(y+9)+'v6 M'+(width*.48)+' '+(y+9)+'v6',clay,2.4);
    }
    ctx.restore();

    // A continuous bridge deck with three arch cuts rising from the river.
    ctx.globalAlpha=.98;
    draw('M43 159 Q109 157 168 132 Q232 105 294 129 Q330 144 386 148 L386 163 L358 165 Q350 145 334 143 Q315 141 310 166 L288 167 Q277 128 252 127 Q221 126 206 168 L180 169 Q167 145 147 146 Q127 146 112 169 L46 169Z',ink);
    draw('M41 152 Q117 149 171 125 Q231 99 295 122 Q336 136 382 141',clay,3.4);
    for(const [x,y] of [[69,151],[105,145],[139,135],[175,121],[210,112],[243,109],[276,114],[309,126],[345,136],[377,140]]){
      draw('M'+x+' '+y+'v-7',ink,2.8);
    }
    draw('M45 171 Q125 173 178 169 M195 172 Q248 171 269 174 M286 170 L318 169 M334 169 L378 167',ink,1.6);
    // One covered Qinhuai boat and its offset reflection give the scene scale.
    draw('M491 196 Q514 200 543 197 L595 194 Q582 207 559 208 L521 209 Q504 208 491 196Z',ink);
    draw('M507 189 L518 179 Q545 173 568 177 L579 184 L574 187 Q541 183 507 189Z',clay);
    draw('M517 188V198 M535 186V197 M565 186V197 M581 194L594 176',ink,2.7);
    // Chisel-like taper at each end of the river highlights.
    const ripples=[[22,183,89],[123,197,96],[255,183,74],[330,190,122],[396,211,126],[510,217,64],[582,203,73],[658,186,152],[807,176,101],[905,158,80],[62,217,59],[274,223,79],[696,210,94]];
    for(const [x,y,w] of ripples) draw('M'+x+' '+y+'q'+w*.38+' -4 '+w+' -1 q-'+w*.72+' 5 -'+w+' 1Z',x%2?clay:ink);

    // Small plaster pits interrupt the flat ink but leave the drawing readable
    // when the walked route views it obliquely in rain or snow.
    ctx.globalCompositeOperation='destination-out';
    let seed=22;
    const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    ctx.fillStyle='rgba(0,0,0,.55)';
    for(let j=0;j<420;j++)ctx.fillRect(random()*1024,random()*256,1+random()*3,.7+random());
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    const pigment=new THREE.MeshLambertMaterial({map,transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const print=new THREE.Mesh(new THREE.PlaneGeometry(4.60,1.15),pigment);
    print.name='Qinhuai bridge and Zhongshan · wall print';
    // From the street (negative z), image-right is west (-x). Rotate the geometry
    // rather than showing the back of an unrotated double-sided plane.
    print.rotation.y=Math.PI;
    print.position.set(-1.53,1.57,-5.726);
    print.receiveShadow=true;
    scene.add(print);
  }

  function buildStudioEaves(THREE, scene) {
    const detail = new THREE.Group();
    detail.name = 'Hankou studio · timber soffit and courtyard lamps';
    const timber = new THREE.MeshStandardMaterial({color:'#826448',roughness:.9});
    const bronze = new THREE.MeshStandardMaterial({color:'#56443c',roughness:.54,metalness:.32});
    const porcelain = new THREE.MeshStandardMaterial({
      color:'#ffe6bd',roughness:.66,emissive:'#ffb96b',emissiveIntensity:.85
    });
    const nightValue = {get value() {return 1-(scene.userData.weatherTransition?.daylight ?? 0);}};
    porcelain.onBeforeCompile = shader => {
      shader.uniforms.hankouLampNight = nightValue;
      shader.fragmentShader = 'uniform float hankouLampNight;\n' +
        shader.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance*=hankouLampNight;');
    };
    porcelain.customProgramCacheKey = () => 'studio-opal-lamp-v1';

    // Brass grooves and two keepers hold the timber under the existing canopy.
    // Coordinates end before the sliding door tracks and below the fascia text.
    const box = new THREE.BoxGeometry(1,1,1);
    const brassPieces=[], woodPieces=[];
    const at=(arr,x,y,z,w,h,d,angle=0) => {
      const object=new THREE.Object3D();
      object.position.set(x,y,z);object.scale.set(w,h,d);object.rotation.z=angle;
      object.updateMatrix();arr.push(object.matrix);
    };
    for(let k=0;k<33;k++){
      const x=-5.88+k*.303;
      at(woodPieces,x,3.436,1.76,.074,.058,.70);
    }
    for (const z of [1.48,2.07]) at(brassPieces,-1,3.455,z,9.98,.045,.047);
    // Narrow wooden returns form the corner posts. The open glass stays visible.
    for (const x of [-5.69,3.66]) {
      for(let j=0;j<3;j++) at(woodPieces,x+j*.06,.61+1.36,1.55,.035,2.72,.075);
      at(woodPieces,x+.055,3.29,1.77,.09,.10,.52);
      at(brassPieces,x+.055,3.055,1.945,.016,.42,.034);
    }
    // Eight ribs and stacked collars echo the construction of a Nanjing lantern.
    // All small pieces of the same material share one draw call.
    const transform=new THREE.Object3D();
    const opalBodies=[],topCaps=[],bottomCaps=[];
    const lampBody = new THREE.CylinderGeometry(.151,.138,.335,8);
    const topCap = new THREE.CylinderGeometry(.095,.188,.067,8);
    const bottomCap = new THREE.CylinderGeometry(.163,.10,.042,8);
    for(const x of [-3.72,3.72]){
      const z=1.94;
      at(brassPieces,x,3.373,z,.115,.046,.115);
      at(brassPieces,x,3.285,z,.026,.145,.026);
      transform.position.set(x,3.019,z);transform.updateMatrix();opalBodies.push(transform.matrix.clone());
      transform.position.y=3.211;transform.updateMatrix();topCaps.push(transform.matrix.clone());
      transform.position.y=2.835;transform.updateMatrix();bottomCaps.push(transform.matrix.clone());
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        at(brassPieces,x+.145*Math.cos(a),3.017,z+.145*Math.sin(a),.013,.34,.013);
      }
      at(brassPieces,x,2.794,z,.045,.052,.045);
    }
    const batch=(geometry,material,matrices) => {
      const mesh=new THREE.InstancedMesh(geometry,material,matrices.length);
      matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
      mesh.receiveShadow=true;detail.add(mesh);
    };
    batch(box,timber,woodPieces);batch(box,bronze,brassPieces);
    batch(lampBody,porcelain,opalBodies);batch(topCap,bronze,topCaps);batch(bottomCap,bronze,bottomCaps);
    scene.add(detail);
  }

  function mount(THREE, scene) {
    if (scene.userData.hankouCityPaint) return scene.userData.hankouCityPaint;
    const city = scene.getObjectByName('companion-buildings');
    const crowns = scene.getObjectByName('summer-crowns');
    const trees = paintTreeCrowns(THREE, scene, crowns);
    const candidates = new Map();
    const consider = (mesh, role) => {
      if (!mesh.isMesh) return;
      for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material])) {
        if (!m || candidates.has(m) || !(m.isMeshStandardMaterial || m.isMeshToonMaterial)) continue;
        if (m.map || m.vertexColors || m.userData.luluBlink || m.wireframe || (m.opacity < .99 && role !== 'foliage')) continue;
        if (m.emissive?.getHex() || m.userData.surfaceKind === 'glazing' || m.metalness > .23) continue;
        const hex = m.color.getHexString();
        const match = swatchByColor.get(hex);
        const kind = role === 'foliage' ? role : match?.kind || m.userData.surfaceKind;
        if (!['plaster', 'tile', 'masonry', 'enamel', 'canvas', 'foliage'].includes(kind)) continue;
        candidates.set(m,{kind, pigment:match?.to});
      }
    };
    city?.traverse(mesh => consider(mesh, 'building'));
    crowns?.traverse(mesh => consider(mesh, 'foliage'));
    // The original street studio is assembled independently of the city builder.
    scene.traverse(mesh => {
      const hex = mesh.material?.color?.getHexString();
      if (Object.hasOwn(swatches.enamel, hex)) consider(mesh, 'building');
    });

    const plate = makeBrushPlate(THREE);
    const daylight = {get value() { return scene.userData.weatherTransition?.daylight ?? 0; }};
    const counts = {};
    for (const [material,{kind,pigment}] of candidates) {
      const tint = new THREE.Color(1,1,1);
      if (pigment) {
        const target = new THREE.Color(pigment);
        for (const c of ['r','g','b']) tint[c] = Math.min(2.5, target[c] / Math.max(.008, material.color[c]));
      }
      const previousCompile = material.onBeforeCompile;
      const originalKey = material.customProgramCacheKey();
      material.onBeforeCompile = function(shader, renderer) {
        previousCompile.call(this, shader, renderer);
        shader.uniforms.streetTint = {value:tint};
        shader.uniforms.streetBrushPlate = {value:plate};
        shader.uniforms.streetDaylight = daylight;
        shader.uniforms.streetSnow = {get value(){return scene.userData.weatherTransition?.snowfall??0;}};
        shader.vertexShader = 'varying vec3 vStreetPosition;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec4 streetVertex=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            streetVertex=instanceMatrix*streetVertex;
          #endif
          vStreetPosition=(modelMatrix*streetVertex).xyz;`
        );
        shader.fragmentShader =
          'varying vec3 vStreetPosition;\nuniform sampler2D streetBrushPlate;\nuniform float streetDaylight,streetSnow;\nuniform vec3 streetTint;\n' +
          shader.fragmentShader.replace('#include <opaque_fragment>',shadeSurface(kind));
      };
      material.customProgramCacheKey = () => originalKey + '/hankou-paint-v1/' + kind;
      material.needsUpdate = true;
      counts[kind] = (counts[kind] || 0) + 1;
    }
    buildStudioEaves(THREE, scene);
    paintServiceWall(THREE, scene);
    const summary = {trees, lamps:2, materials: candidates.size, kinds: counts};
    scene.userData.hankouCityPaint = summary;
    return summary;
  }

  window.itongCityPaint = {mount};
})();
