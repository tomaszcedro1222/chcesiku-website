import {test} from 'node:test';
import assert from 'node:assert/strict';
import {findFreePosition, mountQuestions, overlaps, questions} from '../hero-questions.mjs';

function seeded(seed) {
  return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
}

test('questions stay in the scene and clear the rotated mascot, labels, control and other fading questions', () => {
  for (const width of [276, 340, 420, 554]) {
    const bounds = {width, height:520};
    const blocked = [
      {left:width / 2 - 110, top:140, width:240, height:240},
      {left:width / 2 - 112, top:120, width:224, height:54},
      {left:width / 2 - 125, top:346, width:250, height:54},
      {left:width - 150, top:476, width:150, height:44},
    ];
    for (let seed = 1; seed <= 200; seed++) {
      const random = seeded(seed);
      const occupied = [...blocked];
      for (let i = 0; i < (width < 420 ? 1 : 2); i++) {
        const size = {width:Math.min(width - 24, 245), height:64};
        const point = findFreePosition(bounds, size, occupied, random);
        assert.ok(point, `room for question ${i + 1}, width ${width}, seed ${seed}`);
        const rect = {...point, ...size};
        assert.ok(rect.left >= 12 && rect.top >= 12);
        assert.ok(rect.left + rect.width <= width - 12);
        assert.ok(rect.top + rect.height <= bounds.height - 12);
        assert.ok(occupied.every(other => !overlaps(rect, other)));
        occupied.push(rect);
      }
    }
  }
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
      this.rect = {left:0, top:0, width:200, height:50, ...rect};
      this.style = {};
      this.children = [];
      this.hidden = false;
      this.className = '';
      this.attributes = {};
      this.classList = {
        contains: value => this.className.split(' ').includes(value),
        add: value => { this.className += ` ${value}`; },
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
  const scene = new Element({width:554, height:520});
  scene.clientWidth = 554;
  scene.clientHeight = 520;
  const layer = new Element();
  const toggle = new Element({left:400, top:476, width:154, height:44});
  const mascot = new Element({left:157, top:140, width:240, height:240});
  mascot.className = 'mascot-face';
  scene.querySelector = selector => selector === '.hero-questions' ? layer : toggle;
  scene.querySelectorAll = () => [mascot, toggle];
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
    matchMedia:() => media,
    setTimeout:callback => { timers.set(++serial, callback); return serial; },
    clearTimeout:id => timers.delete(id),
    requestAnimationFrame:callback => { callback(); return 1; },
    cancelAnimationFrame:() => {},
    IntersectionObserver:class { constructor(callback) { intersection = callback; } observe() {} },
    ResizeObserver:class { constructor(callback) { resize = callback; } observe() {} },
  });
  mountQuestions(scene, doc, win);
  return {scene, layer, toggle, timers, doc, media,
    click:() => toggle.dispatchEvent(new Event('click')),
    resize:() => resize(),
    inView:value => intersection([{isIntersecting:value}]),
    tick:() => {
      const [id, callback] = timers.entries().next().value;
      timers.delete(id);
      callback();
    },
  };
}

test('pause stops timers and animation; resume after resize restarts the phrase lifecycle', () => {
  const f = fixture();
  assert.equal(f.layer.children.length, 1);
  f.tick();
  assert.equal(f.layer.children.length, 2);
  f.click();
  assert.equal(f.timers.size, 0);
  assert.equal(f.toggle.attributes['aria-pressed'], 'true');
  assert.ok(f.scene.classList.contains('questions-paused'));
  f.resize();
  assert.equal(f.layer.children.length, 1);
  assert.ok(f.layer.children[0].classList.contains('is-still'));
  f.click();
  assert.equal(f.timers.size, 1);
  assert.equal(f.toggle.attributes['aria-pressed'], 'false');
  assert.ok(f.layer.children[0].classList.contains('is-appearing'));
  f.layer.children[0].dispatchEvent(new Event('animationend'));
  assert.equal(f.layer.children.length, 0);
  f.tick();
  assert.equal(f.layer.children.length, 1);
});

test('reduced motion shows one static question, without a timer or pause control', () => {
  const f = fixture({reduced:true, lang:'en'});
  assert.equal(f.layer.children.length, 1);
  assert.ok(f.layer.children[0].classList.contains('is-still'));
  assert.ok(questions.en.includes(f.layer.children[0].textContent));
  assert.equal(f.timers.size, 0);
  assert.equal(f.toggle.hidden, true);
  f.media.matches = false;
  f.media.dispatchEvent(new Event('change'));
  assert.equal(f.toggle.hidden, false);
  assert.equal(f.toggle.textContent, 'Pause questions');
  assert.equal(f.timers.size, 1);
  assert.ok(f.layer.children[0].classList.contains('is-appearing'));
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
  assert.equal(f.timers.size, 1);
  assert.ok(!f.scene.classList.contains('questions-paused'));
  f.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(f.timers.size, 1);
});
