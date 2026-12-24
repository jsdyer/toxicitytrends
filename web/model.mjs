export const number=v=>typeof v==='number'&&Number.isFinite(v)
export function change(a,b){return number(a)&&number(b)?(a>b?'+':'')+(a-b).toLocaleString('en-CA'):'No comparison'}
export const quarters=keys=>[...new Set(keys.filter(k=>/^\d{4} Q[1-4]$/.test(k)))].sort().reverse()
export function trend(series,period){return quarters(Object.keys(series)).filter(x=>x.slice(-2)===period.slice(-2)).reverse().map(k=>[k,series[k]])}
