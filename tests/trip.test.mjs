import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,holidays,timeOff,distinctTrips,places,placeToday,sunUrl,solarWeek} from '../src/assets/trip-core.js'
import {plusDay} from '../src/assets/core.js'
test('2027 calendar counts 24 dated holidays and contains the full Seollal break',()=>{
  assert.equal(Object.keys(holidays).length,24)
  assert.equal(calendar.length,365)
  // KASA's published 2027 calendar counts 119 days off for a five-day week.
  assert.equal(calendar.filter(d=>d.off).length,119)
  assert.equal(calendar.filter(d=>d.weekday===0||d.holiday).length,72)
  const best=timeOff(calendar,0)[0]
  assert.equal(best.duration,4);assert.equal(best.start.iso,'2027-02-06');assert.equal(best.end.iso,'2027-02-09')
})
test('Leave recommendations consider both sides of Chuseok and every schedule respects its budget',()=>{
  for(let n=0;n<=7;n++){
    const offers=timeOff(calendar,n),top=distinctTrips(offers)
    assert.ok(offers.every(o=>o.paid.length<=n&&o.days.filter(d=>!d.off).length===o.paid.length&&o.duration===o.end.index-o.start.index+1))
    assert.ok(offers.every((o,j)=>!j||offers[j-1].duration>=o.duration))
    assert.ok(top.every((a,i)=>top.every((b,j)=>i===j||a.end.index<b.start.index||a.start.index>b.end.index)))
  }
  assert.deepEqual(timeOff(calendar,1).filter(o=>o.duration===6).map(o=>o.paid[0].day),[13,17])
  const top=timeOff(calendar,2)[0]
  assert.equal(top.duration,9);assert.deepEqual(top.paid.map(d=>d.iso),['2027-09-13','2027-09-17'])
  const custom=calendar.map(d=>d.iso==='2027-09-17'?{...d,off:true}:d)
  assert.equal(timeOff(custom,1)[0].duration,9)
  assert.throws(()=>timeOff(calendar,-1))
})
test('All solar requests cover exactly one week and obey dates at the international date line',()=>{
  assert.equal(Object.keys(places).length,31)
  for(const [id,[,lat,lng,zone]] of Object.entries(places)){
    const u=new URL(sunUrl(id,'2028-02-27'))
    assert.equal(u.origin,'https://api.sunrise-sunset.org')
    assert.equal(u.searchParams.get('date_end'),'2028-03-04');assert.equal(u.searchParams.get('tz'),zone)
    assert.ok(Math.abs(lat)<90&&Math.abs(lng)<=180)
    assert.match(placeToday(zone),/^\d{4}-\d\d-\d\d$/)
  }
  const now=Date.parse('2027-01-01T02:00:00Z')
  assert.equal(placeToday(places.hawaii[3],now),'2026-12-31')
  assert.equal(placeToday(places.seoul[3],now),'2027-01-01')
})
test('Solar output guards timezone, off-by-one dates, incomplete data and unavailable twilight',()=>{
  const start='2027-01-01'
  const data={tzid:'Asia/Seoul',days:Array.from({length:7},(_,i)=>{
    const date=plusDay(start,i)
    return {date,sunrise:date+'T07:46:50+09:00',sunset:date+'T17:24:02+09:00',day_length:34632}
  })}
  const d=solarWeek(data,'seoul',start)[0]
  assert.equal(d.rise,'07:46');assert.equal(d.set,'17:24');assert.equal(d.length,'9시간 37분')
  assert.equal(d.evening,'자료 없음')
  assert.throws(()=>solarWeek(data,'tokyo',start))
  assert.throws(()=>solarWeek(data,'seoul','2026-12-31'))
  data.days[3].sunset=null;assert.throws(()=>solarWeek(data,'seoul',start))
})
