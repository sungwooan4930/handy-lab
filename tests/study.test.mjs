import test from 'node:test'
import assert from 'node:assert/strict'
import {letterKeys,evaluateLine,typingSummary,splitSession,locateSession,minutesClock,speechPlan,spokenCount,studyPlan} from '../src/assets/study-core.js'
import {rng,plusDay} from '../src/assets/core.js'

test('Two-set letter conversion counts compound vowels and finals independently',()=>{
  for(const [s,n] of [['나',2],['산',3],['꽃',3],['과',3],['괜',4],['흙',4],['값',4],['읽',4],['께',2],['앉',4],['외',3],['.',1],[' ',1]])assert.equal(letterKeys(s),n,s)
  for(let i=0;i<11172;i++){
    const n=letterKeys(String.fromCodePoint(i+0xac00))
    assert.ok(n>=2&&n<=5)
  }
})
test('Typing report aligns missing letters, normalized Hangul and extra spaces',()=>{
  const a=evaluateLine('우리 집','우리집')
  assert.deepEqual(a.marks.map(m=>m.kind),['match','match','missing','match'])
  assert.equal(a.edits,1);assert.equal(a.matched,3)
  const b=evaluateLine('오늘','오늘 '.normalize('NFD'))
  assert.equal(b.edits,1);assert.ok(b.marks.some(m=>m.kind==='extra'))
  const c=evaluateLine('나는','나무')
  assert.equal(c.edits,1);assert.equal(c.marks[1].kind,'replace')
  const result=typingSummary([{...a,ms:30000},{...b,ms:20000},{...c,ms:10000}])
  assert.equal(result.edits,3);assert.equal(result.chars,6);assert.equal(result.strokes,a.keys+b.keys+c.keys)
  assert.ok(Math.abs(result.accuracy-100*6/9)<1e-8)
  assert.throws(()=>evaluateLine('a','b'.repeat(301)))
})
test('Focus intervals map a clock across delayed background ticks without a final break',()=>{
  const parts=splitSession(25,5,4),at=m=>locateSession(parts,m*60000)
  assert.equal(parts.length,7);assert.equal(at(0).left,25*60000);assert.equal(at(0).total,115*60000)
  assert.equal(at(25).part.focus,false);assert.equal(at(30).part.round,2)
  assert.equal(at(73).focused,63*60000)
  assert.equal(at(73).left,12*60000)
  assert.equal(at(115).done,true);assert.equal(at(999).focused,100*60000)
  assert.equal(splitSession(1,1,1).length,1)
  assert.equal(minutesClock(59.01),'01:00');assert.equal(minutesClock(7200),'120:00')
  assert.throws(()=>splitSession(0,5,4));assert.throws(()=>splitSession(25,5,8.5))
})
test('Spoken characters, slide boundaries and the five-minute rehearsal example',()=>{
  assert.equal(spokenCount(' 한 글!\n2027 ~ ??👋'),6)
  assert.equal(spokenCount('한글'.normalize('NFD')),2)
  const s=speechPlan(Array(8).fill('가'.repeat(140)).join('\r\n \r\n'),240,4,5)
  assert.equal(s.rows.length,8);assert.equal(s.seconds,308);assert.equal(s.transitions,28);assert.equal(s.allowance,1088)
  assert.equal(s.rows.at(-1).end,308);assert.equal(s.rows[1].start,39)
  assert.equal(speechPlan(Array(5).fill('한'.repeat(180)).join('\n\n'),300,3,5).seconds,192)
  assert.equal(speechPlan('하나\n둘\n\n\n셋',240,4,5).rows.length,2)
  assert.equal(speechPlan('한\n\n글',120,100,1).allowance,0)
  assert.equal(speechPlan('',120,3,1).seconds,0)
  assert.throws(()=>speechPlan('시험',NaN,3,5));assert.throws(()=>speechPlan('가\n\n'.repeat(151),300,3,1))
})
test('Two-week exam plan matches article and preserves all work on shifted dates',()=>{
  const args={start:'2027-01-04',exam:'2027-01-18',weekdays:[1,2,3,4,5],skip:['2027-01-13'],first:41,last:160,review:2}
  const plan=studyPlan(args)
  assert.equal(plan.used,7);assert.equal(plan.review,2);assert.equal(plan.rows.length,9)
  assert.equal(plan.rows[0].task,'41~58쪽');assert.equal(plan.rows[4].task,'110~126쪽');assert.equal(plan.rows[6].task,'144~160쪽')
  assert.equal(plan.rows.at(-1).iso,'2027-01-15');assert.equal(plan.rows[7].task,'복습 1일차')
  assert.equal(studyPlan({...args,last:41}).spare,6)
  assert.throws(()=>studyPlan({...args,weekdays:[]}));assert.throws(()=>studyPlan({...args,review:9}))
  assert.throws(()=>studyPlan({...args,first:200}));assert.throws(()=>studyPlan({...args,exam:args.start}))
  const random=rng('2027-01-01')
  for(let i=0;i<350;i++){
    const first=1+Math.floor(random()*200),last=first+Math.floor(random()*800)
    const start=plusDay('2024-01-01',i),exam=plusDay(start,10+Math.floor(random()*350))
    const r=studyPlan({...args,start,exam,first,last,skip:[plusDay(start,4)]})
    const progress=r.rows.filter(d=>d.amount)
    assert.equal(progress.length,r.used);assert.equal(progress.at(-1).to,last)
    assert.equal(progress.reduce((s,d)=>s+d.amount,0),last-first+1)
    assert.ok(progress.every((d,j)=>d.from===(j?progress[j-1].to+1:first)&&d.amount>=r.each&&d.amount<=r.each+1))
    assert.ok(r.rows.every(d=>d.iso<exam&&d.iso>=start&&d.iso!==plusDay(start,4)))
  }
})
