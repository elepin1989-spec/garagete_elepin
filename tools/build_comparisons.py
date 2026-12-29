"""Rebuild the localized product tables from the static product pages (beautifulsoup4)."""
import json
from collections import defaultdict
from pathlib import Path
from bs4 import BeautifulSoup

root = Path(__file__).resolve().parents[1]
out = root / 'assets/compare'
for brand in 'hunter maha ceegos mzb trommelberg yokistar'.split():
    groups = defaultdict(list)
    records = {'ru': {}, 'ro': {}}
    for path in sorted((root / brand).glob('*.html')):
        for lang, folder in [('ru', root), ('ro', root / 'ro')]:
            doc = BeautifulSoup((folder / brand / path.name).read_text(), 'html.parser')
            if not doc.dt or not doc.h1:
                continue
            if brand == 'hunter':
                for extra in doc.h1.select('span[style]'):
                    extra.decompose()
            name = ' '.join(doc.h1.text.split()).removeprefix('CEEGOS').strip()
            specs = {}
            for dt in doc.select('main dt'):
                dd = dt.find_next_sibling('dd')
                if not dd:
                    continue
                key = ' '.join(dt.text.split())
                value = ' '.join(dd.text.split())
                if value and key:
                    values = specs.setdefault(key, [])
                    if value not in values:
                        values.append(value)
            if not specs or not name:
                continue
            records[lang][path.name] = [name, {k:' / '.join(v) for k,v in specs.items()}]
            if lang == 'ru':
                link = doc.select_one('main a')
                group = link.text.strip().replace('К балансировочным стендам','Балансировочные стенды')
                if brand == 'maha':
                    group = link['href'].split('#')[-1]
                if brand == 'yokistar':
                    group = doc.title.text.split(' — ')[-1].split(' |')[0]
                groups[group].append(path.name)
    common = records['ru'].keys() & records['ro'].keys()
    sets = [[k for k in g if k in common] for g in groups.values()]
    sets = [g for g in sets if len(g)>1]
    def compatible(a, b):
        return a != b and all(items[a][1].keys() & items[b][1].keys() for items in records.values())

    peers = {a: [b for b in group if compatible(a, b)] for group in sets for a in group}
    print(brand, sum(bool(v) for v in peers.values()))
    for lang, items in records.items():
        data = {}
        for k, options in peers.items():
            if options:
                data[k] = [*items[k], sorted(options, key=lambda b: -len(items[k][1].keys() & items[b][1].keys()))]
        (out / f'{brand}-{lang}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
