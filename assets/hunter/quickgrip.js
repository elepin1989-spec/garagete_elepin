(() => {
  const gallery = document.querySelector('.qg-gallery');
  const track = gallery.querySelector('.qg-track');
  const dots = gallery.querySelector('.qg-dots');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pages = 0, active = 0;

  function mark(index) {
    active = index;
    Array.from(dots.children).forEach((dot, i) => {
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function go(index) {
    const target = (index + pages) % pages;
    track.scrollTo({left:target * track.clientWidth, behavior:reduced.matches ? 'instant' : 'smooth'});
    mark(target);
  }

  function layout() {
    if (!track.clientWidth) return;
    const visible = Number(getComputedStyle(track).getPropertyValue('--visible'));
    const total = Math.ceil(track.children.length / visible);
    if (total !== pages) {
      pages = total;
      dots.replaceChildren();
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', (document.documentElement.lang === 'ro' ? 'Pagina ' : 'Страница ') + (i + 1));
        dot.addEventListener('click', () => go(i));
        dots.append(dot);
      }
    }
    mark(Math.round(track.scrollLeft / track.clientWidth));
  }

  gallery.querySelector('.qg-prev').addEventListener('click', () => go(active - 1));
  gallery.querySelector('.qg-next').addEventListener('click', () => go(active + 1));
  track.addEventListener('keydown', event => {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    go(active + (event.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('scroll', () => {
    if (track.clientWidth) mark(Math.round(track.scrollLeft / track.clientWidth));
  }, {passive:true});
  new ResizeObserver(layout).observe(track);
  layout();
})();
