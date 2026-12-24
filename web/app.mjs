import {el,make,fmt,select,start,failed,exportCSV} from './common.mjs';
import {number,change,quarters,trend} from './model.mjs';
const val=id=>el(id).value,unique=a=>[...new Set(a)],opts=a=>a.map(k=>[k,k]);
const label=s=>s.startsWith('Emergency Department')?'ED visits':s.startsWith('Emergency Medical')?'EMS responses':s;
function bars(target,points,selected,action){
 const peak=Math.max(1,...points.map(p=>number(p[1])?p[1]:0));
 target.replaceChildren(...points.map(([k,v])=>{
  let b=make(action?'button':'div',null,'bar'),i=make('i');i.style.height=(number(v)?v/peak*73:0)+'px';
  b.append(make('b',fmt(v)),i,make('span',k.slice(0,4)));b.title=k+' · '+fmt(v);
  if(action){b.setAttribute('aria-pressed',selected===k);b.onclick=()=>action(k);b.setAttribute('aria-label',b.title)}
  return b
 }));target.scrollLeft=target.scrollWidth
}
start((d,old,link,params,edition)=>{
 const keys=Object.keys(d.data).map(k=>k.split('|')),get=(s,u)=>d.data[[val('drug'),val('region'),s,u].join('|')]||{};
 const sync=()=>link(Object.fromEntries(['drug','region','period','place','unit'].map(k=>[k,val(k)])));
 select('drug',opts(unique(keys.map(r=>r[0]))),params.get('drug'));
 select('place',opts(Object.keys(d.calls.rows)),params.get('place')||d.community);
 el('pdf').href=d.bc;el('zip').href=d.phac;
 el('unit').value=params.get('unit')==='Number'?'Number':'Crude rate';
 function update(region,q){
  const available=keys.filter(r=>r[0]===val('drug'));
  select('region',opts(unique(available.map(r=>r[1]))),region);
  const set=available.filter(r=>r[1]===val('region'));
  const sources=unique(set.map(r=>r[2])).sort((a,b)=>a.localeCompare(b));
  const periods=quarters(sources.flatMap(s=>Object.keys(get(s,'Number'))));
  select('period',opts(periods),q);
  el('legend').textContent='PHAC · '+d.updated+' · counts';
  const pick=val('period'),prev=String(+pick.slice(0,4)-1)+pick.slice(4);
  el('heading').textContent=val('drug')+' in '+val('region')+' · '+pick;
  let revisions=0;
  el('strips').replaceChildren(...sources.map(s=>{
   const a=get(s,'Number'),node=make('div',null,'strip'),info=make('div'),plot=make('div',null,'bars');
   info.append(make('h3',label(s)),make('b',fmt(a[pick]),'big'),make('small',change(a[pick],a[prev])+' vs '+prev));
   const before=old?.data[[val('drug'),val('region'),s,'Number'].join('|')];
   if(before)revisions+=Object.keys(a).filter(k=>k.includes(' Q')&&k in before&&before[k]!==a[k]).length;
   bars(plot,trend(a,pick),pick,k=>{update(val('region'),k);el('strips').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})});
   node.append(info,plot);return node
  }));
  el('revision').textContent=old?revisions+' previously published quarterly cells changed for this selection.':'Baseline capture. Earlier publisher revisions are unknown.';
  const unit=val('unit'),cols=sources.filter(s=>Object.keys(get(s,unit)).length);
  el('annualnote').textContent=unit==='Number'?'Published annual counts by outcome.':'Crude rates per 100,000 people. Only published rates are shown.';
  const table=el('annual');table.replaceChildren();
  function row(a,t){const tr=make('tr');tr.append(...a.map(x=>make(t,fmt(x))));table.append(tr)}
  row(['Year',...cols.map(label)],'th');
  const years=unique(cols.flatMap(s=>Object.keys(get(s,unit)))).filter(k=>/^\d{4}$/.test(k)).sort().reverse();
  years.forEach(y=>row([y,...cols.map(s=>get(s,unit)[y])],'td'));
  if(!years.length)row(['No full years reported'],'td');
  el('csv').onclick=()=>exportCSV('PHAC-'+edition.edition,[['Substance','Region','Source','Unit','Period','Value','Release','File'],...set.flatMap(r=>Object.entries(d.data[r.join('|')]).map(([k,v])=>[...r,k,v,d.updated,d.phac]))]);sync()
 }
 function local(){
  const a=d.calls.rows[val('place')],series=d.calls.years.map((y,i)=>[y,a[i]]);
  el('localstat').textContent=val('place')+' · '+fmt(a.at(-1))+' responses in '+d.calls.years.at(-1)+' ('+change(a.at(-1),a.at(-2))+' vs '+d.calls.years.at(-2)+')';
  bars(el('local'),series);
  el('callcsv').onclick=()=>exportCSV('BCEHS-calls',[['Community','Year','Calls','File'],...series.map(r=>[val('place'),...r,d.bc])]);sync()
 }
 for(const k of ['period','region','unit','drug'])el(k).onchange=()=>update(val('region'),val('period'));
 el('place').onchange=local;update(params.get('region')||'Canada',params.get('period'));local()
}).catch(failed)
