import {$,el,num,show,listen,value,opts,buttons,copy} from './ui.js'
import {format} from './core.js'
import {families,priceExamples,compareOffers,evaluateOffer} from './price-core.js'

const ids=['A','B']
const initialLimit={weight:1000,liquid:10000,count:250,length:50000}
const examples={weight:'500g 1+1 상품과 1.5kg 대용량',liquid:'생수 500mL 20병과 2L 6병',count:'물티슈 60매 4팩과 80매 4팩',length:'화장지 27m 24롤과 30m 30롤'}
const state={}
let category,summary=''
const money=n=>format(n)+'원'
const amount=n=>n>0&&n<.01?'0.01원 미만':n.toLocaleString('ko-KR',{maximumFractionDigits:2})+'원'
const fields=['price','size','unit','count','discount','kind','shipping']
const read=id=>Object.fromEntries(fields.map(k=>[k,['unit','kind'].includes(k)?value(k+'-'+id):num(k+'-'+id)]))
function selectCategory(key,reset=false){
  if(!reset&&category===key)return
  if(!reset&&category)state[category]={offers:ids.map(read),checked:$('usable-apply').checked,limit:value('usable')}
  category=key
  const {units}=families[key]
  if(reset)delete state[key]
  const {offers,checked,limit}=state[key]??{offers:priceExamples[key],checked:false,limit:initialLimit[key]}
  for(const b of $('family').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.value===key))
  const fraction=key!=='count'
  for(const [i,id] of ids.entries()){
    const offer=offers[i]
    opts('unit-'+id,Object.fromEntries(Object.keys(units).map(u=>[u,u])),offer.unit)
    opts('kind-'+id,{amount:'원',rate:'%'},offer.kind||'amount')
    for(const k of ['price','size','count','discount','shipping']){
      const n=offer[k]??0
      $(k+'-'+id).value=Number.isFinite(n)?n:''
    }
    $('size-'+id).min=$('size-'+id).step=fraction?'.001':'1'
  }
  $('usable-apply').checked=checked
  $('usable').value=limit
  $('usable').min=$('usable').step=fraction?'.001':'1'
  const base=Object.keys(units)[0]
  show('usable-title',`각 상품에서 실제로 쓸 수 있는 최대량 (${base})`)
  show('price-intro','예시 · '+examples[key])
  update()
}
function update(){
  summary=''
  $('copy').disabled=true
  $('offer-rows').replaceChildren()
  show('offer-help','')
  show('verdict','')
  const offers=ids.map(read)
  const {units,step}=families[category],base=Object.keys(units)[0]
  const basis=category==='length'?'1m':step+base
  const limited=$('usable-apply').checked
  $('usable-label').hidden=!limited
  const limit=limited?num('usable'):null
  let problem=''
  if(limited&&!$('usable').validity.valid)problem='쓸 수 있는 양을 0보다 크게 입력해 주세요. 개수는 정수만 가능합니다.'
  for(const [i,id] of ids.entries()){
    const row=offers[i]
    $('discount-'+id).max=row.kind==='rate'?100:Math.max(0,row.price||0)
    try{
      const {quantity,saved,cost}=evaluateOffer(category,row)
      show('total-'+id,`총 ${format(quantity)}${base} · 결제 ${money(cost)}`+(saved?` (할인 ${money(saved)})`:''))
    }catch(e){
      const explain={price:'묶음 가격은 1원부터 1억 원까지 정수로 입력하세요.',discount:'할인은 가격 이하의 원 단위 또는 0~100 사이 정수 %로 입력하세요.',size:'한 개의 양을 확인하세요. 0 초과 100만 이하, 소수 셋째 자리까지 가능하며 개수는 정수만 가능합니다.',count:'받는 개수는 1~1,000 사이 정수로 입력하세요.',shipping:'배송비는 0~100만 원 사이 정수로 입력하세요.'}
      const error=explain[e.message]||'상품 정보를 확인하세요.'
      show('total-'+id,error)
      if(!problem)problem='상품 '+id+' · '+error
    }
  }
  $('error').hidden=!problem
  show('error',problem)
  if(problem)return
  const {rows,winner,gap,relative,limit:target}=compareOffers(category,...offers,limit)
  const max=Math.max(...rows.map(r=>r.unitPrice),.000001)
  const lines=[]
  for(const [i,{cost,used,unitPrice}] of rows.entries()){
    const row=el('div','offer-line'+(winner===i?' cheaper':''))
    const head=el('div','spread')
    head.append(el('b','','상품 '+ids[i]),el('strong','',basis+'당 '+amount(unitPrice)))
    const bar=el('div','offer-bar')
    const fill=el('span')
    fill.style.width=100*unitPrice/max+'%'
    bar.append(fill)
    const details=`${money(cost)} ÷ ${format(used)}${base}`
    row.append(head,bar,el('small','',details))
    $('offer-rows').append(row)
    lines.push(`${ids[i]} · ${details} → ${basis}당 ${amount(unitPrice)}`)
  }
  const pct=relative<.1?'0.1% 미만':relative.toFixed(1)+'%'
  const headline=winner===null?'두 상품의 단가가 같아요':`상품 ${ids[winner]}의 단가가 더 낮아요`
  const detail=winner===null?'구매 총액과 남는 양을 비교해 보세요.':`${basis}당 차이는 ${amount(gap)}(${pct})입니다. 상품 ${ids[1-winner]}의 최종 결제액이 ${money(target)} 이하라면 단가가 같거나 더 낮아져요.`
  show('verdict',headline)
  show('offer-help',detail)
  summary=[headline,...lines,detail].join('\n')
  $('copy').disabled=false
}
buttons('family',key=>selectCategory(key))
for(const id of ids)buttons('promo-'+id,n=>{$('count-'+id).value=n;update()})
listen('work',update,'input')
listen('sample-price',()=>selectCategory(category,true))
listen('copy',()=>copy(summary))
for(const id of ids)listen('see-'+id,()=>{
  $('price-results').focus({preventScroll:true})
  $('price-results').scrollIntoView({block:'start'})
})
listen('to-input',()=>$('price-A').focus())
selectCategory('weight')
