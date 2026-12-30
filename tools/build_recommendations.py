"""Rebuild shared RU/RO cross-sells after regenerating the picker catalog."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
picker = root / 'assets/picker'
ru, ro = [json.loads((picker / f'{lang}.json').read_text()) for lang in ('ru','ro')]
targets = dict(
    align='hunter/hawkeye-elite', lift='hunter/rx45', adas='hunter/ultimate-adas',
    balance='hunter/road-force-elite', tires='hunter/maverick', brake='hunter/autocomp-elite',
    truck='hunter/hawkeye-xl', hd='hunter/hd-elite', heavy='hunter/tcx640hd',
    inspection='maha/p864', light='maha/p1831', emissions='maha/p2172', shocks='maha/p1904',
    trucktest='maha/p1051', bike='maha/p941', dyno='maha/p1965',
    air='mzb/v-0.6-8', portable='mzb/fl-50', repair='ceegos/l-2040',
    booth='yokistar/ojade-o', prep='yokistar/ys-prh-b', dry='yokistar/ys-a10',
    mixing='yokistar/ys-m1', wheel='trommelberg/cb1950b', changer='trommelberg/1887itr')
rules = {
    'Сход-развал':'lift adas balance', 'ADAS':'align lift light',
    'Автоподъёмники':'brake tires balance', 'Проточка тормозов':'repair inspection shocks',
    'Шиномонтажные станки':'balance air align', 'Балансировочные стенды':'tires align air',
    'Компрессоры MZB':'changer wheel repair', 'Проверка автомобилей':'align lift balance',
    'Программы для СТО':'align balance tires', 'Проверка фар':'inspection emissions adas',
    'Тормозные стенды':'shocks light emissions', 'Контроль выбросов':'inspection light shocks',
    'Диагностика автомобилей':'inspection light emissions', 'Измерение мощности':'emissions inspection shocks',
    'Окрасочные камеры':'prep dry air', 'Зоны подготовки':'booth dry air',
    'Инфракрасные сушки':'prep booth air', 'Сварка':'prep dry booth'
}

def choose(path, item):
    kind,task = item['kind'],item['task']
    # Do not present unrelated repair equipment for parking or industrial installations.
    if kind in ('Парковочные','Промышленные камеры','Сельхозтехника и спецтехника'):
        return ''
    if task=='Окрасочные камеры' and kind!='Комнаты смешивания красок':
        return 'prep dry mixing'
    if kind in ('Мотоциклы','Для мотоциклов'):
        return 'bike dyno portable'
    if kind in ('Грузовые','Мобильные колонны','Грузовые автомобили') or path.startswith((
        'hunter/tcx6','hunter/heavy-duty','hunter/hd-elite','hunter/hawkeye-xl',
        'hunter/quick-check-commercial','trommelberg/1590','trommelberg/cb1448')):
        return 'truck hd heavy trucktest'
    if task=='Автоподъёмники' and (path.startswith('hunter/') or 'wa' in path):
        return 'align adas balance'
    if path.startswith('trommelberg/'):
        return 'changer air align' if task=='Балансировочные стенды' else 'wheel air align'
    return rules[task]

products, groups = {}, {}
for key, slug in targets.items():
    path = slug+'.html'
    item = ru[path]
    image = '/assets/hunter/elite/mobile.webp' if key=='align' else item['image']
    assert all((root / folder / path).is_file() for folder in ('','ro'))
    assert (root / image.lstrip('/')).is_file(), image
    products[key] = dict(id=path, image=image, name=[item['name'],ro[path]['name']],
                         task=[item['task'],ro[path]['task']])
assert ru.keys()==ro.keys()
for path,item in ru.items():
    keys = [k for k in choose(path,item).split() if k=='mixing' or ru[products[k]['id']]['task']!=item['task']][:3]
    if keys:
        groups[path.split('#')[0]] = keys
products = {k:v for k,v in products.items() if any(k in keys for keys in groups.values())}
(picker/'recommendations.json').write_text(json.dumps(dict(products=products,groups=groups),ensure_ascii=False,indent=2)+'\n')
print(len(groups),'pages per language')
