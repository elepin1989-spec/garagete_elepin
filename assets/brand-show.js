(() => {
  const root = document.querySelector('.gt-show');
  const slides = [...root.querySelectorAll('article')];
  const tabs = root.querySelector('.tabs');
  const play = root.querySelector('#play');
  const ro = document.documentElement.lang.startsWith('ro');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let start;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = current === i;
      slide.classList.toggle('active', active);
      slide.inert = !active;
      tabs.children[i].classList.toggle('on', active);
      tabs.children[i].setAttribute('aria-pressed', active);
    });
  }

  function playback() {
    root.style.setProperty('--state', paused ? 'paused' : 'running');
    play.textContent = paused ? '▸' : 'Ⅱ';
    play.setAttribute('aria-label', paused ? (ro ? 'Continuă' : 'Продолжить') : (ro ? 'Pauză' : 'Пауза'));
  }

  slides.forEach((slide, i) => {
    const button = document.createElement('button');
    button.innerHTML = '<i>0' + (i + 1) + '</i>';
    button.append(slide.querySelector('.label').textContent);
    button.onclick = () => show(i);
    tabs.append(button);
  });
  play.onclick = () => {
    paused = !paused;
    playback();
  };
  root.querySelectorAll('.round').forEach((arrow, i) => {
    arrow.onclick = () => show(current + (i ? 1 : -1));
  });
  tabs.onanimationend = event => {
    if (event.animationName === 'gtProgress' && event.target.matches('.on')) show(current + 1);
  };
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
