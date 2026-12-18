from pathlib import Path
import base64,json,re,hashlib
def layout(text):
    return re.sub(r'(?<!\w)([вксоуаияВКСОУАИЯ]) (?=[А-ЯЁа-яё«0-9])',r'\1 ',text)
menu=json.loads(Path('menu.json').read_text())
for c in menu:
    del c['url']
    for item in c['items']:
        del item['source']
        item['desc']=layout(item['desc'])
        item['name']=layout(item['name'])
page=layout(Path('page.html').read_text()).replace('POLICYHERE',Path('policy.html').read_text()).replace('DATAHERE',json.dumps(menu,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
logo = 'data:image/png;base64,' + base64.b64encode(Path('logo.png').read_bytes()).decode('ascii')
page = page.replace('"logo.png"', '"' + logo + '"')
# Keep cached scripts and styles in sync with the generated page.
for asset in ('app.js', 'style.css', './scene.js'):
    version = hashlib.sha256(Path(asset).read_bytes()).hexdigest()[:12]
    page = page.replace(f'"{asset}"', f'"{asset}?v={version}"', 1)
Path('index.html').write_text(page)
