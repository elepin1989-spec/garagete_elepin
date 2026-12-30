(() => {
  const id = window.GT_CONFIG?.gaId;
  if (!/^G-[A-Z0-9]+$/.test(id || '')) return;
  const ro = document.documentElement.lang === 'ro';
  const key = 'gt-analytics-consent-v2';
  let choice;
  try { choice = localStorage.getItem(key);
    if(!choice && localStorage.getItem('gt-analytics-consent')==='no')choice='no'; } catch {}

  const page = location.pathname.replace(/^\/ro\//,'/').slice(1);
  const permitted = () => choice==='yes' && window.gtag && !window['ga-disable-'+id];
  let catalog, viewed=false;
  async function equipment(event,entries,placement){
    if(!permitted())return;
    try{
      catalog??=fetch('/assets/picker/metrics.json').then(r=>r.json());
      const lookup=await catalog;
      if(!permitted())return;
      // Only known product keys and quantities can enter the GA4 item array.
      const items=[];
      for(const [key,quantity] of entries){
        if(!Object.hasOwn(lookup,key)||!Number.isInteger(quantity)||quantity<1)continue;
        const [item_name,item_category]=lookup[key];
        const brand=key.startsWith('welding.html#')?'ceegos':key.split('/')[0];
        items.push({item_id:key.replace('.html',''),item_name,item_brand:brand.toUpperCase(),item_category,quantity});
      }
      if(!items.length&&event!=='view_cart')return;
      track(event,placement,{
        model_count:items.length,unit_count:items.reduce((n,i)=>n+i.quantity,0),
        items:items.slice(0,200)
      });
    }catch{catalog=null}
  }
  function productView(){
    if(viewed||!permitted()||!page.includes('/'))return;
    viewed=true;
    equipment('view_item',[[page,1]],'product');
  }
  window.gtEquipment=equipment;

  function start() {
    window['ga-disable-' + id] = false;
    if (window.gtag) return productView();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', id, {page_location:location.origin+location.pathname,
      page_referrer:document.referrer.split(/[?#]/)[0],
      allow_google_signals:false, allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
    productView();
  }

  function track(event, placement, details={}) {
    if (!permitted()) return;
    const path = location.pathname.replace(/^\/ro\//,'/').slice(1);
    const [brand, model] = path.replace(/\.html$/, '').split('/');
    const catalog = ['hunter','maha','ceegos','trommelberg','mzb','yokistar'].includes(brand);
    // Do not pass contact URLs, WhatsApp text or customer form fields.
    gtag('event', event, {
      send_to: id, site_language: ro ? 'ro' : 'ru', placement, ...details,
      ...(catalog && !details.items ? {equipment_brand:brand, ...(model ? {equipment_model:model} : {})} : {})
    });
  }
  document.addEventListener('click', e => {
    const path = e.composedPath();
    const a = path.find(node => node instanceof HTMLAnchorElement);
    if (!a) return;
    const placement = path.includes(document.querySelector('header')) ? 'header' :
      a.closest('footer') ? 'footer' : a.closest('#projects') ? 'projects' : 'content';
    if (a.protocol === 'tel:') track('phone_click',placement);
    else if (a.protocol === 'mailto:') track('email_click',placement);
    else if (a.hostname === 'wa.me') track('whatsapp_click',placement);
    else if (a.origin === location.origin && a.hash === '#contact') track('quote_click',placement);
  }, true);
  document.addEventListener('gt:quote-whatsapp', () => track('quote_whatsapp_open','form'));
  function apply(value) {
    choice = value;
    if (choice === 'yes') start();
    else window['ga-disable-' + id] = true;
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(e.newValue);
  });
  if (choice === 'yes') start();

  const mobileStyle = document.createElement('style');
  mobileStyle.textContent = `
    @media(max-width:760px),(max-height:500px){
      body .gt-cookie{box-sizing:border-box;max-height:48dvh;overflow:auto;padding:12px;border-radius:10px;background:white;color:#17191b}
      body .gt-cookie p{font:15px/1.35 Arial,sans-serif;margin:0;color:inherit}
      body .gt-cookie button{font:15px Arial;min-height:44px;padding:6px 10px;margin:8px 6px 0 0;border:1px solid #666;border-radius:6px;background:#eee;color:#17191b}
      .gt-cookie-settings{min-height:44px}
    }`;
  document.head.append(mobileStyle);
  function panel() {
    document.querySelector('.gt-cookie')?.remove();
    const box = document.createElement('section');
    box.className = 'gt-cookie';
    box.setAttribute('aria-label',ro ? 'Preferințe cookie' : 'Настройки cookie');
    const p = document.createElement('p');
    p.textContent = ro ? 'Permiteți Google Analytics să măsoare vizitele, interacțiunile cu produsele, coșul, descărcările PDF și clicurile de contact?' :
      'Разрешить Google Analytics учитывать посещения, действия с товарами и корзиной, скачивания PDF и нажатия на кнопки связи?';
    box.append(p);
    for (const [label,value] of [[ro?'Accept':'Разрешить','yes'],[ro?'Refuz':'Отклонить','no']]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => {
        try { localStorage.setItem(key,value); } catch {}
        apply(value);
        box.remove();
      };
      box.append(button);
    }
    document.body.append(box);
  }
  if (!choice) panel();
  const settings = document.createElement('button');
  settings.classList.add("gt-cookie-settings");
  settings.textContent = ro ? 'Setări cookie' : 'Настройки cookie';
  settings.onclick = panel;
  (document.querySelector('footer') || document.body).append(settings);
})();
