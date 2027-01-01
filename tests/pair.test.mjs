import test from 'node:test'
import assert from 'node:assert/strict'
import {decks,comparePair} from '../src/assets/pair-core.js'

test('Every pair question has two distinct choices and a specific follow-up',()=>{
  for(const {questions} of Object.values(decks)){
    assert.equal(questions.length,10)
    assert.equal(new Set(questions.map(q=>q[0])).size,10)
    for(const row of questions){
      assert.equal(row.length,4)
      assert.equal(new Set(row).size,4)
      assert.ok(row.every(text=>text.length>6))
    }
  }
})
test('Agreement is symmetric, complete and never a guess for partial answers',()=>{
  for(const deck of Object.keys(decks)){
    const first=Array(10).fill(1)
    for(let n=0;n<=10;n++){
      const second=first.map((_,i)=>Number(i<n))
      const report=comparePair(deck,first,second)
      assert.deepEqual(report,comparePair(deck,second,first))
      assert.equal(report.score,10*n)
      assert.equal(report.same.length,n)
      assert.equal(new Set([...report.same,...report.different]).size,10)
    }
    assert.throws(()=>comparePair(deck,first,new Array(10)))
    assert.throws(()=>comparePair(deck,first,[1,2]))
    assert.throws(()=>comparePair(deck,first,Array(10).fill(2)))
  }
})
