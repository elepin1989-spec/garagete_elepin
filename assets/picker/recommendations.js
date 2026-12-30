export async function recommend(path,base,t,cartButton){
  const response=await fetch('/assets/picker/recommendations.json');
  if(!response.ok)return;
  const {products,groups}=await response.json();
  if(!Object.hasOwn(groups,path))return;
  const lang=t(0,1);
  const host=document.createElement('gt-recommendations');
  host.style.cssText='display:block;grid-column:1/-1;min-width:0;container-type:inline-size;margin:44px auto;width:100%;max-width:1560px';
  if(path.startsWith('ceegos/'))host.style.width='90%';
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    section{font:16px/1.4 Arial;color:white;text-align:left;letter-spacing:normal;text-transform:none}
    h2{font-size:clamp(24px,3cqw,36px);line-height:1.1;letter-spacing:-.04em;margin:0 0 20px}
    .items{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:18px}
    article{background:#25282b;border:1px solid #484b4e;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
    article:hover,article:focus-within{border-color:#ff812e}
    a{color:white;text-decoration:none;flex:1;overflow-wrap:anywhere}
    img{width:100%;height:clamp(165px,17cqw,250px);display:block;object-fit:contain;background:white}
    small{display:block;color:#c8cdd1;margin:16px 18px 4px;font-size:14px}
    b{display:block;margin:0 18px 12px;font-size:clamp(18px,1.65cqw,23px);letter-spacing:-.03em}
    b:after{content:' →';color:#ff812e}
    button:hover{filter:brightness(1.12)}
    p{color:#c8cdd1;font-size:14px;margin:14px 0 0}
    @container(max-width:860px){
      .items{grid-template-columns:1fr;gap:12px}
      article{display:grid;grid-template-columns:34% 1fr;grid-template-rows:1fr auto;position:relative}
      a{grid-column:2}
      img{position:absolute;left:0;top:0;width:34%;height:100%}
      small,b{margin:10px 12px 4px}
      b{margin-top:0;font-size:17px}
      button{grid-column:2;justify-self:start}
    }
  </style><section aria-labelledby="related-heading"><h2 id="related-heading">${t('С этим товаром выбирают','Echipamente complementare')}</h2>
  <div class="items"></div><p>${t('Уточните совместимость оборудования и требования к посту перед заказом.','Verificați compatibilitatea echipamentelor și cerințele de instalare înainte de comandă.')}</p></section>`;
  const list=root.querySelector('.items');
  for(const key of groups[path]){
    const product=products[key];
    const card=document.createElement('article');
    card.innerHTML='<a><img loading="lazy" decoding="async" alt=""><small></small><b></b></a>';
    const link=card.querySelector('a');
    link.href=base+product.id;
    link.onclick=()=>window.gtEquipment?.('select_item',[[product.id,1]],'recommendations');
    card.querySelector('img').src=product.image;
    card.querySelector('small').textContent=key==='mixing'?t('Комната смешивания красок','Cameră de preparare a vopselelor'):product.task[lang];
    card.querySelector('b').textContent=product.name[lang];
    const button=cartButton(product.id,'recommendations');
    button.style.margin='6px 12px 14px';
    button.style.maxWidth='calc(100% - 24px)';
    card.append(button);
    list.append(card);
  }
  document.querySelector('main').append(host);
}
