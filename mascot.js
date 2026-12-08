/* Decorative gaze only. No storage, network calls or application state. */
(() => {
  const face = document.querySelector('[data-mascot]');
  if (!face) return;

  const eyes = [...face.querySelectorAll('.mascot-eye')];
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = false;
  let frame = 0;
  let pointer = null;

  function reset() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    eyes.forEach(eye => {
      eye.style.setProperty('--look-x', '0px');
      eye.style.setProperty('--look-y', '0px');
    });
  }

  function updatePreference() {
    enabled = finePointer.matches && !reducedMotion.matches;
    reset();
    face.classList.toggle('is-tracking', enabled);
  }

  function draw() {
    frame = 0;
    if (!enabled || !pointer) return;
    const bounds = face.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
      reset();
      return;
    }
    // The logo is tilted. Convert screen coordinates to its local axes.
    const transform = new DOMMatrixReadOnly(window.getComputedStyle(face).transform);
    const angle = Math.atan2(transform.b, transform.a);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    eyes.forEach(eye => {
      const rect = eye.getBoundingClientRect();
      const dx = pointer.x - (rect.left + rect.width / 2);
      const dy = pointer.y - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy);
      // Saturate gently and keep the entire pupil inside the white eye.
      const scale = eye.clientWidth * 0.12 / Math.max(180, distance);
      eye.style.setProperty('--look-x', `${(dx * cos + dy * sin) * scale}px`);
      eye.style.setProperty('--look-y', `${(-dx * sin + dy * cos) * scale}px`);
    });
  }

  document.addEventListener('pointermove', event => {
    if (!enabled || event.pointerType !== 'mouse') return;
    pointer = {x:event.clientX, y:event.clientY};
    if (!frame) frame = window.requestAnimationFrame(draw);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', reset);
  document.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('scroll', reset, {passive:true});
  window.addEventListener('resize', reset, {passive:true});
  finePointer.addEventListener('change', updatePreference);
  reducedMotion.addEventListener('change', updatePreference);
  updatePreference();
})();
