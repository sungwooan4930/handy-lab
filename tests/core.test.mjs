import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {days,plusDay,seoulDay,kstTime,localTime,parseDay,textStats,settle,tilePlan,currencyTable,income,contrast,alternative,puzzle,solve,toggle,rng,quizResult,median} from '../src/assets/core.js'
import {items,byId} from '../src/catalog.mjs'
import {help,related} from '../src/content.mjs'
import {forms} from '../src/forms.mjs'
test('Calendar, leap dates and inclusive weekdays',()=>{
  assert.equal(plusDay('2024-01-01',99),'2024-04-09')
  assert.deepEqual(days('2024-02-28','2024-03-01'),{gap:2,count:3,weekdays:3})
  assert.deepEqual(days('2024-01-07','2024-01-06'),{gap:-1,count:2,weekdays:0})
  assert.equal(days('2024-01-01','2024-01-01').weekdays,1)
  assert.equal(seoulDay(Date.parse('2026-12-31T15:00:00Z')),'2027-01-01')
  assert.throws(()=>parseDay('2023-02-29'))
  for(let offset=0;offset<7;offset++){
    const base=plusDay('2025-01-01',offset)
    for(let end=0;end<55;end++){
      const target=plusDay(base,end)
      const expected=Array.from({length:end+1},(_,i)=>new Date(plusDay(base,i)).getUTCDay()).filter(t=>t>0&&t<6).length
      assert.equal(days(target,base).weekdays,expected)
    }
  }
})
test('City date rollover and summer time agree with the examples',()=>{
  for(const [date,hm,ny,ldn] of [['2026-01-14','21:00','07:00','12:00'],['2026-07-15','21:00','08:00','13:00'],['2026-07-15','09:00','20:00','01:00']]){
    const at=kstTime(date,hm)
    assert.equal(localTime(at,'America/New_York').hm,ny)
    assert.equal(localTime(at,'Europe/London').hm,ldn)
    assert.equal(localTime(at,'Asia/Seoul').hm,hm)
  }
  assert.equal(localTime(kstTime('2026-07-15','09:00'),'America/New_York').iso,'2026-07-14')
  assert.equal(localTime(kstTime('2026-07-16','00:00'),'Pacific/Honolulu').hm,'05:00')
})
test('UTF-8 metrics, CRLF, tab, emoji and empty text',()=>{
  assert.deepEqual(textStats('봄 날'),{chars:3,compact:2,bytes:7,words:2,lines:1})
  assert.deepEqual(textStats('A\r\n한\t🙂',true),{chars:5,compact:3,bytes:11,words:3,lines:2})
  assert.equal(textStats('').lines,0)
  assert.equal(textStats('글'.repeat(480)+' '.repeat(40)+'a'.repeat(20)).bytes,1500)
})
test('Tiles, balanced cuts, boxes and exact multiples',()=>{
  const t=tilePlan(3650,2800,600,600,10,4)
  assert.equal(t.area,10.22);assert.equal(t.pieces,35);assert.equal(t.minimum,29)
  assert.equal(t.cut,11);assert.equal(t.order,39);assert.equal(t.boxed,40)
  const mid=tilePlan(3650,2800,600,600,10,4,true)
  assert.equal(mid.cut,20);assert.equal(mid.columns.last,325);assert.equal(mid.rows.last,500)
  for(const balanced of [false,true])for(const x of [1,3,500,599,600,601,1200,8801]){
    const {columns}=tilePlan(x,1800,600,600,0,4,balanced)
    assert.equal(columns.count,Math.ceil(x/600))
    assert.equal(columns.count===1?columns.first:columns.first+columns.last+(columns.count-2)*600,x)
  }
  assert.equal(tilePlan(1800,1200,600,600,0,6,true).cut,0)
})
test('Travel example and uneven settlement conserve won',()=>{
  const a=settle(3,[{payer:0,amount:180000,members:[0,1,2]},{payer:1,amount:54000,members:[0,1,2]},{payer:2,amount:18000,members:[1,2]}])
  assert.deepEqual(a.net,[102000,-33000,-69000])
  assert.throws(()=>settle(2,[{amount:1000,payer:0,members:[]}]))
  const r=rng('2026-12-31')
  for(let i=0;i<500;i++){
    const n=2+Math.floor(9*r())
    const rounds=Array.from({length:1+Math.floor(12*r())},()=>{
      const people=Array.from({length:n},(_,k)=>k).filter(()=>r()>.4)
      return {amount:Math.floor(r()*1e9)+1,payer:Math.floor(r()*n),members:people.length?people:[0]}
    })
    const b=settle(n,rounds)
    assert.equal(b.total,b.costs.flat().reduce((sum,v)=>sum+v,0))
    for(const t of b.transfers){b.net[t.from]+=t.amount;b.net[t.to]-=t.amount}
    assert.deepEqual(b.net,Array(n).fill(0))
  }
})
test('One ECB date, crossing from EUR, stale data and reference fees',()=>{
  const quote=(code,rate,date='2026-01-01')=>({date,base:'EUR',quote:code,rate})
  const t=currencyTable([quote('KRW',1472),quote('USD',1.15),quote('JPY',160),quote('CHF',.95,'2025-12-31')])
  assert.equal(t.rates.JPY,9.2);assert.equal(t.rates.CHF,undefined);assert.equal(t.rates.EUR,1472)
  assert.deepEqual(income(5000,t.rates.JPY,1),{won:46000,fee:460,sum:46460})
  assert.throws(()=>currencyTable([]))
  assert.throws(()=>currencyTable([quote('KRW',0)]))
})
test('WCAG contrast, symmetry and proposed AA color',()=>{
  assert.equal(contrast('#FFFFFF','#000000'),21)
  assert.equal(contrast('#777777','#777777'),1)
  assert.ok(contrast('#777777','#ffffff')<4.5)
  assert.ok(contrast('#767676','#ffffff')>4.5)
  for(let i=0;i<256;i+=3){
    const color='#'+i.toString(16).padStart(2,'0').repeat(3)
    assert.ok(contrast(alternative(color,color,4.5),color)>=4.5)
  }
})
test('Daily puzzles always have a solution and every offered hint can finish the board',()=>{
  for(let i=0;i<366;i++){
    const d=plusDay('2026-12-31',i)
    const board=puzzle(d)
    assert.deepEqual(board,puzzle(d))
    assert.ok(board.some(Boolean))
    const next=toggle(board,i%25)
    assert.deepEqual(board,toggle(next,i%25))
    const path=solve(next)
    assert.ok(path)
    assert.ok(path.reduce((b,k)=>toggle(b,k),next).every(x=>!x))
  }
  assert.equal(toggle(Array(25).fill(false),0).filter(Boolean).length,3)
  assert.equal(toggle(Array(25).fill(false),12).filter(Boolean).length,5)
})
test('Quiz balances 64 paths across four outcomes, reaction time median',()=>{
  const hits=[0,0,0,0]
  for(let b=0;b<64;b++)hits[quizResult(Array.from({length:6},(_,i)=>(b>>i)&1)).index]++
  assert.deepEqual(hits,[16,16,16,16]);assert.equal(median([210,900,220,240,230]),230)
})
test('Each tool has distinct help and relevant links; population data has a single year',()=>{
  assert.equal(Object.keys(byId).length,items.length)
  for(const {id} of items){
    assert.ok(forms[id]);assert.ok(help[id].length>=3);assert.ok(related[id].every(k=>k!==id&&byId[k]))
  }
  const data=JSON.parse(readFileSync(new URL('../src/assets/population.json',import.meta.url)))
  assert.equal(data.year,2024);assert.equal(new Set(data.countries.map(t=>t.code)).size,48)
  assert.equal(data.countries.length,new Set(data.countries.map(o=>o.population)).size)
})
