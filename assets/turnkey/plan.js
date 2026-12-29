(() => {
  const form = document.querySelector('#plan');
  const zones = [...form.querySelectorAll('.zone input')];
  const list = form.querySelector('.items');
  const t = (ru,ro) => document.documentElement.lang === 'ro' ? ro : ru;
  const selected = () => zones.filter(input => input.checked);
  function render(){
    const active = selected();
    list.replaceChildren();
    form.querySelector('button').disabled = !active.length;
    if(!active.length) list.textContent = t('Отметьте нужные зоны на схеме.','Bifați zonele dorite pe schemă.');
    for(const input of active){
      const item = document.createElement('div');
      item.className = 'item';
      const name = document.createElement('b');
      name.textContent = input.value;
      item.append(name);
      for (const index of input.dataset.cards.split(',')){
        const card = document.querySelectorAll('main > section a')[Number(index)];
        const link = document.createElement('a');
        link.href = card.href;
        link.textContent = card.querySelector('h3').textContent + ' ↗';
        item.append(link,document.createElement('br'));
      }
      list.append(item);
    }
    const state=zones.map(input=>input.checked?'1':'0').join('');
    try { sessionStorage.setItem('gt-zones',state); } catch {}
  }
  try {
    const state=sessionStorage.getItem('gt-zones');
    if(/^[01]{6}$/.test(state)) zones.forEach((input,i)=>input.checked=state[i]==='1');
  } catch {}
  zones.forEach(input=>input.addEventListener('change',render));
  render();
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!selected().length)return;
    const lines=[t('Здравствуйте! Прошу рассчитать оснащение СТО под ключ.','Bună ziua! Doresc o ofertă pentru echiparea unui service auto la cheie.')];
    for (const input of selected()) lines.push('• '+input.value);
    for(const field of form.querySelectorAll('input[type=text]')){
      if(field.value.trim())lines.push(field.labels[0].textContent.trim()+' — '+field.value.trim());
    }
    const url='https://wa.me/'+window.GT_CONFIG.whatsappNumber+'?text='+encodeURIComponent(lines.join('\n'));
    window.open(url,'_blank','noopener,noreferrer');
    document.dispatchEvent(new Event('gt:quote-whatsapp'));
  });
})();
