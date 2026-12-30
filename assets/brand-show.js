(() => {
  const root = document.querySelector('.gt-show');
  const slides = [...root.querySelectorAll('article')];
  const counter = root.querySelector('.counter');
  let timer, warmup;
  const play = root.querySelector('#play');
  const ro = document.documentElement.lang.startsWith('ro');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let cleanup;
  let current = 0;
  let start;

  function show(index) {
    const previous = slides[current];
    current = (index + slides.length) % slides.length;
    clearTimeout(cleanup);
    slides.forEach(slide => slide.classList.remove('departing'));
    if (!motion.matches && slides[current] !== previous) {
      previous.classList.add('departing');
      cleanup = setTimeout(() => previous.classList.remove('departing'), 900);
    }
    if (counter) {
      counter.firstElementChild.textContent = String(current + 1).padStart(2, '0');
      counter.lastElementChild.textContent = String(slides.length).padStart(2, '0');
      counter.style.setProperty('--progress', (current + 1) / slides.length);
    }
    slides.forEach((slide, i) => {
      const active = current === i;
      if (active) slide.classList.add('ready');
      slide.classList.toggle('active', active);
      slide.inert = !active;
    });
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    clearTimeout(warmup);
    if (!paused && !document.hidden) {
      warmup = setTimeout(() => slides[(current + 1) % slides.length].classList.add('ready'), 1800);
      timer = setTimeout(() => show(current + 1), 4000);
    }
  }

  function playback() {
    root.classList.toggle('paused', paused);
    play.textContent = paused ? '▸' : 'Ⅱ';
    play.setAttribute('aria-label', paused ? (ro ? 'Continuă' : 'Продолжить') : (ro ? 'Pauză' : 'Пауза'));
  }

  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      paused = true;
      playback();
      schedule();
    }
  });
  play.onclick = () => {
    paused = !paused;
    playback();
    schedule();
  };
  root.querySelectorAll('.round').forEach((arrow, i) => {
    arrow.onclick = () => show(current + (i ? 1 : -1));
  });
  root.onkeydown = event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  };
  root.ontouchstart = event => { start = event.touches[0]; };
  root.ontouchend = event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    if (Math.abs(dx) > Math.max(48, Math.abs(start.clientY - end.clientY))) show(current + Math.sign(dx));
    start = null;
  };
  playback();
  show(0);
})();
