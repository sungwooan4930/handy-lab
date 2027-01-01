import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateOffer,priceExamples,compareOffers} from '../src/assets/price-core.js'

test('Shipping, bundle quantity and mixed metric units can flip the winner',()=>{
  const [a,b]=priceExamples.weight
  const {winner,rows,gap,limit}=compareOffers('weight',a,b)
  assert.equal(winner,0)
  assert.deepEqual(rows.map(x=>x.unitPrice),[890,960])
  assert.equal(gap,70)
  assert.equal(limit,13350)
  const freeShipping={...b,shipping:0}
  assert.equal(compareOffers('weight',a,freeShipping).winner,1)
  assert.equal(compareOffers('weight',a,freeShipping,1000).winner,0)
  assert.equal(compareOffers('weight',a,{...b,price:10850}).winner,null)
})
test('Coupons precede shipping, rate discounts round down and quantities normalize exactly',()=>{
  assert.equal(evaluateOffer('liquid',{...priceExamples.liquid[1],price:8999,shipping:2000}).cost,10100)
  assert.equal(evaluateOffer('count',priceExamples.count[1]).cost,10900)
  assert.equal(evaluateOffer('length',priceExamples.length[0]).quantity,64800)
  const offer={price:90,size:.3,unit:'kg',count:1}
  assert.equal(compareOffers('weight',offer,{...offer,size:100,unit:'g',count:3}).winner,null)
  assert.equal(compareOffers('weight',offer,{...offer,discount:90}).relative,100)
  assert.equal(compareOffers('weight',{...offer,discount:90},{...offer,discount:90}).relative,0)
})
test('Invalid comparisons never silently mix units or double count coupons',()=>{
  const a=priceExamples.weight[0]
  for(const change of [{unit:'L'},{size:0},{size:NaN},{size:0.0001},{count:0},{price:-1},{discount:9000},{kind:'rate',discount:101},{shipping:-5}]){
    assert.throws(()=>evaluateOffer('weight',{...a,...change}))
  }
  assert.throws(()=>evaluateOffer('count',{...priceExamples.count[0],size:1.25}))
  assert.throws(()=>evaluateOffer('count',priceExamples.count[0],.5))
  assert.throws(()=>evaluateOffer('liquid',priceExamples.liquid[0],0))
})
