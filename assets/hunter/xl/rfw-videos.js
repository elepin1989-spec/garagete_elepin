(() => {
  const gallery = document.querySelector('[data-hunter-videos]');
  if (!gallery) return;

  const links = [...gallery.querySelectorAll('.rfw-video-list a')];
  const stage = gallery.querySelector('.stage');
  const dots = gallery.querySelector('.dots');
  const count = gallery.querySelector('.rfw-video-count');
  const watch = gallery.querySelector('.rfw-video-watch');
  const description = gallery.querySelector('.rfw-video-description');
  let active = 0;
  let player;
  let touch;

  const cards = links.map((link, index) => {
    const title = link.textContent.trim();
    const clip = document.createElement('button');
    const image = document.createElement('img');
    const icon = document.createElement('span');
    const caption = document.createElement('b');
    clip.type = 'button';
    clip.className = 'clip';
    image.alt = '';
    image.loading = 'lazy';
    image.src = 'https://i.ytimg.com/vi/' + link.dataset.video + '/hqdefault.jpg';
    icon.textContent = '▶';
    icon.setAttribute('aria-hidden', 'true');
    caption.textContent = title;
    clip.append(image, icon, caption);
    clip.addEventListener('click', () => index === active ? play() : show(index));
    stage.append(clip);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', title);
    dot.addEventListener('click', () => show(index));
    dots.append(dot);
    return {clip, dot, title};
  });

  function show(index) {
    player?.remove();
    player = null;
    active = (index + cards.length) % cards.length;
    cards.forEach(({clip, dot, title}, i) => {
      const offset = (i - active + cards.length) % cards.length;
      const position = offset > cards.length / 2 ? offset - cards.length : offset;
      const visible = Math.abs(position) <= 1;
      clip.dataset.pos = position === 0 ? '0' : String(Math.sign(position) * (visible ? 1 : 2));
      clip.tabIndex = position === 0 ? 0 : -1;
      clip.setAttribute('aria-hidden', String(!visible));
      clip.setAttribute('aria-label', position === 0 ? gallery.dataset.play + ' ' + title : title);
      dot.setAttribute('aria-pressed', String(i === active));
    });
    watch.href = links[active].href;
    description.textContent = links[active].dataset.description;
    count.textContent = (active + 1) + ' / ' + cards.length;
  }

  function play() {
    if (player) return;
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + links[active].dataset.video +
      '?autoplay=1&playsinline=1&rel=0';
    frame.title = cards[active].title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    stage.append(frame);
    player = frame;
    frame.focus();
  }

  gallery.querySelector('.rfw-video-prev').addEventListener('click', () => show(active - 1));
  gallery.querySelector('.rfw-video-next').addEventListener('click', () => show(active + 1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey ||
        !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(active + (event.key === 'ArrowLeft' ? -1 : 1));
    if (event.target.classList.contains('clip')) cards[active].clip.focus();
  });
  stage.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { touch = null; });
  stage.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) <= Math.max(38, Math.abs(dy))) return;
    event.preventDefault();
    show(active + (dx < 0 ? 1 : -1));
  }, {passive: false});

  show(0);
  gallery.querySelector('.rfw-video-controls').hidden = false;
  gallery.querySelector('.rfw-video-list').hidden = true;
})();
