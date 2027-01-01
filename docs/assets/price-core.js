// Volume, weight and length use thousandths of their base unit. Count is integral.
export const families={
  weight:{label:'무게',units:{g:1,kg:1000},step:100},
  liquid:{label:'용량',units:{mL:1,L:1000},step:100},
  count:{label:'개수',units:{개:1},step:1},
  length:{label:'길이',units:{cm:1,m:100},step:100}
}
export const priceExamples={
  weight:[{price:8900,size:500,unit:'g',count:2},{price:11900,size:1.5,unit:'kg',count:1,shipping:2500}],
  liquid:[{price:7600,size:500,unit:'mL',count:20},{price:8900,size:2,unit:'L',count:6,discount:10,kind:'rate'}],
  count:[{price:8900,size:60,unit:'개',count:4},{price:11900,size:80,unit:'개',count:4,discount:1000}],
  length:[{price:12900,size:27,unit:'m',count:24},{price:16000,size:30,unit:'m',count:30,shipping:1500}]
}
function fixed(v){
  if(!Number.isFinite(v)||v<=0||v>1000000||Math.abs(Math.round(v*1000)-v*1000)>1e-6)throw new RangeError('size')
  return Math.round(v*1000)
}
export function evaluateOffer(key,{price,size,unit,count,shipping=0,discount=0,kind='amount'},usable=null){
  const family=families[key]
  if(!family||!Object.hasOwn(family.units,unit))throw new RangeError('unit')
  if(!Number.isInteger(price)||price<=0||price>100000000)throw new RangeError('price')
  if(!Number.isInteger(count)||count<1||count>1000)throw new RangeError('count')
  if(!Number.isInteger(shipping)||shipping<0||shipping>1000000)throw new RangeError('shipping')
  if(!['amount','rate'].includes(kind)||!Number.isInteger(discount)||discount<0||discount>(kind==='rate'?100:price))throw new RangeError('discount')
  if(key==='count'&&(!Number.isInteger(size)||(usable!==null&&!Number.isInteger(usable))))throw new RangeError('size')
  const quantity=fixed(size)*family.units[unit]*count
  const used=usable===null?quantity:Math.min(quantity,fixed(usable))
  const saved=kind==='rate'?Math.floor(price*discount/100):discount
  const cost=price-saved+shipping
  return {quantity:quantity/1000,used:used/1000,saved,cost,unitPrice:cost*family.step*1000/used,weight:used}
}
export function compareOffers(key,a,b,usable=null){
  const rows=[a,b].map(x=>evaluateOffer(key,x,usable))
  // Cross multiplication keeps equally priced packs tied even for decimal quantities.
  const [x,y]=rows
  const d=BigInt(x.cost)*BigInt(y.weight)-BigInt(y.cost)*BigInt(x.weight)
  const winner=d<0n?0:d>0n?1:null
  const gap=Math.abs(x.unitPrice-y.unitPrice)
  const relative=winner===null?0:gap/Math.max(x.unitPrice,y.unitPrice)*100
  const limit=winner===null?null:Number(BigInt(rows[winner].cost)*BigInt(rows[1-winner].weight)/BigInt(rows[winner].weight))
  return {rows,winner,gap,relative,limit}
}
