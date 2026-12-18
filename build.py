from pathlib import Path
import json,re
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
Path('index.html').write_text(page)
