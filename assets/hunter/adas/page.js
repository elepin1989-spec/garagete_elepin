(() => {
  const root = document.querySelector('#videos');
  const stage = root.querySelector('.stage');
  const clips = [...stage.querySelectorAll('.clip')];
  const link = root.querySelector('.watch');
  let current = 0, start;
  function show(index) {
    stage.querySelector('iframe')?.remove();
    current = (index + clips.length) % clips.length;
    clips.forEach((button,i) => {
      const offset = (i-current+clips.length)%clips.length;
      button.dataset.pos = offset === clips.length-1 ? -1 : offset;
      button.hidden = offset > 1 && offset !== clips.length-1;
      button.tabIndex = i === current ? 0 : -1;
    });
    const active = clips[current];
    link.href = 'https://www.youtube.com/watch?v=' + active.dataset.video;
    root.querySelector('output').textContent = (current+1)+' / '+clips.length+' · '+active.getAttribute('aria-label');
  }
  clips.forEach((clip,i) => {
    const img = clip.querySelector('img');
    img.addEventListener('error', () => {img.src = img.dataset.fallback}, {once:true});
    img.src = 'https://i.ytimg.com/vi/'+clip.dataset.video+'/hqdefault.jpg';
    clip.onclick = () => {
      if (current !== i) return show(i);
      if (stage.querySelector('iframe')) return;
      const player = document.createElement('iframe');
      player.src = 'https://www.youtube-nocookie.com/embed/'+clip.dataset.video+'?autoplay=1&playsinline=1&rel=0';
      player.title = clip.getAttribute('aria-label');
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.append(player);
      player.focus();
    };
  });
  root.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>show(current+(i?1:-1)));
  root.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(current+(e.key==='ArrowRight'?1:-1));
    clips[current].focus({preventScroll:true});
  });
  stage.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
  stage.addEventListener('touchend',e=>{
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if (Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-start.clientY))) show(current+(dx<0?1:-1));
    start=null;
  });
  show(0);
})();
