(() => {
  const root = document.querySelector('.showcase .gt-hero');
  if (!root) return;
  const stage = root.querySelector('.stage');
  const panels = [...stage.querySelectorAll('.panel')];
  const tabs = [...root.querySelectorAll('.selectors button')];
  const controls = stage.querySelector('.gt-controls');
  const [prev, toggle, next] = controls.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches, index = 0, timer, touch;
  let animations = [];

  function schedule() {
    clearTimeout(timer);
    if (playing && !document.hidden && !touch) {
      timer = setTimeout(() => move(1), 2000);
    }
  }

  function show(target, direction) {
    schedule();
    if (target === index) return;
    animations.forEach(animation => animation.cancel());
    animations = [];
    const old = panels[index], current = panels[target];
    old.setAttribute('inert', '');
    old.setAttribute('aria-hidden', 'true');
    current.removeAttribute('inert');
    current.removeAttribute('aria-hidden');
    tabs[index].setAttribute('aria-pressed', 'false');
    tabs[target].setAttribute('aria-pressed', 'true');
    const position = i => 'translateX(' + i * 100 + '%)';
    indicator.style.transform = position(target);
    if (!reduced.matches && old.animate) {
      const timing = {duration: 900, easing: 'cubic-bezier(.37,0,.63,1)'};
      animations = [
        old.animate({transform:[position(0),position(-direction)], visibility:['visible','visible']}, timing),
        current.animate({transform:[position(direction),position(0)]}, timing),
        indicator.animate({transform:[position(index),position(target)]}, timing)
      ];
    }
    index = target;
  }

  function move(step) {
    show((index + step + panels.length) % panels.length, step);
  }

  function setPlaying(value) {
    playing = value;
    toggle.textContent = playing ? 'Ⅱ' : '▶';
    toggle.setAttribute('aria-label', playing ? toggle.dataset.pause : toggle.dataset.play);
    schedule();
  }

  const indicator = document.createElement('span');
  indicator.className = 'indicator';
  root.querySelector('.selectors').append(indicator);
  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i, Math.sign(i - index))));
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => setPlaying(!playing));
  root.addEventListener('focusin', event => {
    if (event.target.closest('.panel')) setPlaying(false);
  });
  stage.addEventListener('touchstart', event => {
    touch = event.touches[0];
    schedule();
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX, dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx < 0 ? 1 : -1);
    else schedule();
  });
  stage.addEventListener('touchcancel', () => { touch = null; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => setPlaying(!reduced.matches));
  controls.hidden = false;
  setPlaying(playing);
})();
