/* The city continues past the street model into older rooflines and the hills. */
(() => {
  'use strict';

  const mounted = new WeakMap();
  const TAU = Math.PI * 2;
  const origin = {x: -3, z: -20};
  // Rain, sun and snow paints are blended in linear light, in the same proportions
  // as the town's weather transition. Farther landforms are already atmospheric.
  const paints = {
    distant: ['#706b7e', '#a4bfc5', '#7c909f'],
    middle: ['#615b72', '#91aa9e', '#657c87'],
    wooded: ['#4c5065', '#67816d', '#4d626e'],
    plain: ['#414453', '#788675', '#657680'],
    pasture: ['#535566', '#8f9c76', '#9aaab4'],
    grove: ['#233b3d', '#5e795f', '#4e6063'],
    crown: ['#304747', '#778861', '#7f9090'],
    bark: ['#36464b', '#756b62', '#535c61'],
    lane: ['#344951', '#8b9390', '#89949a'],
    stone: ['#465859', '#adb19d', '#9aabb0'],
    plaster: ['#596769', '#d1c2a3', '#adbabe'],
    clay: ['#585b58', '#c1a58c', '#a3a9a8'],
    wood: ['#414e52', '#9e8674', '#808b90'],
    slate: ['#374c54', '#6d7978', '#a5b7bd'],
    tiles: ['#425961', '#7e8985', '#bac8cb'],
    glass: ['#3d4e56', '#747f81', '#818f97'],
    window: ['#b79b73', '#a4afac', '#afa395'],
    flats: ['#665f71', '#b4afa7', '#8798a6'],
    wings: ['#615e6c', '#9caaa6', '#8d929d'],
    stair: ['#676271', '#aca297', '#9697a0'],
    sash: ['#514f60', '#79828b', '#737d8a'],
  };

  // Elliptical slopes on the north and west leave the south-facing view open.
  // The sampling is periodic so the city can be explored from any orbit angle.
  function crest(angle, far) {
    const rise = (centre, width) => Math.exp((Math.cos(angle - centre) - 1) / width);
    const mountain = 22 * rise(-2.23, .11) + 14 * rise(-.67, .055) + 13 * rise(2.92, .09);
    const rolls = 4 * Math.sin(6 * angle + .8) + 2.4 * Math.cos(11 * angle);
    const brokenCrest = 1.3*Math.sin(16*angle+.7) + .9*Math.sin(27*angle+1.8) + .72*Math.cos(39*angle)+.47*Math.sin(57*angle+.4);
    const natural = far ? 20 + mountain * 1.7 + rolls + brokenCrest : 11 + mountain * .78 + rolls * .6 + brokenCrest*.8;
    // The long campus street looks west through a narrow gap in the buildings.
    // A pass with unequal shoulders on the two ranges lets its road, woods,
    // receding mountain and sky read as distinct depths from that viewpoint.
    const passAngle = far ? 3.094 : 3.063;
    const valley = rise(passAngle, far ? .0062 : .0026);
    const saddleHeight = far ? 15 : 2.4;
    const shoulder = far ? 9 * rise(2.895,.0018) : 3 * rise(3.20,.0014);
    return natural*(1-valley) + saddleHeight*valley + shoulder;
  }

  // A single opaque draw, with actual facets and no billboard that rotates with
  // the viewer. Per-face shading leaves the small buildings readable at distance.
  function mount(THREE, scene) {
    if (mounted.has(scene)) return mounted.get(scene);
    const group = new THREE.Group();
    group.name = 'hankou-city-horizon';
    const positions = [], rainColors = [], sunColors = [], snowColors = [];
    const colors = Object.fromEntries(Object.entries(paints).map(([key, values]) =>
      [key, values.map(value => new THREE.Color(value))]
    ));
    let seed = 0x240bef29;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function vertex(point, paint, tone) {
      positions.push(...point);
      const [wet, warm, cold] = colors[paint];
      rainColors.push(wet.r * tone, wet.g * tone, wet.b * tone);
      sunColors.push(warm.r * tone, warm.g * tone, warm.b * tone);
      snowColors.push(cold.r * tone, cold.g * tone, cold.b * tone);
    }
    function face(a, b, c, paint, tone = 1) {
      vertex(a,paint,tone);
      vertex(b,paint,tone);
      vertex(c,paint,tone);
    }
    function quad(a, b, c, d, paint, tone = 1) {
      face(a, b, c, paint, tone);
      face(a, c, d, paint, tone);
    }
    function box(x, y, z, width, height, depth, paint) {
      const l = x - width / 2, r = x + width / 2, f = z + depth / 2, b = z - depth / 2;
      const t = y + height;
      quad([l,y,f], [r,y,f], [r,t,f], [l,t,f], paint);
      quad([r,y,b], [l,y,b], [l,t,b], [r,t,b], paint, .79);
      quad([r,y,f], [r,y,b], [r,t,b], [r,t,f], paint, .76);
      quad([l,y,b], [l,y,f], [l,t,f], [l,t,b], paint, .90);
      quad([l,t,f], [r,t,f], [r,t,b], [l,t,b], paint, 1.09);
    }
    // A roof with a short ridge and four hips has a different silhouette on
    // each street. Its overhanging shaded soffit casts a thin painted line.
    function roof(x, y, z, width, depth, height, paint = 'slate') {
      const w = width / 2, d = depth / 2, ridge = w * .62;
      const a = [x-w,y,z+d], b = [x+w,y,z+d], c = [x+w,y,z-d], e = [x-w,y,z-d];
      const u = [x-ridge,y+height,z], v = [x+ridge,y+height,z];
      quad(a, b, v, u, paint, 1.05); face(b, c, v, paint, .73);
      quad(c, e, u, v, paint, .88); face(e, a, u, paint, .94);
      box(x, y-.24, z, width, .24, depth, 'wood');
      box(x, y+height-.02, z, 2*ridge+.3, .12, .16, 'tiles');
    }
    function house(x, z, width, depth, height, base = .10) {
      const paint = random() < .67 ? 'plaster' : 'clay';
      box(x, base, z, width, height, depth, paint);
      roof(x, base + height, z, width + .8, depth + .7, depth * (.26 + .06 * random()));
      const bays = Math.max(2, Math.floor(width / 2));
      const front = z + depth / 2 + .02, back = z - depth / 2 - .02;
      const sill = base + height * .42, lintel = Math.min(base + height - .36, sill + 1.13);
      for (let i=0; i<bays; i++) {
        const xx = x + ((i+.5)/bays-.5)*width;
        const panel = random() < .11 ? 'window' : 'glass';
        quad([xx-.58,sill,front],[xx+.58,sill,front],[xx+.58,lintel,front],[xx-.58,lintel,front],panel);
        if (i % 3 !== 1) {
          quad([xx+.46,sill,back],[xx-.46,sill,back],[xx-.46,lintel,back],[xx+.46,lintel,back],'glass');
        }
      }
      // The eastern hamlets are seen from their gable ends when looking back
      // from the lab. Give both ends openings and a continuous masonry footing.
      for (const side of [-1,1]) {
        const end = x + side * (width/2 + .025);
        for (const offset of [-.22,.22]) {
          const mid = z + depth * offset;
          quad([end,sill,mid-.43],[end,sill,mid+.43],[end,lintel,mid+.43],[end,lintel,mid-.43],'glass');
        }
      }
      box(x,base,z,width+.07,.31,depth+.07,'stone');
      box(x-width*.3,base+.01,front,.72,Math.min(1.7,height*.62),.035,'wood');
      if (width>7.5) box(x+width*.26, base+height+.45, z-depth*.1, .48, 1.22, .52, 'wood');
    }
    function tree(x, z, ground, height, distant = false) {
      const leafShade = distant ? 'wooded' : 'grove', leafLight = distant ? 'middle' : 'crown';
      const radius = height * (.34 + random()*.13), phase = random() * TAU;
      box(x, ground, z, height*.075, height*.65, height*.075, 'bark');
      const ring = (scale, y, offset) => Array.from({length:7}, (_, i) => {
        const a = i/7 * TAU + phase + offset;
        const r = radius*scale*(.88 + random()*.18);
        return [x + Math.cos(a)*r, ground+height*y, z + Math.sin(a)*r*.90];
      });
      const lower = ring(.64,.39,0), shoulder = ring(1,.62,.16), top = ring(.62,.88,.04);
      for (let i=0; i<7; i++) {
        const j=(i+1)%7;
        quad(lower[i],shoulder[i],shoulder[j],lower[j],leafShade,.84+.12*Math.cos(i));
        quad(shoulder[i],top[i],top[j],shoulder[j],leafLight,.86+.12*Math.cos(i));
        face(top[i],[x+.10*radius,ground+height,z-.08*radius],top[j],leafLight,1.08);
      }
    }
    const sampleCount = 256;
    function landscapeRing(radius, noisyRadius, heightFn) {
      return Array.from({length:sampleCount}, (_,i) => {
        const a = i/sampleCount * TAU;
        const r = radius + noisyRadius*(Math.sin(3*a+.2)+.53*Math.cos(7*a));
        return [origin.x+Math.cos(a)*r, heightFn(a), origin.z+Math.sin(a)*r];
      });
    }
    function join(inner, outer, lowerPaint, upperPaint) {
      // Irregular radial spurs travel across each slope. Share the shade at row
      // boundaries so a mountainside reads as one wash, with no contour-band seams.
      const tone = p => {
        const angle=Math.atan2(p[2]-origin.z,p[0]-origin.x);
        const relief=Math.min(1,Math.max(0,p[1]/16));
        return 1+relief*(.035*Math.sin(11*angle+.04*p[1])+.04*Math.cos(27*angle-p[1]*.02));
      };
      for(let i=0; i<sampleCount; i++) {
        const j=(i+1)%sampleCount;
        vertex(inner[i],lowerPaint,tone(inner[i])); vertex(inner[j],lowerPaint,tone(inner[j]));
        vertex(outer[j],upperPaint,tone(outer[j])); vertex(inner[i],lowerPaint,tone(inner[i]));
        vertex(outer[j],upperPaint,tone(outer[j])); vertex(outer[i],upperPaint,tone(outer[i]));
      }
    }

    // Continue under the beveled edge of the existing square base. The land
    // and pavement meet with a negligible height change; the ridges hide the
    // far edge of the plane from normal street and aerial camera positions.
    const base = landscapeRing(76,0,()=>-.10);
    const fields = landscapeRing(133,2,()=>-.10);
    const lowerSlope = landscapeRing(144,3,a=>2+.9*Math.sin(7*a));
    const shoulder = landscapeRing(156,4,a=>crest(a,false)*.56);
    const lowRidge = landscapeRing(167,4,a=>crest(a,false));
    const saddle = landscapeRing(180,3,a=>crest(a,false)*.45);
    const farShoulder = landscapeRing(190,3,a=>crest(a,true)*.66);
    const farRidge = landscapeRing(207,4,a=>crest(a,true));
    const last = landscapeRing(220,3,()=>-4);
    join(base,fields,'plain','plain'); join(fields,lowerSlope,'plain','pasture');
    join(lowerSlope,shoulder,'pasture','wooded'); join(shoulder,lowRidge,'wooded','wooded');
    join(lowRidge,saddle,'wooded','middle'); join(saddle,farShoulder,'middle','distant');
    join(farShoulder,farRidge,'distant','distant'); join(farRidge,last,'distant','distant');

    // Distant tree crowns share their palette with the mountain. Their connected
    // outlines cut the sky irregularly instead of repeating individual tree icons.
    for(let start=0;start<sampleCount;start+=19) {
      const count=3+Math.floor(random()*5);
      for(let i=0;i<count;i++) {
        const t=start+i*.38;
        const a=lowRidge[Math.floor(t)%sampleCount], b=lowRidge[(Math.floor(t)+1)%sampleCount];
        const f=t-Math.floor(t), x=a[0]+(b[0]-a[0])*f, y=a[1]+(b[1]-a[1])*f, z=a[2]+(b[2]-a[2])*f;
        tree(x,z,y-.8,2.3+random()*2.5,true);
      }
    }

    const roads = [];
    function lane(points, width) {
      const edges = points.map(([x,z], i) => {
        const a = points[Math.max(0,i-1)], b = points[Math.min(points.length-1,i+1)];
        const dx=b[0]-a[0], dz=b[1]-a[1], factor=width*.5/Math.hypot(dx,dz);
        return [[x-dz*factor,.17,z+dx*factor],[x+dz*factor,.17,z-dx*factor]];
      });
      for(let i=1; i<edges.length; i++) {
        quad(edges[i-1][0],edges[i][0],edges[i][1],edges[i-1][1],'lane');
        roads.push([points[i-1],points[i],width]);
      }
    }
    lane([[-19,-57.2],[-19,-86],[-21,-107],[-33,-123],[-46,-134],[-52,-146]],3.5);
    lane([[23,-57.2],[23,-94],[22,-109],[34,-121],[49,-128],[57,-141]],3.5);
    lane([[-75.2,-55],[-92,-55],[-105,-62],[-117,-71],[-129,-73]],4.2);
    lane([[53.2,-55],[62,-57],[75,-66],[93,-69],[114,-62],[127,-54]],4.2);
    lane([[-75.2,-10.7],[-92,-10.7],[-103,-10.1],[-114,-11.5],[-125,-15.2],[-133,-19],[-144,-21]],3.0);
    lane([[-75.2,24],[-95,24],[-108,33],[-123,40]],3.8);
    lane([[53.2,24],[73,28],[88,43],[107,47],[119,58]],3.8);

    function distanceToSegment(x,z,[a,b]) {
      const dx=b[0]-a[0], dz=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
      return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
    }
    function roadClear(x,z,radius) {
      return roads.every(segment => distanceToSegment(x,z,segment) > segment[2]/2+radius);
    }

    // Rows of roofs follow the lanes. Each cluster has an odd house and an
    // orchard gap to break the picket-fence profile of a regular skyline.
    const hamlets = [
      [-78,-93,4],[-45,-103,4],[-9,-112,4],[29,-103,4],[64,-90,4],
      [-90,-71,3],[85,-73,3],[-108,-23,3],[104,-19,3],
      [-93,4,3],[98,10,3],[-74,54,4],[79,57,4],
      [-48,74,3],[45,80,3],[-18,96,4]
    ];
    // The through street past the campus gate keeps a vanishing point after
    // it leaves the original block. The street walls step down into the hills.
    for(const [x,z,w,d,h] of [[-82,-17.1,6,3.8,4.8],[-90.8,-17.6,7.0,4.0,4.2],[-98.8,-16.9,5.1,3.6,3.8],
                                [-85.5,-4.5,5.8,4.1,4.0],[-95.2,-3.8,6.8,3.8,4.3],[-102.8,-3.8,5.4,3.5,3.6]]) {
      house(x,z,w,d,h);
    }
    for(const [cx,cz,count] of hamlets) {
      for(let i=0; i<count; i++) {
        const x=cx+(i-(count-1)/2)*10.5, z=cz+(i%2?2:-2)+random()*2;
        const w=5.6+random()*3, d=4.0+random()*1.5;
        if (roadClear(x,z,Math.hypot(w,d)*.5+.6)) {
          house(x,z,w,d,2.5+random()*2);
          // Courtyard wall and rounded canopy read as a single composition.
          if(i%2===0 && roadClear(x+w*.5+2,z+1,2.4)) tree(x+w*.5+2,z+1,0,4.4+random()*2);
        }
      }
    }

    // Low-rise housing closes two actual gaps between the civic landmarks
    // and distant hills. The stair bays and uneven roof heights also read in
    // reflection; each sash belongs to a storey on one of the exposed faces.
    for(const [x,z,w,d,floors] of [[85,-39,9,5,4],[98,-42,10.8,5.7,3],[111,-36,7.8,6.1,5],
                                   [123,-44,10.6,5.9,4],[42,-114,10.4,6.1,4],[54,-116,8.4,5.4,3]]){
      const h=.45+floors*2.06;
      box(x,0,z,w,h,d,'flats');
      box(x+w*.31,0,z-.32,d*.48,h+1.35,d*.76,'stair');
      box(x,h,z,w+.27,.24,d+.25,'wings');
      const bays=Math.floor(w/2);
      for(let floor=0;floor<floors;floor++){
        const y=1.01+2.06*floor,zf=z+d/2+.014,west=x-w/2-.014;
        for(let i=0;i<bays;i++){
          const xa=x+((i+.5)/bays-.5)*w-.62,xb=xa+1.18;
          const lit=(floor*7+i*3+floors)%15===2;
          quad([xa,y,zf],[xb,y,zf],[xb,y+.70,zf],[xa,y+.70,zf],lit?'window':'sash');
        }
        for(let i=0;i<2;i++){
          const za=z+(i-.5)*2.1-.66,zb=za+1.30;
          quad([west,y,za],[west,y,zb],[west,y+.67,zb],[west,y+.67,za],'sash');
        }
      }
    }

    // Groves of uneven height cover the square-to-valley transition. All trees
    // are far outside the default orbit, so a cheek of foliage never blocks Lulu.
    for(let cluster=0; cluster<34; cluster++) {
      const a=cluster/34*TAU + (random()-.5)*.08, radius=128+random()*7;
      const x=origin.x+Math.cos(a)*radius, z=origin.z+Math.sin(a)*radius;
      const count=cluster%3===0 ? 9 : 5;
      for(let i=0;i<count;i++) {
        const tx=x+(i-count*.5)*1.8+(random()-.5)*2.5, tz=z+(random()-.5)*6;
        if(roadClear(tx,tz,1.9)) tree(tx,tz,.08,2.6+random()*3.1);
      }
    }

    // One open-sided lookout on the western ridge, kept well below Zifeng's
    // silhouette at the default camera angle. Its roof and posts are visible
    // from both sides. It is an imaginary pavilion in this illustrated city.
    const lookoutIndex = 142, [px,py,pz] = lowRidge[lookoutIndex];
    box(px,py-.65,pz,4.8,.8,3.6,'stone');
    for(const dx of [-1.7,1.7]) for(const dz of [-1.2,1.2]) box(px+dx,py+.14,pz+dz,.20,2.3,.20,'wood');
    roof(px,py+2.44,pz,5.6,4.3,1.35);

    const geometry = new THREE.BufferGeometry();
    for(const [name,data] of [['position',positions],['color',rainColors],['sunColor',sunColors],['snowColor',snowColors]]) {
      geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
    }
    geometry.computeBoundingSphere();
    const daylight={value:0}, snowfall={value:0};
    const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
    material.onBeforeCompile = shader => {
      shader.uniforms.horizonDaylight=daylight;
      shader.uniforms.horizonSnowfall=snowfall;
      shader.vertexShader = shader.vertexShader.replace('#include <common>',
        '#include <common>\nattribute vec3 sunColor; attribute vec3 snowColor; uniform float horizonDaylight; uniform float horizonSnowfall;')
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec2 cityDistance=position.xz-vec2(-3.,-20.);
          float along=atan(cityDistance.y,cityDistance.x);
          float ridge=smoothstep(142.,181.,length(cityDistance))*smoothstep(1.,15.,position.y);
          // Broken pigments follow the spurs across the two distant ridges.
          // Vertex interpolation softens them naturally at skyline distance.
          float spur=sin(12.*along+position.y*.087)+.57*sin(28.*along-position.y*.072+.7);
          float shelf=smoothstep(-.21,.42,spur);
          vec3 hillPaint=mix(vec3(.84,.82,.96),vec3(1.11,.98,1.03),shelf);
          vec3 evening=color*mix(vec3(1.),hillPaint,ridge);
          vColor.xyz=evening*(1.-horizonDaylight-horizonSnowfall)+sunColor*horizonDaylight+snowColor*horizonSnowfall;`);
    };
    material.customProgramCacheKey = () => 'hankou-horizon-painted-ridges-v2';
    const mesh = new THREE.Mesh(geometry,material);
    mesh.name='painted-city-and-ridges';
    group.add(mesh);
    scene.add(group);
    function update(weather = scene.userData.weatherTransition) {
      if(!weather) return;
      daylight.value=Math.min(1,Math.max(0,weather.daylight || 0));
      snowfall.value=Math.min(1-daylight.value,Math.max(0,weather.snowfall || 0));
    }
    function dispose() {
      mounted.delete(scene);
      group.removeFromParent();
      geometry.dispose();
      material.dispose();
    }
    const controller={group, update, dispose};
    mounted.set(scene,controller);
    update();
    return controller;
  }
  window.itongCityHorizon = {mount};
})();
