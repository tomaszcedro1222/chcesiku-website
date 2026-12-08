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

/** Use measured rectangles, including fading questions, instead of guessed text lengths. */
export function findFreePosition(bounds, size, blocked, random = Math.random) {
  const margin = 12;
  const maxX = bounds.width - size.width - margin;
  const maxY = bounds.height - size.height - margin;
  if (size.width <= 0 || size.height <= 0 || maxX < margin || maxY < margin) return null;
  const free = point => point.left >= margin && point.left <= maxX && point.top >= margin &&
    point.top <= maxY && blocked.every(rect => !overlaps({...point, ...size}, rect));
  for (let i = 0; i < 80; i++) {
    const point = {left:margin + random() * (maxX - margin), top:margin + random() * (maxY - margin)};
    if (free(point)) return point;
  }
  // Exact obstacle edges also find narrow free bands that random sampling can miss.
  const xs = [margin, maxX, ...blocked.flatMap(r => [r.left + r.width + 12, r.left - size.width - 12])];
  const ys = [margin, maxY, ...blocked.flatMap(r => [r.top + r.height + 12, r.top - size.height - 12])];
  return shuffled(xs.flatMap(left => ys.map(top => ({left, top}))), random).find(free) || null;
}

export function mountQuestions(scene, doc = document, win = window) {
  const layer = scene.querySelector('.hero-questions');
  const toggle = scene.querySelector('.question-toggle');
  if (!layer || !toggle) return;
  const en = doc.documentElement.lang.startsWith('en');
  const pool = questions[en ? 'en' : 'pl'];
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  let queue = shuffled(pool);
  let timer = 0;
  let resizeFrame = 0;
  let userPaused = false;
  const initial = scene.getBoundingClientRect();
  let inView = initial.bottom > 0 && initial.top < win.innerHeight;
  const running = () => !userPaused && !reduced.matches && !doc.hidden && inView;

  function schedule(delay = 4400) {
    win.clearTimeout(timer);
    timer = 0;
    if (!running()) return;
    timer = win.setTimeout(() => {
      timer = 0;
      addQuestion();
      schedule();
    }, delay);
  }

  function obstacles() {
    const base = scene.getBoundingClientRect();
    const fixed = [...scene.querySelectorAll('.mascot-face, .brand-tag, .question-toggle')];
    return [...fixed, ...active].filter(el => !el.hidden).map(el => {
      const rect = el.getBoundingClientRect();
      // Include the mascot's and labels' painted shadows outside their border boxes.
      const shadow = el.classList.contains('mascot-face') ? 20 : el.classList.contains('brand-tag') ? 6 : 0;
      return {left:rect.left - base.left, top:rect.top - base.top,
        width:rect.width + shadow, height:rect.height + shadow};
    });
  }

  function addQuestion(still = false) {
    const limit = scene.clientWidth < 420 || still ? 1 : 2;
    if (active.size >= limit) return;
    if (!queue.length) queue = shuffled(pool);
    const node = doc.createElement('span');
    node.className = 'hero-question';
    node.textContent = queue[0];
    layer.append(node);
    const rect = node.getBoundingClientRect();
    const point = findFreePosition({width:scene.clientWidth, height:scene.clientHeight},
      {width:rect.width, height:rect.height}, obstacles());
    if (!point) { node.remove(); return; }
    queue.shift();
    node.style.left = `${point.left}px`;
    node.style.top = `${point.top}px`;
    active.add(node);
    if (still) node.classList.add('is-still');
    else {
      node.addEventListener('animationend', () => {
        active.delete(node);
        node.remove();
        if (running()) schedule(700 + Math.random() * 700);
      }, {once:true});
      node.classList.add('is-appearing');
    }
  }

  function sync() {
    toggle.hidden = reduced.matches;
    toggle.setAttribute('aria-pressed', String(userPaused));
    toggle.textContent = userPaused ? (en ? 'Resume questions' : 'Wznów pytania') :
      (en ? 'Pause questions' : 'Wstrzymaj pytania');
    scene.classList.toggle('questions-paused', !running());
    if (!active.size) addQuestion(reduced.matches || userPaused);
    schedule();
  }

  function resetLayout() {
    resizeFrame = 0;
    active.forEach(node => node.remove());
    active.clear();
    sync();
  }

  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    // A static fallback created during resize must resume its normal lifecycle.
    if (!userPaused && [...active].some(node => node.classList.contains('is-still'))) resetLayout();
    else sync();
  });
  reduced.addEventListener('change', resetLayout);
  doc.addEventListener('visibilitychange', sync);
  win.addEventListener('pagehide', () => { win.clearTimeout(timer); });
  win.addEventListener('pageshow', sync);
  if (win.IntersectionObserver) {
    new win.IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      sync();
    }).observe(scene);
  }
  const relayout = () => {
    if (resizeFrame) win.cancelAnimationFrame(resizeFrame);
    resizeFrame = win.requestAnimationFrame(resetLayout);
  };
  if (win.ResizeObserver) new win.ResizeObserver(relayout).observe(scene);
  else win.addEventListener('resize', relayout, {passive:true});
  doc.fonts?.ready.then(relayout);
  sync();
}

if (typeof document !== 'undefined') {
  const scene = document.querySelector('[data-question-scene]');
  if (scene) mountQuestions(scene);
}
