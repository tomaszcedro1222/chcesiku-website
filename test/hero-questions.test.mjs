import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arrangeQuestions, findFreePosition, insideWhite, mountQuestions, overlaps, questions, whitePolygon} from '../hero-questions.mjs';

function seeded(seed) {
  return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
}

test('four measured questions fit inside the white diagonal without covering the mascot', () => {
  const cases = [
    {width:1366, height:680, face:{left:740,top:190,width:310,height:310}, clip:'polygon(63% 0,100% 0,100% 100%,48% 100%)', sizes:[{width:290,height:56},{width:220,height:28},{width:290,height:56},{width:260,height:56}]},
    {width:820, height:680, face:{left:470,top:200,width:260,height:260}, clip:'polygon(63% 0,100% 0,100% 100%,48% 100%)', sizes:[{width:240,height:78},{width:230,height:52},{width:240,height:52},{width:210,height:26}]},
    ...[320,390,760].map(width => ({width,height:714,face:{left:width/2-110,top:260,width:240,height:240},clip:'polygon(0 13%,100% 0,100% 100%,0 100%)',sizes:[{width:240,height:78},{width:220,height:52},{width:240,height:78},{width:200,height:26}]})),
  ];
  for (const {width,height,face,clip,sizes} of cases) {
    const bounds = {width,height};
    const polygon = whitePolygon({left:0,top:0,width,height},clip);
    for (let seed=1;seed<=100;seed++) {
      const points = arrangeQuestions(bounds,sizes,[face],polygon,seeded(seed));
      assert.equal(points.length,4,`four questions at ${width}px, seed ${seed}`);
      const occupied = [face];
      for (const point of points) {
        const rect = {...point,...sizes[point.index]};
        assert.ok(insideWhite(rect,polygon));
        assert.ok(occupied.every(other => !overlaps(rect,other)));
        occupied.push(rect);
      }
    }
  }
});

test('all four text corners must clear the actual diagonal, including its safety margin', () => {
  const polygon = whitePolygon({left:100,top:40,width:1000,height:600},
    'polygon(63% 0px,100% 0px,100% 100%,48% 100%)',{left:100,top:40});
  assert.deepEqual(polygon,[{x:630,y:0},{x:1000,y:0},{x:1000,y:600},{x:480,y:600}]);
  assert.equal(insideWhite({left:580,top:100,width:200,height:60},polygon),false);
  assert.equal(insideWhite({left:650,top:40,width:250,height:60},polygon),true);
});

test('a narrow free band is found even when random sampling misses it', () => {
  const bounds = {width:300, height:300};
  const size = {width:100, height:40};
  const blocked = [{left:0, top:0, width:300, height:220}];
  const point = findFreePosition(bounds, size, blocked, () => 0);
  assert.ok(point);
  assert.ok(point.top >= 232);
  assert.ok(!overlaps({...point, ...size}, blocked[0]));
});

test('crowded or too-small scenes skip the phrase instead of covering existing content', () => {
  assert.equal(findFreePosition({width:200, height:200}, {width:220, height:60}, []), null);
  assert.equal(findFreePosition({width:300, height:300}, {width:100, height:40},
    [{left:0, top:0, width:300, height:300}]), null);
});

test('the phrase collection contains the requested wording and complete English equivalents', () => {
  assert.equal(questions.pl.length, 16);
  assert.equal(new Set(questions.pl).size, 16);
  assert.equal(new Set(questions.en).size, 16);
  assert.equal(questions.en.length, questions.pl.length);
  assert.ok(questions.pl.includes('Mamo, chcę siku!'));
  assert.ok(questions.pl.includes('Czy ta toaleta jest bezpłatna?'));
  assert.ok(!questions.pl.some(text => text.includes('za darmo')));
});

// Small DOM/clock fixture lets lifecycle tests verify that no background timer survives a pause.
function fixture({reduced = false, lang = 'pl'} = {}) {
  class Element extends EventTarget {
    constructor(rect = {}) {
      super();
      this.rect = {left:0, top:0, width:270, height:55, ...rect};
      this.style = {};
      this.children = [];
      this.hidden = false;
      this.className = '';
      this.attributes = {};
      this.classList = {
        contains: value => this.className.split(' ').includes(value),
        add: value => { this.className += ` ${value}`; },
        remove: (...values) => { this.className = this.className.split(' ').filter(v=>!values.includes(v)).join(' '); },
        toggle: (value, enabled) => {
          this.className = this.className.split(' ').filter(v => v !== value).join(' ');
          if (enabled) this.classList.add(value);
        },
      };
    }
    getBoundingClientRect() {
      const rect = {...this.rect};
      if (this.style.left) rect.left = parseFloat(this.style.left);
      if (this.style.top) rect.top = parseFloat(this.style.top);
      return {...rect, bottom:rect.top + rect.height, right:rect.left + rect.width};
    }
    setAttribute(name, value) { this.attributes[name] = value; }
    append(node) { node.parent = this; this.children.push(node); }
    remove() { this.parent.children = this.parent.children.filter(node => node !== this); }
  }
  const scene = new Element({width:1366, height:680});
  scene.clientWidth = 1366;
  scene.clientHeight = 680;
  const layer = new Element();
  const area = new Element({width:1366,height:680});
  const mascot = new Element({left:740, top:190, width:290, height:290});
  mascot.className = 'mascot-face';
  scene.querySelector = selector => selector === '.hero-questions' ? layer : mascot;
  scene.querySelectorAll = selector => selector.includes('hero-white-space') ? [area] : [mascot];
  const doc = new EventTarget();
  doc.documentElement = {lang};
  doc.hidden = false;
  doc.createElement = () => new Element();
  const media = new EventTarget();
  media.matches = reduced;
  const win = new EventTarget();
  const timers = new Map();
  let serial = 0;
  let intersection;
  let resize;
  Object.assign(win, {
    innerHeight:900,
    getComputedStyle:() => ({display:'block',clipPath:'polygon(63% 0,100% 0,100% 100%,48% 100%)'}),
    matchMedia:() => media,
    setTimeout:(callback,delay) => { timers.set(++serial, {callback,delay}); return serial; },
    clearTimeout:id => timers.delete(id),
    requestAnimationFrame:callback => { callback(); return 1; },
    cancelAnimationFrame:() => {},
    IntersectionObserver:class { constructor(callback) { intersection = callback; } observe() {} },
    ResizeObserver:class { constructor(callback) { resize = callback; } observe() {} },
  });
  mountQuestions(scene, doc, win, seeded(17));
  return {scene, layer, timers, doc, media,
    resize:() => resize(),
    inView:value => intersection([{isIntersecting:value}]),
    tick:() => {
      const [id, {callback}] = timers.entries().next().value;
      timers.delete(id);
      callback();
    },
  };
}

test('each phrase starts and restarts independently with different random delays', () => {
  const f = fixture();
  assert.equal(f.layer.children.length,4);
  assert.equal(f.timers.size,4);
  const initialDelays=[...f.timers.values()].map(task=>task.delay);
  assert.equal(new Set(initialDelays).size,4);
  assert.ok(Math.max(...initialDelays)-Math.min(...initialDelays)>800);
  f.tick();
  assert.equal(f.timers.size,3);
  const visible=f.layer.children.find(node=>node.classList.contains('is-appearing'));
  assert.ok(visible);
  f.tick();
  assert.equal(f.layer.children.filter(node=>node.classList.contains('is-appearing')).length,2);
  assert.equal(f.timers.size,2);
  visible.dispatchEvent(new Event('animationend'));
  assert.equal(visible.style.visibility,'hidden');
  assert.equal(f.timers.size,3,'only the completed phrase schedules its next appearance');
  const nextDelay=[...f.timers.values()].at(-1).delay;
  assert.ok(nextDelay>=180&&nextDelay<=1680);
  assert.equal(f.layer.children.filter(node=>node.classList.contains('is-appearing')).length,1);
  f.tick();f.tick();f.tick();
  assert.equal(f.layer.children.length,4);
  assert.equal(new Set(f.layer.children.map(node=>node.textContent)).size,4);
});

test('resize cancels the old phrase timers and ignores obsolete animation events', () => {
  const f=fixture();
  f.tick();
  const old=f.layer.children.find(node=>node.classList.contains('is-appearing'));
  f.resize();
  assert.equal(f.layer.children.length,4);
  assert.equal(f.timers.size,4);
  old.dispatchEvent(new Event('animationend'));
  assert.equal(f.timers.size,4);
});

test('reduced motion keeps four static questions with no animation timer or control', () => {
  const f = fixture({reduced:true,lang:'en'});
  assert.equal(f.layer.children.length,4);
  assert.ok(f.layer.children.every(node=>!node.classList.contains('is-appearing')));
  assert.ok(f.layer.children.every(node=>questions.en.includes(node.textContent)));
  assert.equal(f.timers.size,0);
  f.media.matches=false;
  f.media.dispatchEvent(new Event('change'));
  assert.equal(f.layer.children.length,4);
  assert.equal(f.timers.size,4);
});

test('hidden tabs and offscreen scenes suspend and resume without accumulating timers', () => {
  const f = fixture();
  f.inView(false);
  assert.equal(f.timers.size, 0);
  assert.ok(f.scene.classList.contains('questions-paused'));
  f.doc.hidden = true;
  f.inView(true);
  assert.equal(f.timers.size, 0);
  f.doc.hidden = false;
  f.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(f.timers.size, 4);
  assert.ok(!f.scene.classList.contains('questions-paused'));
  f.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(f.timers.size, 4);
});
