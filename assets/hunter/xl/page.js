(() => {
  const vehicles = document.querySelector('#vehicletypes');
  const videos = document.querySelector('#videos');
  const cards = [...vehicles.querySelectorAll('.vehicles button')];
  const clips = [...videos.querySelectorAll('.clip')];
  const stage = videos.querySelector('.stage');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let vehicle = 0, active = 0;

  function controls(section, surface, move) {
    section.querySelectorAll('.controls button').forEach((button, i) => {
      button.onclick = () => move(i ? 1 : -1);
    });
    let start;
    surface.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    surface.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx < 0 ? 1 : -1);
    });
  }

  function select(i) {
    vehicle = (i + cards.length) % cards.length;
    cards.forEach((card, n) => card.setAttribute('aria-pressed', n === vehicle));
    const card = cards[vehicle];
    vehicles.querySelector('.note').textContent = card.dataset.note;
    const row = card.parentElement;
    row.scrollTo({ left:card.offsetLeft - (row.clientWidth - card.clientWidth)/2,
      behavior: motion.matches ? 'instant' : 'smooth' });
  }
  cards.forEach((card,i) => card.onclick = () => select(i));
  controls(vehicles, vehicles.querySelector('.vehicles'), step => select(vehicle + step));
  select(0);

  function show(i) {
    stage.querySelector('iframe')?.remove();
    active = (i + clips.length) % clips.length;
    clips.forEach((clip,n) => {
      clip.dataset.pos = (n - active + 4) % 3 - 1;
      dots[n].setAttribute('aria-pressed', n === active);
    });
  }
  const dots = clips.map((clip,i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', clip.getAttribute('aria-label'));
    dot.onclick = () => show(i);
    videos.querySelector('.dots').append(dot);
    clip.onclick = () => {
      if (i !== active) return show(i);
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + clip.dataset.video + '?autoplay=1&playsinline=1&rel=0';
      frame.title = clip.getAttribute('aria-label');
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.append(frame);
      frame.focus();
    };
    return dot;
  });
  controls(videos, stage, step => show(active + step));
  show(0);
})();
