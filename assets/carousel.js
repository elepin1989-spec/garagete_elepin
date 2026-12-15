(() => {
  const root = document.querySelector('.gt-carousel');
  if (!root) return;
  const slides = [...root.querySelectorAll('.gt-slide')];
  const controls = root.querySelector('.gt-controls');
  const [prev, toggle, next] = controls.querySelectorAll('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let index = 0;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (playing && !document.hidden) timer = setTimeout(() => move(1), 5000);
  }

  function move(step) {
    slides[index].hidden = true;
    index = (index + step + slides.length) % slides.length;
    slides[index].hidden = false;
    schedule();
  }

  function setPlaying(value) {
    playing = value;
    toggle.textContent = playing ? 'Ⅱ' : '▶';
    toggle.setAttribute('aria-label', playing ? toggle.dataset.pause : toggle.dataset.play);
    schedule();
  }

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => setPlaying(!playing));
  root.addEventListener('focusin', event => {
    if (event.target.closest('.gt-slide')) setPlaying(false);
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => setPlaying(!motion.matches));
  setPlaying(playing);
  controls.hidden = false;
})();
