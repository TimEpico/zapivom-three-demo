import json
from pathlib import Path
from bs4 import BeautifulSoup
from PIL import Image

data=json.loads(Path('menu.json').read_text())
items=[x for c in data for x in c['items']]
assert len(items)==261 and len(data)==33
photos={0,1,11,12,13,14,15,16,25,26,27,28,34,38,42,48,52,63,64,69,75,118}
for x in items:
    if x['pic'] is not None:
        photos.add(x['pic'])
    assert x['prices'] and min(x['prices'])>0
    assert len(x['prices'])==len(x['units']) or x['name']=='Сет настоек'
    assert ' - ' not in x['name']
for i in photos:
    with Image.open(f'img/{i}.webp') as im:
        im.load()
s=BeautifulSoup(Path('index.html').read_text(),'html.parser')
for a in s.select('a[href^="#"]'):
    assert s.find(id=a['href'][1:])
assert len(s.select('template h3'))>=3
assert 'Бананово-молочный шейк' in str(s)
assert 'Сало по-домашнему' in str(s)
print(len(items),'позиций,',len(photos),'изображений WebP')
