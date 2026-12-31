import {$,el,show,num,value,copy,opts,listen,numbers,stat,notify} from './ui.js'
import {income,currencyTable,seoulDay,kstTime,localTime,pad,format,days} from './core.js'
function warn(text=''){
  $('error').hidden=!text;show('error',text)
  $('copy').disabled=!!text
}
function exchange(){
  const currencies={JPY:'일본 엔',USD:'미국 달러',EUR:'유로',CNY:'중국 위안',THB:'태국 바트',GBP:'영국 파운드',SGD:'싱가포르 달러',AUD:'호주 달러',CAD:'캐나다 달러',HKD:'홍콩 달러',CHF:'스위스 프랑',IDR:'인도네시아 루피아',MYR:'말레이시아 링깃',PHP:'필리핀 페소'}
  const coins=Object.keys(currencies)
  opts('currency',Object.fromEntries(coins.map(k=>[k,currencies[k]+' ('+k+')'])),'JPY')
  const price=(v)=>format(v)+'원'
  let source,call,summary='',pending=false
  function render(){
    const k=value('currency')
    $('stats').replaceChildren();$('price').replaceChildren()
    show('caption','1 '+k+'당 원화 (원)')
    if(!numbers(['amount','rate','fee'])){
      show('sum',pending?'조회 중…':'계산 대기')
      if(!pending)warn('금액은 0~100억, 수수료는 0~100% 범위로 입력하고 양수 환율을 확인하세요.')
      else{warn();$('copy').disabled=true}
      return
    }
    warn()
    const rate=num('rate'),fee=num('fee'),a=num('amount')
    const {sum,fee:cost,won}=income(a,rate,fee)
    show('sum',price(sum))
    $('stats').append(stat('수수료 제외',price(won)),stat('추가 수수료',price(cost)))
    const unit=k==='IDR'?10000:k==='JPY'?100:['THB','PHP'].includes(k)?10:1
    const pairs=[1,5,10,30,50,100].map(v=>[format(v*unit)+' '+k,price(income(v*unit,rate,fee).sum)])
    $('price').append(...pairs.map(p=>stat(...p)))
    summary=[$('date').textContent,'수수료 '+fee+'% 포함',format(a)+' '+k+' = '+price(sum),...pairs.map(p=>p.join(' = '))].join('\n')
  }
  function apply(){
    const k=value('currency')
    const rate=source?.rates[k]
    $('rate').value=rate?Number(rate.toFixed(8)):''
    if(rate)show('date',source.date+' ECB 기준 · 1 '+k+' = '+Number(rate.toFixed(8))+'원')
    else show('date',pending?'참고 환율을 조회하고 있어요.':'조회할 수 없습니다. 1단위당 원화 가격을 직접 입력하세요.')
    render()
  }
  async function refresh(){
    call?.abort()
    const request=new AbortController()
    call=request;pending=true;source=null;apply()
    const end=setTimeout(()=>request.abort(),10000)
    try{
      const query=new URLSearchParams({base:'EUR',quotes:coins.filter(c=>c!=='EUR').concat('KRW').join(','),providers:'ECB'})
      const res=await fetch('https://api.frankfurter.dev/v2/rates?'+query,{referrerPolicy:'no-referrer',signal:request.signal})
      if(!res.ok)throw Error('rate source unavailable')
      const data=currencyTable(await res.json())
      if(call===request)source=data
    }catch{if(call===request)source=null}
    finally{
      clearTimeout(end)
      if(call===request){call=null;pending=false;apply()}
    }
  }
  listen('currency',apply,'change')
  listen('refresh',refresh)
  listen('rate',()=>{
    call?.abort();call=null;pending=false
    show('date','직접 입력 · 1 '+value('currency')+' = '+value('rate')+'원');render()
  },'input')
  for(const id of ['fee','amount'])listen(id,render,'input')
  listen('copy',()=>copy(summary))
  refresh()
}
function clock(){
  const cities={'Asia/Tokyo':'도쿄','Asia/Singapore':'싱가포르','Asia/Hong_Kong':'홍콩','Asia/Shanghai':'상하이','Asia/Taipei':'타이베이','Asia/Bangkok':'방콕','Asia/Ho_Chi_Minh':'호찌민','Asia/Kolkata':'뉴델리','Asia/Dubai':'두바이','Europe/London':'런던','Europe/Paris':'파리','Europe/Berlin':'베를린','Europe/Madrid':'마드리드','Europe/Rome':'로마','America/New_York':'뉴욕','America/Chicago':'시카고','America/Los_Angeles':'로스앤젤레스','America/Toronto':'토론토','America/Vancouver':'밴쿠버','Pacific/Honolulu':'호놀룰루','America/Sao_Paulo':'상파울루','Australia/Sydney':'시드니','Pacific/Auckland':'오클랜드','Africa/Johannesburg':'요하네스버그','UTC':'UTC'}
  opts('city1',cities,'America/New_York');opts('city2',cities,'Europe/London')
  let message
  function render(){
    $('stats').replaceChildren();$('slots').replaceChildren()
    if(!$('date').validity.valid||!$('time').validity.valid)return warn('서울 날짜와 시각을 확인하세요.')
    if(value('city1')===value('city2'))return warn('서로 다른 두 도시를 선택하세요.')
    warn()
    const date=value('date'),at=kstTime(date,value('time'))
    const zones=['Asia/Seoul',value('city1'),value('city2')]
    const pairs=zones.map(z=>{
      const t=localTime(at,z)
      const gap=days(date,t.iso).gap
      const delta=gap===-1?'전날':gap===1?'다음 날':gap===-2?'이틀 전':''
      return [cities[z]||'서울',t.iso+' ('+t.weekday+') '+t.hm+(delta?' · '+delta:'')]
    })
    $('stats').append(...pairs.map(p=>stat(...p)))
    message=pairs.map(p=>p.join(' ')).join('\n')
    const available=[]
    for(let h=8;h<22;h++){
      const hm=pad(h)+':00',d=kstTime(date,hm)
      if(zones.every(zone=>{const {hour}=localTime(d,zone);return hour>=8&&hour<22})){
        const b=el('button','chip',hm)
        b.onclick=()=>{$('time').value=hm;render()}
        b.setAttribute('aria-pressed',String(hm===value('time')))
        available.push(b)
      }
    }
    $('slots').className='row'
    $('slots').append(...(available.length?available:[el('p','quiet','세 도시가 모두 깨어 있는 시간대가 겹치지 않아요. 다른 도시 조합을 선택해 보세요.')]))
  }
  function now(){
    const t=Date.now()
    $('date').value=seoulDay(t);$('time').value=localTime(t,'Asia/Seoul').hm;render()
  }
  listen('now',now);listen('work',render,'input');listen('copy',()=>copy(message));now()
}
function packing(){
  const selected=new Set(),extra=[]
  function count(){
    const total=$('list').querySelectorAll('input').length,n=$('list').querySelectorAll('input:checked').length
    show('count',n+' / '+total+'개');$('bar').max=Math.max(1,total);$('bar').value=n
  }
  function render(){
    $('list').replaceChildren()
    if(!numbers(['days'])){count();$('print').disabled=true;return warn('여행 일수는 1~60일 사이로 입력하세요.')}
    warn();$('print').disabled=false
    const d=num('days'),wash=$('wash').checked
    const changes=Math.min(d-1,wash?3:60)
    const clothes=['잠옷','세면도구','여분 양말 '+changes+'켤레','여분 속옷 '+changes+'벌','여벌 상의 '+Math.ceil(changes/2)+'벌']
    const groups=[
      ['출발 전',value('region')==='overseas'?['여권','예약 내역','현지 결제 수단','통신 수단 확인','현지 콘센트 규격 확인']:['신분증','교통·숙박 예약 내역','결제 수단']],
      ['기본',['휴대폰','충전기','개인 위생용품','접이식 가방','작은 우산']],
      ['숙박',d>1?clothes:[]],
      ['활동',[
        ...($('water').checked?['수영복','방수 주머니','물놀이용 신발']:[]),
        ...($('cold').checked?['장갑','목도리','보온용 겉옷']:[]),
        ...($('work-trip').checked?['노트북','노트북 충전기','발표 자료 사본']:[]),
        ...(wash&&d>1?['세탁망','세탁용품']:[])
      ]],['개인 준비물',extra]
    ]
    for(const [name,items] of groups){
      if(!items.length)continue
      const group=el('div','pack-group')
      group.append(el('h3','',name))
      for(const item of items){
        const key=name+'|'+item,row=el('div','spread'),label=el('label','check'),b=el('input')
        b.type='checkbox';b.checked=selected.has(key)
        b.onchange=()=>{if(b.checked)selected.add(key);else selected.delete(key);count()}
        label.append(b,el('span','',item));row.append(label)
        if(items===extra){
          const del=el('button','subtle','삭제')
          del.ariaLabel=item+' 삭제'
          del.onclick=()=>{extra.splice(extra.indexOf(item),1);selected.delete(key);render()}
          row.append(del)
        }
        group.append(row)
      }
      $('list').append(group)
    }
    count()
  }
  function add(){
    const text=value('extra').trim()
    if(!text)return notify('추가할 준비물을 적어 주세요.')
    if(extra.includes(text))return notify('이미 추가한 준비물입니다.')
    if(extra.length>=50)return notify('개인 준비물은 50개까지 추가할 수 있어요.')
    extra.push(text);$('extra').value='';render();$('extra').focus()
  }
  listen('extra',e=>{if(e.key==='Enter'&&!e.isComposing)add()},'keydown')
  listen('add',add)
  listen('work',e=>{if(e.target.id!=='extra'&&!$('list').contains(e.target))render()},'input')
  listen('print',()=>window.print())
  listen('copy',()=>copy(num('days')+'일 여행 준비물\n'+[...$('list').querySelectorAll('h3,label')].map(b=>{
    if(b.tagName==='H3')return '\n'+b.innerText
    return (b.querySelector('input').checked?'☑ ':'☐ ')+b.innerText
  }).join('\n')))
  render()
}
;({exchange,clock,packing})[document.body.dataset.tool]()
