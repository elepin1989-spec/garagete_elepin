(() => {
  const gallery = document.querySelector('.alignment-videos');
  const deck = gallery.querySelector('.video-deck');
  const count = gallery.querySelector('.video-count');
  const ro = document.documentElement.lang === 'ro';
  const videos = [
    {id:'RtGsZkL6P1o', start:16},
    {id:'riJ4oFNZlko'},
    {id:'3ap60YWIiik'},
    {id:'6QdZiNqKuVY'},
    {id:'OzKfG7z2c4U'},
    {id:'AAcqSatGqvM'}
  ];
  let active = 0;
  let player;
  let touch;
  const cards = [];

  function stop() {
    if (!player) return;
    player.remove();
    player = null;
    cards[active].button.hidden = false;
  }

  function play() {
    const {id, start} = videos[active];
    const {button, title} = cards[active];
    const frame = document.createElement('iframe');
    frame.title = title.textContent;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&playsinline=1&rel=0&hl=' + (ro ? 'ro' : 'ru') +
      (start ? '&start=' + start : '');
    button.hidden = true;
    button.after(frame);
    player = frame;
    frame.focus();
  }

  function move(step) {
    stop();
    active = (active + step + videos.length) % videos.length;
    cards.forEach(({card,button}, i) => {
      const offset = (i - active + videos.length) % videos.length;
      const pos = offset === videos.length - 1 ? -1 : offset;
      card.dataset.position = pos;
      button.tabIndex = pos === 0 ? 0 : -1;
      card.setAttribute('aria-hidden', String(pos !== 0));
    });
    count.textContent = (active + 1) + ' / ' + videos.length;
  }

  function init() {
    videos.forEach(({id}, i) => {
      const card = document.createElement('div');
      card.className = 'video-slide';
      const button = document.createElement('button');
      button.type = 'button';
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
      button.append(image);
      const title = document.createElement('strong');
      title.textContent = (ro ? 'Geometria roților' : 'Сход-развал') + ' · Hunter ' + (i + 1);
      const label = ro ? 'Redă' : 'Смотреть';
      button.setAttribute('aria-label', label + ' ' + title.textContent);
      // Titles are optional. A failed metadata request must not prevent playback.
      const url = 'https://www.youtube.com/watch?v=' + id;
      fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url))
        .then(response => response.ok ? response.json() : null)
        .then(data => {
          if (!data?.title) return;
          title.textContent = data.title;
          button.setAttribute('aria-label', label + ' ' + data.title);
        }).catch(() => {});
      button.addEventListener('click', () => {
        if (active === i) play();
        else move(i - active);
      });
      card.append(button, title);
      deck.append(card);
      cards.push({card,button,title});
    });
    move(0);
  }

  function sync() {
    const visible = location.hash === '#hunter-alignment' &&
      !gallery.closest('.hunter-group').hidden;
    gallery.hidden = !visible;
    if (!visible) stop();
    else if (!cards.length) init();
  }

  gallery.querySelector('.video-prev').addEventListener('click', () => move(-1));
  gallery.querySelector('.video-next').addEventListener('click', () => move(1));
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    cards[active].button.focus({preventScroll:true});
  });
  deck.addEventListener('touchstart', event => { touch = event.touches[0]; }, {passive:true});
  deck.addEventListener('touchcancel', () => { touch = null; });
  deck.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - touch.clientY))) {
      event.preventDefault();
      move(dx < 0 ? 1 : -1);
    }
    touch = null;
  }, {passive:false});
  window.addEventListener('hashchange', sync);
  window.addEventListener('pagehide', stop);
  document.querySelector('#hunter-search').addEventListener('input', sync);
  document.querySelector('.hunter-categories').addEventListener('click', sync);
  sync();
})();
