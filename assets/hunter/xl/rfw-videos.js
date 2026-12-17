(() => {
  const gallery = document.querySelector('[data-rfw-videos]');
  if (!gallery) return;

  const links = [...gallery.querySelectorAll('.rfw-video-list a')];
  const deck = gallery.querySelector('.rfw-video-deck');
  const count = gallery.querySelector('.rfw-video-count');
  const cards = [...deck.querySelectorAll('.rfw-video-card')];
  const watch = gallery.querySelector('.rfw-video-watch');
  const playback = gallery.dataset.play;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let player;
  let touch;
  let transition;

  function show(index) {
    player?.remove();
    player = null;
    active = (index + links.length) % links.length;
    cards.forEach((card, offset) => {
      const link = links[(active + offset - 1 + links.length) % links.length];
      const title = link.textContent.trim();
      const button = card.querySelector('button');
      card.querySelector('img').src = 'https://i.ytimg.com/vi/' + link.dataset.video + '/hqdefault.jpg';
      card.querySelector('strong').textContent = title;
      card.querySelector('p').textContent = link.dataset.description;
      button.hidden = false;
      button.setAttribute('aria-label', offset === 1 ? playback + ' ' + title : title);
      button.tabIndex = offset === 1 ? 0 : -1;
    });
    watch.href = links[active].href;
    count.textContent = (active + 1) + ' / ' + links.length;
  }

  function move(step) {
    transition?.cancel();
    show(active + step);
    if (reducedMotion.matches) return;

    transition = deck.animate(
      [
        {transform: `translateX(${step * 24}px)`, opacity: 0.65},
        {transform: 'translateX(0)', opacity: 1}
      ],
      {duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)'}
    );
  }

  function play() {
    if (player) return;
    const link = links[active];
    const button = cards[1].querySelector('button');
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video +
      '?autoplay=1&playsinline=1&rel=0';
    frame.title = link.textContent.trim();
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    button.after(frame);
    button.hidden = true;
    player = frame;
    frame.focus();
  }

  cards.forEach((card, offset) => {
    card.querySelector('button').addEventListener('click', () => {
      if (offset === 1) play();
      else move(offset - 1);
    });
  });
  gallery.querySelector('.rfw-video-prev').addEventListener('click', () => move(-1));
  gallery.querySelector('.rfw-video-next').addEventListener('click', () => move(1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey ||
        !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  deck.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  deck.addEventListener('touchcancel', () => { touch = null; });
  deck.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) <= Math.max(38, Math.abs(dy))) return;
    event.preventDefault();
    move(dx < 0 ? 1 : -1);
  });

  show(0);
  gallery.querySelector('.rfw-video-controls').hidden = false;
  gallery.querySelector('.rfw-video-list').hidden = true;
})();
