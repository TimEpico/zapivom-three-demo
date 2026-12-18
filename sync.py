"""Read the public menu and reject ambiguous changes before updating prices."""
import argparse, json, re, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup
def read(url):
    return subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','25',url]).decode()
def fetch(category,loader=read):
    soup=BeautifulSoup(loader(category['url']),'html.parser')
    # One brandy has no opening tr in the source.
    cells=soup.select('td.os')
    assert len(cells)==len(soup.select('td.pr'))==len(category['items']),category['url']
    out=[]
    for cell,item in zip(cells,category['items']):
        name=' '.join(cell.h3.text.split())
        assert name==' '.join(item['source'].split()),name
        pr=cell.find_next('td',class_='pr')
        vol=cell.find_next_sibling('td',class_='vol')
        values=re.findall(r'(\d+(?:/\d+)?)\s*р',pr.get_text(' ',strip=True))
        units=[x.get_text(strip=True) for x in ([vol] if vol else pr.select('.vol')) if x.get_text(strip=True)]
        if units==['300/500']:units=['300/500 мл']
        units=[re.sub(r'\s*(гр?\.?|мл|шт\.)$',r' \1',u).replace('гр.','г').replace('г.','г') for u in units]
        if len(values)==1 and '/' in values[0]:
            values=values[0].split('/')
            units=[v+' мл' for v in units[0].split()[0].split('/')]
        assert values and (len(values)==len(units) or (not units and name=='СЕТ НАСТОЕК')),(name,values,units)
        out.append((list(map(int,values)),units))
    return out
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--apply',action='store_true')
    args=parser.parse_args()
    file=Path('menu.json')
    data=json.loads(file.read_text())
    with ThreadPoolExecutor(4) as pool:
        for c,rows in zip(data,pool.map(fetch,data)):
            for item,(prices,units) in zip(c['items'],rows):
                if units!=item['units'] or len(prices)!=len(item['prices']):
                    raise ValueError('Изменилась порция '+item['name'])
                if prices!=item['prices']:
                    print(item['name'],item['prices'],'→',prices)
                    item['prices']=prices
    if args.apply:
        tmp=file.with_suffix('.tmp')
        tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2))
        tmp.replace(file)
    print('Проверено позиций',sum(len(c['items']) for c in data))
if __name__=='__main__':main()
