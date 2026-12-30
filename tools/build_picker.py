"""Generate localized picker data from published catalog pages. Requires BeautifulSoup."""
import json,re
from pathlib import Path
from urllib.parse import urljoin
from bs4 import BeautifulSoup as Soup

root=Path(__file__).resolve().parents[1]
def read(file):
    return Soup(file.read_text(),'html.parser')

for lang in ('ru','ro'):
    folder=root if lang=='ru' else root/'ro'
    maha=read(folder/'maha.html')
    rows={}
    for brand in ['ceegos','maha','hunter','trommelberg','mzb','yokistar']:
        for f in sorted((folder/brand).glob('*.html')):
            if f.name in ['model-gone.html','standard-alignment.html']:continue
            page=read(f)
            link=page.select_one('main a')
            task=link.text.strip('← ')
            kind=''
            ref=link['href'].split('#')[-1]
            if brand=='maha':
                sub=maha.find('a',href='#'+ref)
                if sub:kind=sub.text.strip(' →')
            elif brand=='ceegos':
                kind=task
                task='Автоподъёмники' if lang=='ru' else 'Elevatoare'
            elif brand=='yokistar':
                kind=page.title.text.split(' — ')[-1].split(' |')[0]
            elif brand=='hunter':
                if f.name=='ultimate-adas.html':task='ADAS'
                for extra in page.h1.select('span[style]'):extra.decompose()
            elif brand=='trommelberg' and f.stem=='pl1390h':
                task='Шиномонтажные станки' if lang=='ru' else 'Mașini de dejantat'
                kind='Аксессуары' if lang=='ru' else 'Accesorii'
            task={'Elevatoare și echipamente':'Elevatoare','Echilibrare':'Mașini de echilibrat',
                  'Echilibrarea roților':'Mașini de echilibrat','Montarea anvelopelor':'Mașini de dejantat'}.get(task,task)
            if brand=='ceegos':
                kind=kind.removesuffix(' подъёмники').removeprefix('Elevatoare ')
                kind=kind[0].upper()+kind[1:]
            name=' '.join(page.h1.text.split())
            if not name.lower().startswith(brand):name=brand.upper()+' '+name
            name=name.replace('CEEGOS','CEEGOS ').replace('  ',' ')
            specs={}
            for dt in page.select('main dt'):
                dd=dt.find_next_sibling('dd')
                if dd and len(dd.text)<60:
                    specs.setdefault(dt.text.strip(),dd.text.strip())
                if len(specs)>=6:break
            path=brand+'/'+f.name
            image=page.select_one('main img[src]')
            img=urljoin('/'+f.relative_to(root).as_posix(),image['src']) if image else ''
            if not img.startswith('/') or not (root/img.lstrip('/')).is_file():img=''
            rows[path]=dict(name=name,task=task,kind=kind,image=img,specs=specs)
    for card in read(folder/'welding.html').select('article[id]'):
        rows['welding.html#'+card['id']]=dict(name='CEEGOS '+card.h2.text,task='Сварка' if lang=='ru' else 'Sudură',kind='',image='',specs={})
    print(lang,len(rows),sorted(set(x['task'] for x in rows.values())))
    (root/'assets/picker'/f'{lang}.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')

# Keep item names and categories consistent across languages in GA4.
picker=root/'assets/picker'
catalog=json.loads((picker/'ru.json').read_text())
(picker/'metrics.json').write_text(json.dumps({
    key:[item['name'],item['task']] for key,item in catalog.items()
},ensure_ascii=False,indent=2)+'\n')
