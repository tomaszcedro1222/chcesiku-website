/* Decorative questions only. No storage, network calls or application state. */
export const questions = {
  pl: [
    'Mamo, chcę siku!',
    'Przepraszam, gdzie znajdę toaletę?',
    'Czy jest tu toaleta dla osób z niepełnosprawnościami?',
    'Gdzie znajdę przewijak?',
    'Czy ta toaleta jest bezpłatna?',
    'Czy jest tam prysznic?',
    'Tato, daleko jeszcze do toalety?',
    'Mamo, a gdzie mogę umyć ręce?',
    'Czy możemy się zatrzymać? Muszę siku!',
    'Czy w tym parku jest toaleta?',
    'Gdzie jest najbliższa otwarta toaleta?',
    'Czy wejdziemy tam z wózkiem?',
    'Czy zdążymy przed odjazdem pociągu?',
    'Czy przy tej toalecie jest parking?',
    'Czy mogę pójść do toalety przed lodami?',
    'Mamo, a co, jeśli zachce mi się po drodze?',
  ],
  en: [
    'Mom, I need to pee!',
    'Excuse me, where is the restroom?',
    'Is there a wheelchair-accessible toilet here?',
    'Where can I find a baby-changing table?',
    'Is this toilet free to use?',
    'Is there a shower there?',
    'Dad, how far is it to the toilet?',
    'Mom, where can I wash my hands?',
    'Can we stop? I need to pee!',
    'Is there a toilet in this park?',
    'Where is the nearest open restroom?',
    'Can we get in with the stroller?',
    'Do we have time before the train leaves?',
    'Is there parking near the toilet?',
    'Can I go to the toilet before we get ice cream?',
    'Mom, what if I need to go on the way?',
  ],
};

export function overlaps(a, b, gap = 12) {
  return a.left < b.left + b.width + gap && a.left + a.width + gap > b.left &&
    a.top < b.top + b.height + gap && a.top + a.height + gap > b.top;
}

function shuffled(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Read the same polygon that paints the background, rather than a second guessed diagonal. */
export function whitePolygon(rect, clipPath, origin = {left:0, top:0}) {
  const coordinates = clipPath.match(/^polygon\((.*)\)$/)?.[1];
  if (!coordinates) return [];
  return coordinates.split(',').map(pair => {
    const [x, y] = pair.trim().split(/\s+/);
    const value = (part, size) => parseFloat(part) * (part.endsWith('%') ? size / 100 : 1);
    return {x:rect.left - origin.left + value(x, rect.width),
      y:rect.top - origin.top + value(y, rect.height)};
  });
}

export function insideWhite(rect, polygon, margin = 16) {
  if (polygon.length < 3) return false;
  const corners = [
    [rect.left - margin, rect.top - margin],
    [rect.left + rect.width + margin, rect.top - margin],
    [rect.left + rect.width + margin, rect.top + rect.height + margin],
    [rect.left - margin, rect.top + rect.height + margin],
  ];
  return corners.every(([x, y]) => polygon.every((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= -0.01;
  }));
}

export function findFreePosition(bounds, dimensions, blocked, random = Math.random, polygon = [
  {x:0,y:0}, {x:bounds.width,y:0}, {x:bounds.width,y:bounds.height}, {x:0,y:bounds.height},
]) {
  const size = {width:dimensions.width, height:dimensions.height};
  const margin = 16;
  const minX = Math.max(margin, Math.min(...polygon.map(p => p.x)) + margin);
  const minY = Math.max(margin, Math.min(...polygon.map(p => p.y)) + margin);
  const maxX = Math.min(bounds.width, Math.max(...polygon.map(p => p.x))) - size.width - margin;
  const maxY = Math.min(bounds.height, Math.max(...polygon.map(p => p.y))) - size.height - margin;
  if (size.width <= 0 || size.height <= 0 || maxX < minX || maxY < minY) return null;
  const free = point => point.left >= minX && point.left <= maxX && point.top >= minY &&
    point.top <= maxY && insideWhite({...point, ...size}, polygon, margin) &&
    blocked.every(rect => !overlaps({...point, ...size}, rect, 18));
  for (let i = 0; i < 160; i++) {
    const point = {left:minX + random() * (maxX - minX), top:minY + random() * (maxY - minY)};
    if (free(point)) return point;
  }
  // Include obstacle edges and a grid to find narrow bands near the diagonal.
  const xs = [minX, maxX, ...blocked.flatMap(r => [r.left + r.width + 18, r.left - size.width - 18])];
  const ys = [minY, maxY, ...blocked.flatMap(r => [r.top + r.height + 18, r.top - size.height - 18])];
  for (let x = minX; x <= maxX; x += 24) xs.push(x);
  for (let y = minY; y <= maxY; y += 24) ys.push(y);
  return shuffled(xs.flatMap(left => ys.map(top => ({left, top}))), random).find(free) || null;
}

export function arrangeQuestions(bounds, sizes, blocked, polygon, random = Math.random) {
  const order = sizes.map(({width,height}, index) => ({width,height,index})).sort((a,b) => b.height - a.height);
  let best = [];
  for (let attempt = 0; attempt < 30; attempt++) {
    const occupied = [...blocked];
    const result = [];
    for (const {index, ...size} of order) {
      const point = findFreePosition(bounds, size, occupied, random, polygon);
      if (!point) break;
      result.push({index, ...point});
      occupied.push({...point, ...size});
    }
    if (result.length > best.length) best = result;
    if (best.length === sizes.length) break;
  }
  return best;
}

export function mountQuestions(scene, doc = document, win = window, random = Math.random) {
  const layer = scene.querySelector('.hero-questions');
  const mascot = scene.querySelector('.mascot-face');
  if (!layer || !mascot) return;
  const pool = questions[doc.documentElement.lang.startsWith('en') ? 'en' : 'pl'];
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  let queue = shuffled(pool, random);
  const slots = new Set();
  let resizeFrame = 0;
  const initial = scene.getBoundingClientRect();
  let inView = initial.bottom > 0 && initial.top < win.innerHeight;
  const running = () => !reduced.matches && !doc.hidden && inView;
  const bounds = () => ({width:scene.clientWidth, height:scene.clientHeight});
  const polygon = () => {
    const area = [...scene.querySelectorAll('.hero-white-space, .hero-mobile-white')]
      .find(el => win.getComputedStyle(el).display !== 'none');
    return area ? whitePolygon(area.getBoundingClientRect(), win.getComputedStyle(area).clipPath,
      scene.getBoundingClientRect()) : [];
  };
  const relative = el => {
    const base = scene.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const shadow = el === mascot ? 20 : 0;
    return {left:rect.left - base.left, top:rect.top - base.top,
      width:rect.width + shadow, height:rect.height + shadow};
  };
  const obstacles = () => [...scene.querySelectorAll('.mascot-face, .hero-copy'), ...active].map(relative);
  const create = text => {
    const node = doc.createElement('span');
    node.className = 'hero-question';
    node.textContent = text;
    // Measure without briefly painting at the origin.
    node.style.visibility = 'hidden';
    layer.append(node);
    return node;
  };
  const place = (node, point) => {
    node.style.left = `${point.left}px`;
    node.style.top = `${point.top}px`;
    active.add(node);
  };
  const randomPause = () => 180 + random() * 1500;

  function schedule(slot, delay = randomPause()) {
    win.clearTimeout(slot.timer);
    slot.timer = 0;
    if (!running() || slot.showing) return;
    slot.timer = win.setTimeout(() => show(slot), delay);
  }

  function replace(slot) {
    const previous = slot.node;
    const previousRect = relative(previous);
    active.delete(previous);
    if (!queue.length) queue = shuffled(pool, random);
    const used = new Set([...active].map(el => el.textContent));
    const candidates = [...new Set([...queue, ...shuffled(pool, random)])]
      .filter(text => !used.has(text) && text !== previous.textContent);
    for (const text of candidates) {
      const node = create(text);
      // Prefer a noticeably different position, retaining a safe fallback in tight layouts.
      let point = null;
      let distance = -1;
      for (let attempt = 0; attempt < 8; attempt++) {
        const candidate = findFreePosition(bounds(), relative(node), obstacles(), random, polygon());
        if (!candidate) break;
        const delta = Math.hypot(candidate.left - previousRect.left, candidate.top - previousRect.top);
        if (delta > distance) { point = candidate; distance = delta; }
        if (delta > Math.min(180, scene.clientWidth * .25)) break;
      }
      if (point) {
        queue = queue.filter(value => value !== text);
        previous.remove();
        slot.node = node;
        place(node, point);
        return;
      }
      node.remove();
    }
    // The old reserved box is still safe if zoom leaves no space for another phrase.
    active.add(previous);
  }

  function show(slot) {
    slot.timer = 0;
    if (!running() || !slots.has(slot)) return;
    if (slot.used) replace(slot);
    slot.used = true;
    slot.showing = true;
    const node = slot.node;
    node.style.visibility = '';
    node.addEventListener('animationend', () => {
      if (!slots.has(slot) || slot.node !== node) return;
      node.classList.remove('is-appearing');
      node.style.visibility = 'hidden';
      slot.showing = false;
      schedule(slot);
    }, {once:true});
    node.classList.add('is-appearing');
  }

  function resetLayout() {
    resizeFrame = 0;
    slots.forEach(slot => win.clearTimeout(slot.timer));
    slots.clear();
    active.forEach(node => node.remove());
    active.clear();
    if (queue.length < 4) queue = shuffled(pool, random);
    const nodes = queue.splice(0,4).map(create);
    const positions = arrangeQuestions(bounds(), nodes.map(relative), obstacles(), polygon(), random);
    const phases = shuffled([0, 1, 2, 3], random);
    for (const point of positions) {
      const node = nodes[point.index];
      place(node, point);
      const slot = {node, timer:0, showing:false, used:false};
      slots.add(slot);
      if (reduced.matches) {
        node.style.visibility = '';
        node.classList.add('is-still');
      } else schedule(slot, phases.pop() * 500 + random() * 550);
    }
    nodes.filter(node => !active.has(node)).forEach(node => node.remove());
    scene.classList.toggle('questions-paused', !running());
  }

  function sync() {
    scene.classList.toggle('questions-paused', !running());
    // CSS pauses visible fades; each waiting phrase owns its own next-start timer.
    slots.forEach(slot => {
      if (!running()) { win.clearTimeout(slot.timer); slot.timer = 0; }
      else if (!slot.showing && !slot.timer) schedule(slot);
    });
  }

  const relayout = () => {
    if (resizeFrame) win.cancelAnimationFrame(resizeFrame);
    resizeFrame = win.requestAnimationFrame(resetLayout);
  };
  reduced.addEventListener('change', resetLayout);
  doc.addEventListener('visibilitychange', sync);
  win.addEventListener('pagehide', () => slots.forEach(slot => { win.clearTimeout(slot.timer); slot.timer = 0; }));
  win.addEventListener('pageshow', sync);
  if (win.IntersectionObserver) {
    new win.IntersectionObserver(entries => { inView = entries[0].isIntersecting; sync(); }).observe(scene);
  } else {
    win.addEventListener('scroll', () => {
      const rect = scene.getBoundingClientRect();
      const next = rect.bottom > 0 && rect.top < win.innerHeight;
      if (next !== inView) { inView = next; sync(); }
    }, {passive:true});
  }
  if (win.ResizeObserver) new win.ResizeObserver(relayout).observe(scene);
  win.addEventListener('resize', relayout, {passive:true});
  doc.fonts?.ready.then(relayout);
  resetLayout();
}

if (typeof document !== 'undefined') {
  const scene = document.querySelector('[data-question-scene]');
  if (scene) mountQuestions(scene);
}
