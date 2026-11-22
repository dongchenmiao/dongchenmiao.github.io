const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const window = {};
vm.runInNewContext(fs.readFileSync(__dirname + '/../city-camera.js', 'utf8'), {window});

function vector() {
  return {set(x, y, z) { Object.assign(this, {x, y, z}); }};
}

function distance(a, b) {
  return Math.hypot(...a.map((value, i) => value - b[i]));
}

function assertSamePose(a, b) {
  assert.ok(distance(a.eye, b.eye) < 1e-6, 'eye holds its position');
  assert.ok(distance(a.target, b.target) < 1e-6, 'aim holds its position');
  assert.ok(Math.abs(a.field - b.field) < 1e-6, 'field of view holds');
}

function capture(aspect) {
  const camera = {aspect, position:vector(), lookAt(){}, updateMatrixWorld(){}, updateProjectionMatrix(){}};
  const controls = {target:vector(), enabled:true};
  const tour = window.createHankouCamera(camera, controls);
  function pose() {
    const eye = ['x','y','z'].map(axis => camera.position[axis]);
    const target = ['x','y','z'].map(axis => controls.target[axis]);
    const span = distance(target, eye);
    assert.ok(span > .01 && Number.isFinite(span), 'view has a finite forward direction');
    return {eye, target, forward:target.map((value, i) => (value - eye[i]) / span), field:camera.fov};
  }

  assert.equal(tour.state, 'walking', 'default entry autoplays');
  assert.equal(controls.enabled, false, 'fixed camera route');
  assert.ok(tour.duration > 0 && Number.isFinite(tour.duration));
  const durationMs = tour.duration * 1000;
  const steps = Math.ceil(durationMs / 10);
  const dt = durationMs / steps;
  const entrance = pose();
  assert.equal(tour.canLookAround,false,'the tour owns the view while walking');
  tour.turn(45,15);
  assertSamePose(pose(),entrance);
  const districts = [tour.location];
  const weather = [tour.weatherCue.season];
  const landmarks = [
    {name:'river', x:-39.3, z:28.7, speeds:[]},
    {name:'campus', x:-21.75, z:-8.78, speeds:[]},
    {name:'temple', x:28.15, z:-4.8, speeds:[]}
  ];
  const transitSpeeds = [];
  let last = entrance;
  let lastVelocity;
  tour.update(0, true);

  // Sample all transitions and the final arrival in each viewport. Inspect
  // actual view direction rather than look-target distance from the camera.
  for (let i = 1; i <= steps; i++) {
    const now = i * dt;
    tour.update(now, true);
    if(tour.weatherCue.season!==weather[weather.length-1])weather.push(tour.weatherCue.season);
    const next = pose();
    const dot = next.forward.reduce((sum, value, axis) => sum + value * last.forward[axis], 0);
    const angle = Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI;
    const seconds = dt / 1000;
    const velocity = next.eye.map((value, axis) => (value - last.eye[axis]) / seconds);
    const speed = Math.hypot(...velocity);
    assert.ok(speed <= 18, 'eye cut at ' + now + ' ms');
    assert.ok(angle <= 40 * seconds, 'rapid pan at ' + now + ' ms');
    assert.equal(next.field, entrance.field, 'fixed lens while walking');
    if (lastVelocity) {
      assert.ok(distance(velocity, lastVelocity) <= 75 * seconds, 'eye velocity jumps at ' + now + ' ms');
    }
    lastVelocity = velocity;
    if (districts.at(-1) !== tour.location) districts.push(tour.location);
    const [x,,z] = next.eye;
    const near = landmarks.find(site => Math.hypot(x - site.x, z - site.z) < 2);
    if (near) {
      assert.equal(tour.location, near.name);
      near.speeds.push(speed);
    } else if (landmarks.every(site => Math.hypot(x - site.x, z - site.z) > 6)
               && distance(next.eye, entrance.eye) > 6) {
      transitSpeeds.push(speed);
    }
    last = next;
  }

  assert.deepEqual(districts, ['door','river','campus','temple','door']);
  const median = values => values.sort((a,b) => a-b)[Math.floor(values.length/2)];
  assert.ok(transitSpeeds.length > 0);
  const cruise = median(transitSpeeds);
  for (const site of landmarks) {
    assert.ok(site.speeds.length * dt >= 600, site.name + ' has time to read');
    assert.ok(median(site.speeds) < .65 * cruise, site.name + ' slows down');
  }

  // Give the final sub-millisecond accumulation a full frame to settle.
  let now = durationMs + dt;
  tour.update(now, true);
  assert.equal(tour.state, 'door', 'arrives once and stops at the lab');
  assert.deepEqual(weather,['summer','winter','clear','summer'],'rain, snow, clear and rain in one pass');
  assert.equal(tour.progress, 1, 'completion is retained');
  assertSamePose(pose(), entrance);
  for (let i=0; i<steps; i++) {
    tour.update(now += dt, true);
    assert.equal(tour.state, 'door', 'a new pass requires user input');
  }
  assert.equal(tour.canLookAround,true);
  tour.turn(360,0);
  assertSamePose(pose(),entrance);
  tour.turn(90,15);
  const turned=pose();
  assert.deepEqual(turned.eye,entrance.eye);
  assert.equal(turned.field,entrance.field);
  assert.ok(distance(turned.forward,entrance.forward)>1);
  tour.refresh();
  assertSamePose(pose(),turned);
  assert.equal(tour.progress, 1);
  tour.setReduced(true);
  tour.setReduced(false);
  assert.equal(tour.state,'door','changing motion preferences preserves the parked view');
  assert.equal(tour.progress,1);
  assertSamePose(pose(),turned);
  tour.turn(0,360);
  const upper=pose();
  assert.ok(upper.forward[1]>.8 && upper.forward[1]<.99);
  tour.turn(0,90);
  assertSamePose(pose(),upper);
  camera.aspect=1.1;tour.refresh();assert.deepEqual(pose().eye,entrance.eye);
  camera.aspect=aspect;tour.refresh();assertSamePose(pose(),upper);
  tour.toggleDoor();
  assert.equal(tour.state, 'walking', 'visitor can explicitly replay');
  assert.equal(tour.progress, 0);
  assertSamePose(pose(), entrance);

  tour.startAt('pavilion');
  assert.equal(tour.state, 'walking');
  assertSamePose(pose(), entrance);
  tour.startAt('river');
  assert.equal(tour.state, 'walking', 'shared river link autoplays');
  assert.equal(tour.weatherCue.season,'winter');
  assert.equal(tour.location, 'river');
  const river = pose();
  const riverProgress = tour.progress;
  tour.startAt('unknown');
  assertSamePose(pose(), river);
  tour.update(now, true);
  tour.update(now += 30, true);
  assert.ok(Math.abs((tour.progress - riverProgress) * durationMs - 30) < 1e-5, 'normal elapsed time retained');
  const beforeStall = tour.progress;
  tour.update(now += 3000, true);
  const stepMs = (tour.progress - beforeStall) * durationMs;
  assert.ok(stepMs > 0 && stepMs <= 55.00001, 'long frame cannot skip between streets');

  tour.togglePause();
  assert.equal(tour.state, 'paused');
  const paused = pose();
  const pausedProgress = tour.progress;
  tour.update(now += 25000, true);
  tour.refresh();
  assertSamePose(pose(), paused);
  camera.aspect = aspect < 1 ? 1.6 : .46;
  tour.refresh();
  assert.equal(tour.progress, pausedProgress, 'resize preserves travel time');
  assert.ok(Math.abs(pose().field - paused.field) > 1, 'lens adapts to the viewport');
  camera.aspect = aspect;
  tour.refresh();
  assertSamePose(pose(), paused);
  tour.togglePause();
  assert.equal(tour.state, 'walking');
  tour.update(now += 10, true);
  tour.update(now += 1000, false);
  tour.update(now += 10000, true);
  assert.equal(tour.progress, pausedProgress, 'background and pause time skipped');
  tour.update(now += 30, true);
  assert.ok(tour.progress > pausedProgress, 'resume continues from the same time');

  tour.atDoor();
  assert.equal(tour.state, 'door');
  assertSamePose(pose(), entrance);
  tour.toggleDoor();
  assert.equal(tour.state, 'walking');
  tour.setReduced(true);
  tour.startAt('river');
  tour.togglePause();
  tour.toggleDoor();
  tour.update(now += 30000, true);
  assert.equal(tour.state, 'reduced', 'reduced motion takes precedence over autoplay');
  assert.equal(tour.weatherCue,null,'a static view leaves weather selection to the visitor');
  assertSamePose(pose(), river);
  tour.setReduced(false);
  assert.equal(tour.state, 'walking');
  assertSamePose(pose(), river);
}
capture(16/10);
capture(390/844);
console.log('PASS single automatic walk, steady lens, gentle pans, landmark pacing, settled arrival, explicit replay and motion preferences in both viewports.');
