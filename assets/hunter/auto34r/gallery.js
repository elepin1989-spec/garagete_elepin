(() => {
  const root = document.querySelector('#videos');
  const stage = root.querySelector('.stage');
  const clips = [...stage.querySelectorAll('.clip')];
  const link = root.querySelector('.watch');
  const label = root.querySelector('output');
  let current = 0;
  function select(index) {
    stage.querySelector('iframe')?.remove();
    current = (index + clips.length) % clips.length;
    clips.forEach((clip, i) => {
      const offset = (i - current + clips.length) % clips.length;
      clip.dataset.pos = offset === clips.length - 1 ? -1 : offset;
      clip.hidden = offset > 1 && offset < clips.length - 1;
      clip.tabIndex = offset ? -1 : 0;
      clip.setAttribute('aria-hidden', String(!!offset));
    });
    const active = clips[current];
    label.textContent = (current+1)+' / '+clips.length+'   ·   '+active.title;
    link.hidden = !active.dataset.id; link.href = 'https://www.youtube.com/watch?v='+active.dataset.id;
  }
  clips.forEach((clip,i) => {
    clip.addEventListener('click', () => {
      if (current !== i) return select(i);
      if (!clip.dataset.id) return select(i+1);
      const player = document.createElement('iframe');
      player.title = clip.title;
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.src = 'https://www.youtube-nocookie.com/embed/'+clip.dataset.id+'?autoplay=1&rel=0';
      stage.append(player);
      clip.hidden = true;
      player.focus();
    });
  });
  root.querySelectorAll('.controls button').forEach((b,i) => b.onclick = () => select(current+(i?1:-1)));
  root.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    select(current+(e.key==='ArrowLeft'?-1:1));
    clips[current].focus({preventScroll:true});
  });
  let start;
  stage.onpointerdown = e => {start = [e.clientX,e.clientY]};
  stage.onpointercancel = () => start = null;
  stage.onpointerup = e => {
    if (!start) return;
    const dx=e.clientX-start[0], dy=e.clientY-start[1];
    start=null;
    if (Math.abs(dx)<45 || Math.abs(dx)<Math.abs(dy)) return;
    const cancel = event => {event.stopImmediatePropagation();event.preventDefault()};
    stage.addEventListener('click',cancel,{capture:true,once:true});
    setTimeout(()=>stage.removeEventListener('click',cancel,true),350);
    select(current+(dx<0?1:-1));
  };
  select(0);
})();
