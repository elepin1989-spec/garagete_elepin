const key='gt-recent-v1';
const lifetime=30*24*60*60*1000;
const limit=12;

function read(){
  try{
    const records=JSON.parse(localStorage.getItem(key)||'[]');
    const cutoff=Date.now()-lifetime;
    const seen=new Set();
    const valid=records.filter(row=>row && typeof row.id==='string' &&
      Number.isFinite(row.time) && row.time>cutoff && !seen.has(row.id) && seen.add(row.id)).slice(0,limit);
    if(valid.length!==records.length){
      if(valid.length)localStorage.setItem(key,JSON.stringify(valid));
      else localStorage.removeItem(key);
    }
    return valid;
  }catch{return []}
}

export function recent(path,base,t,cartButton,models){
  const home=document.querySelector('#equipment');
  const host=document.createElement('gt-recent');
  const root=host.attachShadow({mode:'open'});
  const get=s=>root.querySelector(s);
  root.innerHTML=`<style>
    :host{display:block;grid-column:1/-1;min-width:0;container-type:inline-size;margin:42px auto;width:100%;max-width:1560px;color:white;font:16px/1.4 Arial;text-align:left;letter-spacing:normal;text-transform:none}
    header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px 16px;margin-bottom:16px}
    h2{font-size:clamp(24px,3cqw,36px);letter-spacing:-.04em;line-height:1.1;margin:0}
    button{font:600 15px Arial;min-height:44px;cursor:pointer;background:none;color:#cbd1d5;border:none;padding:0}
    button:hover{color:#ff962e}
    .grid{display:grid;gap:16px;grid-template-columns:repeat(4,minmax(0,1fr))}
    article{display:flex;flex-direction:column;overflow:hidden;border-radius:12px;border:1px solid #45494c;background:#25282b}
    article:hover,article:focus-within{border-color:#ff812e}
    a{color:white;text-decoration:none;flex:1;overflow-wrap:anywhere}
    img{display:block;width:100%;object-fit:contain;height:clamp(135px,14cqw,205px);background:white}
    small,b{display:block;margin:12px 14px 0}
    small{color:#c5cbd1;font-size:14px}
    b{font-size:18px;margin:4px 14px 8px}
    .more{color:#ff922f;margin-top:12px}
    @container(max-width:980px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @container(max-width:530px){
      .grid{grid-template-columns:100%;gap:10px}
      article{position:relative;padding-left:32%}
      img{position:absolute;inset:0;width:32%;height:100%}
      b{font-size:16px;margin-bottom:4px}
      small{font-size:13px}
    }
  </style>
  <section aria-labelledby="recent-heading">
    <header><h2 id="recent-heading">${t('Недавно просмотренные','Produse vizualizate recent')}</h2>
    <button class="clear">${t('Очистить историю','Șterge istoricul')}</button></header>
    <div class="grid" id="recent-grid"></div>
    <button class="more" aria-controls="recent-grid"></button>
  </section>`;
  if(home)host.style.marginTop='0';
  if(path.startsWith('ceegos/'))host.style.width='89%';
  let catalog,expanded=false,version=0;
  const current=()=>path==='welding.html'?path+location.hash:path;
  async function render(){
    const revision=++version;
    const entries=read().filter(row=>row.id!==current());
    if(!entries.length){host.remove();return}
    try{
      catalog??=fetch('/assets/picker/'+t('ru','ro')+'.json').then(r=>r.json());
      const data=await catalog;
      if(revision!==version)return;
      const visible=entries.filter(({id})=>Object.hasOwn(data,id));
      if(!visible.length){host.remove();return}
      const grid=get('.grid');
      grid.replaceChildren();
      for(const {id} of visible.slice(0,expanded?limit:4)){
        const item=data[id];
        const card=document.createElement('article');
        card.innerHTML='<a><img loading="lazy" alt=""><small></small><b></b></a>';
        const link=card.querySelector('a');
        link.href=base+id;
        link.onclick=()=>window.gtEquipment?.('select_item',[[id,1]],'recent');
        card.querySelector('img').src=id==='hunter/hawkeye-elite.html'?'/assets/hunter/elite/mobile.webp':item.image;
        card.querySelector('small').textContent=item.task;
        card.querySelector('b').textContent=item.name;
        const button=cartButton(id,'recent');
        button.style.margin='6px 12px 14px';
        button.style.maxWidth='calc(100% - 24px)';
        card.append(button);
        grid.append(card);
      }
      const more=get('.more');
      more.hidden=visible.length<=4;
      more.setAttribute('aria-expanded',String(expanded));
      more.textContent=expanded?t('Свернуть ↑','Restrânge ↑'):t('Показать все','Arată toate')+' ('+visible.length+') ↓';
      if(!host.isConnected){
        if(home)home.after(host);
        else document.querySelector('main').append(host);
      }
    }catch{catalog=null}
  }
  function visit(){
    const id=current();
    if(models.has(id)){
      const rows=read().filter(row=>row.id!==id);
      rows.unshift({id,time:Date.now()});
      try{localStorage.setItem(key,JSON.stringify(rows.slice(0,limit)))}catch{}
    }
    render();
  }
  get('.more').onclick=()=>{expanded=!expanded;render()};
  get('.clear').onclick=()=>{
    try{localStorage.removeItem(key)}catch{}
    version++;
    expanded=false;
    host.remove();
  };
  addEventListener('storage',e=>{if(!e.key||e.key===key)render()});
  addEventListener('pageshow',e=>{if(e.persisted)render()});
  if(path==='welding.html')addEventListener('hashchange',visit);
  visit();
}
