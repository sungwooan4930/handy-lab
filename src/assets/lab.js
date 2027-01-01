import {$,el,show,value,num,listen,buttons,numbers,onInput,stat,copy,notify} from './ui.js'
import {format as fmt,textStats,tilePlan,days,plusDay,seoulDay,settle,contrast,alternative} from './core.js'

function problem(text=''){
  $('error').hidden=!text;show('error',text)
  if($('copy'))$('copy').disabled=!!text
}
function text(){
  function compute(){
    const s=textStats(value('text'),$('crlf').checked)
    const metric=value('metric'),unit=metric==='bytes'?'B':'자',v=s[metric]
    $('stats').replaceChildren(...Object.entries({chars:'공백 포함',compact:'공백 제외',bytes:'UTF-8',words:'어절',lines:'줄'}).map(([k,label],i)=>stat(label,fmt(s[k])+['자','자',' B','개','줄'][i])))
    if(!numbers(['limit'])){show('remaining','목표 분량을 확인하세요.');$('bar').hidden=true;return}
    const delta=num('limit')-v
    $('bar').hidden=false;$('bar').max=num('limit');$('bar').value=v
    $('remaining').classList.toggle('danger',delta<0)
    show('remaining',fmt(Math.abs(delta))+unit+(delta<0?' 초과':' 남음'))
  }
  listen('example',()=>{
    if(value('text')&&!confirm('입력한 내용을 예문으로 바꿀까요?'))return
    $('text').value='오늘의 할 일은 하나.\n좋은 문장 한 줄을 남기기!';compute()
  })
  listen('copy',()=>copy(value('text')))
  onInput(compute)
}
function dates(){
  function calculate(){
    if(!['from','to'].every(id=>$(id).validity.valid)){
      problem('1900년부터 2200년 사이의 날짜를 선택하세요.')
      show('gap','계산 대기');$('stats').replaceChildren();$('anniversary').replaceChildren();return
    }
    problem()
    const a=value('from'),b=value('to'),v=days(a,b)
    show('gap',v.gap===0?'D-DAY':(v.gap>0?'D−':'D+')+fmt(Math.abs(v.gap)))
    $('stats').replaceChildren(stat('두 날짜의 차이',fmt(Math.abs(v.gap))+'일'),
      stat('양쪽 날짜 포함',fmt(v.count)+'일'),stat('양 끝 포함 월~금',fmt(v.weekdays)+'일'),
      stat('토요일과 일요일',fmt(v.count-v.weekdays)+'일'))
    $('anniversary').replaceChildren(...[50,100,200,365,1000].map(i=>stat(fmt(i)+'일째',plusDay(a,i-1))))
  }
  $('from').value=seoulDay();$('to').value=plusDay(seoulDay(),99)
  listen('today',()=>{$('from').value=seoulDay();calculate()})
  buttons('quick',n=>{
    if(!$('from').validity.valid)return problem('시작일을 먼저 확인하세요.')
    $('to').value=plusDay(value('from'),Number(n));calculate()
  })
  listen('copy',()=>copy(value('from')+' 기준 '+value('to')+'\n'+$('gap').innerText+'\n'+$('stats').innerText))
  onInput(calculate)
}
function floor(){
  const canvas=$('plan'),g=canvas.getContext('2d')
  function compute(){
    g.clearRect(0,0,canvas.width,canvas.height)
    if(!numbers(['w','h','tw','th','extra','box'])){
      problem('방은 1~5,000cm, 타일은 5~500cm로 입력하세요. 예비율은 0~100%, 박스당 수량은 1~1,000장입니다.')
      show('area','치수를 확인하세요.');$('stats').replaceChildren();canvas.hidden=true;return
    }
    problem();canvas.hidden=false
    const [x,y,t,u]=['w','h','tw','th'].map(k=>Math.round(num(k)*10))
    const plan=tilePlan(x,y,t,u,num('extra'),num('box'),$('center').checked)
    const {columns:m,rows:n}=plan
    show('area',fmt(plan.area)+' ㎡ · '+fmt(plan.area*.3025)+'평')
    const scale=Math.min(780/x,420/y)
    g.save();g.translate((840-x*scale)/2,(478-y*scale)/2)
    g.fillStyle='#15857d';g.fillRect(0,0,x*scale,y*scale)
    g.fillStyle='#9ae3ce';g.fillRect((m.first===t?0:m.first)*scale,(n.first===u?0:n.first)*scale,m.full*t*scale,n.full*u*scale)
    g.strokeStyle='#ffffff';g.lineWidth=Math.min(3,t*scale/6,u*scale/6);g.beginPath()
    for(let i=m.first;i<x;i+=t){g.moveTo(i*scale,0);g.lineTo(i*scale,y*scale)}
    for(let i=n.first;i<y;i+=u){g.moveTo(0,i*scale);g.lineTo(x*scale,i*scale)}
    g.stroke();g.strokeStyle='#126563';g.lineWidth=1;g.strokeRect(0,0,x*scale,y*scale);g.restore()
    const edge=(obj,width)=>obj.count===1||obj.last===width?fmt(obj.last/10):fmt(obj.first/10)+' / '+fmt(obj.last/10)
    const stats=[
      ['면적만 나눈 최소 수량',fmt(plan.minimum)+'장'],
      [m.count+'열 × '+n.count+'행',fmt(plan.pieces)+'장 (재단 '+fmt(plan.cut)+'장)'],
      ['가로 처음·끝 폭',edge(m,t)+' cm'],['세로 처음·끝 폭',edge(n,u)+' cm'],
      ['예비 '+num('extra')+'% 포함',fmt(plan.order)+'장'],['박스 단위 주문',fmt(plan.boxes)+'박스 · '+fmt(plan.boxed)+'장']]
    $('stats').replaceChildren(...stats.map(a=>stat(...a)))
    canvas.ariaLabel=stats[1].join(' ')+', 가장자리 폭은 아래 표 참조'
    $('copy').onclick=()=>copy('방 '+x/10+' × '+y/10+'cm, 타일 '+t/10+' × '+u/10+'cm\n'+$('area').textContent+'\n'+stats.map(a=>a.join(' ')).join('\n'))
  }
  buttons('sizes',s=>{$('tw').value=s==='3060'?30:s;$('th').value=s==='3060'?60:s;compute()})
  for(const [id,other,rate] of [['m2','py',.3025],['py','m2',1/.3025]]){
    listen(id,e=>{
      e.stopPropagation()
      const valid=numbers([id]);$(other).value=valid?Number((num(id)*rate).toFixed(4)):''
      show('unit',valid?'1㎡ = 0.3025평 · 소수점 넷째 자리까지 표시합니다.':'0에서 1,000,000 사이의 값을 입력하세요.')
    },'input')
  }
  onInput(compute)
}
function bills(){
  let size=3
  const labels=Array.from({length:10},(_,i)=>String.fromCharCode(65+i))
  let rounds=[{payer:0,amount:'54000',ids:new Set([0,1,2])},{payer:1,amount:'12500',ids:new Set([0,1])}]
  const ids=()=>Array.from({length:size},(_,i)=>i)
  const names=()=>ids().map(i=>String.fromCharCode(65+i)+(labels[i].trim()&&labels[i]!==String.fromCharCode(65+i)?' · '+labels[i].trim():''))
  let summary=''
  function compute(){
    try{
      const who=names()
      const {net,paid,total,costs,transfers}=settle(size,rounds.map(row=>({payer:row.payer,amount:Number(row.amount),members:ids().filter(i=>row.ids.has(i))})))
      problem();show('total','총 '+fmt(total)+'원')
      const pairs=transfers.map(t=>[who[t.from]+' 님이 '+who[t.to]+' 님에게',fmt(t.amount)+'원'])
      if(!pairs.length)pairs.push(['정산 완료','보낼 금액 없음'])
      $('payments').replaceChildren(...pairs.map(pair=>stat(...pair)))
      const shares=ids().map(i=>[who[i]+' (결제 '+fmt(paid[i])+'원)',fmt(paid[i]-net[i])+'원'])
      $('costs').replaceChildren(...shares.map(pair=>stat(...pair)))
      summary=['모임 정산 · 총 '+fmt(total)+'원',...pairs.map(p=>p.join(' ')),'','개인별 부담액',...shares.map(p=>p.join(' ')),...costs.map((row,i)=>(i+1)+'차 '+row.map((a,j)=>a?who[j]+' '+fmt(a)+'원':'').filter(Boolean).join(', '))].join('\n')
    }catch(e){
      problem(e.message);show('total','입력을 확인하세요.');$('payments').replaceChildren();$('costs').replaceChildren()
    }
  }
  function relabel(){
    const who=names()
    for(const field of $('bills').querySelectorAll('[data-person]'))field.textContent=who[+field.dataset.person]
    compute()
  }
  function render(){
    show('size',size+'명')
    $('less').disabled=size<=2;$('more').disabled=size>=10;$('new-bill').disabled=rounds.length>=12
    $('names').replaceChildren(...ids().map(i=>{
      const name=el('input')
      name.value=labels[i];name.maxLength=12;name.ariaLabel=String.fromCharCode(65+i)+' 이름';name.autocomplete='off'
      name.oninput=()=>{labels[i]=name.value;relabel()}
      return name
    }))
    $('bills').replaceChildren(...rounds.map((row,k)=>{
      const group=el('div','box stack')
      const header=el('div','spread')
      const del=el('button','subtle','삭제');del.disabled=rounds.length===1;del.ariaLabel=(k+1)+'차 삭제'
      del.onclick=()=>{rounds.splice(k,1);render()}
      header.append(el('b','',(k+1)+'차'),del)
      const form=el('div','duo')
      const payer=el('select'),amount=el('input')
      for(const i of ids()){
        const opt=new Option('',i,false,i===row.payer)
        opt.dataset.person=i;payer.append(opt)
      }
      payer.onchange=()=>{row.payer=+payer.value;compute()}
      amount.type='number';amount.inputMode='numeric';amount.value=row.amount;amount.min=1;amount.max=1e9
      amount.oninput=()=>{row.amount=amount.value;compute()}
      const labelA=el('label','','결제자'),labelB=el('label','','금액 (원)')
      labelA.append(payer);labelB.append(amount);form.append(labelA,labelB)
      const choices=el('div','row')
      for(const i of ids()){
        const label=el('label','check'),box=el('input'),txt=el('span')
        box.type='checkbox';box.checked=row.ids.has(i)
        box.onchange=()=>{if(box.checked)row.ids.add(i);else row.ids.delete(i);compute()}
        txt.dataset.person=i;label.append(box,txt);choices.append(label)
      }
      group.append(header,form,el('small','','함께 나눌 사람'),choices)
      return group
    }))
    relabel()
  }
  listen('less',()=>{if(size>2){size--;for(const row of rounds){row.ids.delete(size);if(row.payer===size)row.payer=0}render();notify('각 항목의 결제자와 참여자를 확인하세요.')}})
  listen('more',()=>{if(size<10){for(const row of rounds)row.ids.add(size);size++;render()}})
  listen('new-bill',()=>{if(rounds.length<12){rounds.push({payer:0,amount:'',ids:new Set(ids())});render();$('bills').lastChild.querySelector('input').focus()}})
  listen('copy',()=>copy(summary));render()
}
function contrastTool(){
  function compute(){
    for(const id of ['fg','bg']){
      const raw=value(id+'hex').trim()
      if(!/^#?[a-fA-F0-9]{6}$/.test(raw)){
        problem('색상 코드를 #123ABC처럼 여섯 자리로 입력하세요.')
        $('swatch').hidden=true
        show('ratio','코드 확인');$('stats').replaceChildren();$('recommend').replaceChildren();return
      }
      $(id).value='#'+raw.replace('#','')
    }
    problem()
    const fg=value('fg'),bg=value('bg'),ratio=contrast(fg,bg)
    $('swatch').hidden=false;$('swatch').style.background=bg;$('swatch').style.color=fg;show('headline',value('sample')||'미리보기')
    show('ratio',ratio.toFixed(3)+' : 1')
    const metrics=[['AA 일반 텍스트',4.5],['AA 큰 텍스트',3],['AAA 일반 텍스트',7],['AAA 큰 텍스트',4.5]]
    $('stats').replaceChildren(...metrics.map(([name,need])=>stat(name+' ('+need+' 이상)',ratio>=need?'충족':'미달')))
    $('recommend').replaceChildren()
    if(ratio<4.5){
      const alt=alternative(fg,bg,4.5)
      const b=el('button','secondary','추천 글자색 '+alt.toUpperCase()+' 적용')
      b.onclick=()=>{$('fghex').value=alt;compute()}
      $('recommend').append(b)
    }
    $('copy').onclick=()=>copy('글자 '+fg+' / 배경 '+bg+' / 명암비 '+ratio.toFixed(3)+':1\n'+$('stats').innerText)
  }
  for(const key of ['fg','bg'])listen(key,()=>$(key+'hex').value=value(key),'input')
  listen('swap',()=>{
    const tmp=value('fghex');$('fghex').value=value('bghex');$('bghex').value=tmp;compute()
  })
  onInput(compute)
}
const fn={floor,split:bills,contrast:contrastTool,days:dates,text}
fn[document.body.dataset.tool]()
