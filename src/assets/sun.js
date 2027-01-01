import {$,el,show,value,listen,opts,stat,copy,buttons} from './ui.js'
import {places,placeToday,solarWeek,sunUrl} from './trip-core.js'
import {plusDay} from './core.js'

let pending=null,rows=[],busyUntil=0,customDate=false
const cache=new Map()
const site=() => places[value('location')]
const fields=d=>[['아침 골든아워',d.morning],['저녁 골든아워',d.evening],['저녁 블루아워',d.blue],['낮 길이',d.length],['해가 가장 높은 시각',d.noon],['시민박명 시작 · 끝',d.dawn+' ~ '+d.dusk]]
function showDay(i){
  const d=rows[i],name=site()[0]
  show('sun-date',name+' · '+d.iso+' ('+d.day+')')
  show('rise',d.rise);show('set',d.set)
  $('sun-table').replaceChildren(...fields(d).map(pair=>stat(...pair)))
  $('sun-intro').hidden=true;$('sun-output').hidden=false;$('copy').disabled=false
  for(const [index,b] of [...$('sun-days').children].entries())b.setAttribute('aria-pressed',String(i===index))
  $('copy').onclick=()=>copy([$('sun-date').textContent+' 현지 시각','일출 '+d.rise+' · 일몰 '+d.set,
    ...fields(d).map(a=>a.join(' ')),'자료 · Sunrise-Sunset.org',location.origin+location.pathname].join('\n'))
}
function render(list){
  rows=list;show('sun-state',site()[0]+' 현지 시각 · 아래 날짜를 누르면 자세히 볼 수 있어요.')
  $('sun-days').replaceChildren(...rows.map((d,i)=>{
    const b=el('button','sun-row')
    b.append(el('b','',d.iso.slice(5).replace('-','/')+' '+d.day),el('span','',d.rise),el('span','',d.set))
    b.ariaLabel=d.iso+' 일출 '+d.rise+' 일몰 '+d.set+' 선택';b.onclick=()=>showDay(i)
    return b
  }))
  $('seven').hidden=false
  showDay(0)
}
function cancel(){
  pending?.abort();pending=null
  $('sun-intro').hidden=false;$('copy').disabled=true;$('sun-output').hidden=$('seven').hidden=true;$('look').disabled=false
  show('sun-state','날짜와 도시를 고른 뒤 조회해 주세요.')
  show('zone',site()[3]+' · '+site()[1]+'°, '+site()[2]+'°')
}
async function getWeek(){
  cancel()
  const place=value('location'),date=value('date')
  if(!$('date').validity.valid){show('sun-state','2000년부터 2099년까지의 날짜를 선택하세요.');return}
  const url=sunUrl(place,date)
  if(cache.has(url)){render(cache.get(url));return}
  if(Date.now()<busyUntil){show('sun-state','요청이 많습니다. '+Math.ceil((busyUntil-Date.now())/1000)+'초 뒤에 다시 확인하세요.');return}
  const req=new AbortController();pending=req
  const t=setTimeout(()=>req.abort(),12000)
  $('look').disabled=true;show('sun-state','일주일치 일출과 일몰을 한 번에 확인하고 있어요.')
  try{
    const res=await fetch(url,{signal:req.signal,referrerPolicy:'no-referrer'})
    if(res.status===429)busyUntil=Date.now()+1000*(Number(res.headers.get('retry-after'))||60)
    if(!res.ok)throw Error('HTTP '+res.status)
    const result=solarWeek(await res.json(),place,date)
    if(req!==pending)return
    if(cache.size>=12)cache.delete(cache.keys().next().value)
    cache.set(url,result);render(result)
  }catch{
    if(req===pending)show('sun-state',busyUntil>Date.now()?'조회 요청이 많아요. 잠시 후 다시 시도하세요.':'자료를 가져오지 못했어요. 연결을 확인하고 다시 조회하거나 아래 원자료 링크를 확인하세요.')
  }finally{
    clearTimeout(t)
    if(req===pending){pending=null;$('look').disabled=false}
  }
}
opts('location',Object.fromEntries(Object.entries(places).map(([key,v])=>[key,v[0]])),'seoul')
listen('location',()=>{if(!customDate)$('date').value=placeToday(site()[3]);cancel()},'change')
listen('date',()=>{customDate=true;cancel()},'input')
buttons('sun-quick',n=>{customDate=n!=='0';$('date').value=plusDay(placeToday(site()[3]),Number(n));cancel()})
listen('look',getWeek)
$('date').value=placeToday(site()[3])
cancel()
