"""Preserve PHAC aggregate cells, including their suppression status."""
import csv, io, re, subprocess, zipfile
from history import CONFIG, previous, read, save

def national(raw):
    z=zipfile.ZipFile(io.BytesIO(raw))
    updated=re.search(r'Last updated: (.+)',z.read('README.txt').decode())[1].strip()
    data={}
    for r in csv.DictReader(io.StringIO(z.read('SubstanceHarmsData.csv').decode('utf-8-sig'))):
        if r['Specific_Measure']!='Overall numbers': continue
        key='|'.join(r[k] for k in ['Substance','Region','Source','Unit'])
        t=r['Year_Quarter']
        v=r['Value']
        if r['Aggregator'] or r['Disaggregator'] or t in data.setdefault(key,{}): raise ValueError('Ambiguous measure')
        if v not in ['n/a','Suppr.']:
            v=int(v) if r['Unit']=='Number' else float(v)
            if v<0:raise ValueError('Invalid measure')
        if not re.match(r'^\d{4}($| Q[1-4]$| \(Jan to )',t):raise ValueError('Bad period '+t)
        data[key][t]=v
    if len(data)<100:raise ValueError('Short extract')
    for s in ['Opioids','Stimulants']:
        if not all(any(key.startswith(s+'|Canada|'+outcome) for key in data) for outcome in ['Deaths','Hospitalizations','Emergency Department']):raise ValueError('Missing indicator')
    return data,updated

def local(raw):
    text=subprocess.run(['pdftotext','-layout','-','-'],input=raw,stdout=subprocess.PIPE,check=True).stdout.decode()
    text=re.sub(r'Kamloops First Nation\s*\n([\d, ]+)\nNo 1','Kamloops First Nation No 1  '+r'\1',text)
    rows={}
    for line in text.splitlines():
        parts=re.split(r'\s{2,}',line.strip())
        if parts[0]=='Top Communities':years=parts[1:]
        elif len(parts)>5:
            if len(parts)!=len(years)+1 or parts[0] in rows: raise ValueError('Check community name '+line)
            rows[parts[0]]=list(map(lambda x:int(x.replace(',','')),parts[1:]))
    if len(rows)<50 or 'Total' not in rows: raise ValueError('Incomplete report')
    if [sum(row[i] for k,row in rows.items() if k!='Total') for i in range(len(years))]!=rows['Total']: raise ValueError('Calls fail to reconcile')
    return dict(years=years,rows=rows)

def main(fetch=read):
    data,asof=national(fetch(CONFIG['phac']))
    calls=local(fetch(CONFIG['bc']))
    old=previous()
    if any(k not in data or not set(v).issubset(data[k]) for k,v in old.get('data',{}).items() if k.endswith('Number') and any(' Q' in p for p in v)):raise ValueError('Review dropped periods or regions')
    q=max(p for p in data['Opioids|Canada|Deaths|Number'] if ' Q' in p)
    save(dict(data=data,updated=asof,calls=calls,**CONFIG),sum(len(v) for v in data.values()),q)
if __name__=='__main__':main()
