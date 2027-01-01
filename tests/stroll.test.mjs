import test from 'node:test'
import assert from 'node:assert/strict'
import {lengths,createStroll,trails,nextStep,clue,distance,sumFor} from '../src/assets/stroll-core.js'
import {plusDay} from '../src/assets/core.js'

test('A year of daily walks have a single legal solution at all three lengths',()=>{
  for(let d=0;d<365;d++){
    const day=plusDay('2027-01-01',d)
    for(const [level,length] of lengths.entries()){
      const puzzle=createStroll(day,level)
      const {start,end,goal,board,route}=puzzle
      assert.equal(route.length,length)
      assert.equal(new Set(route).size,length)
      assert.ok(board.every(n=>n>=1&&n<=9))
      assert.deepEqual(trails(start,length).filter(path=>path.at(-1)===end&&sumFor(board,path)===goal),[route])
      for(let i=1;i<route.length;i++){
        const prefix=route.slice(0,i)
        assert.equal(distance(route[i-1],route[i]),1)
        assert.equal(nextStep(puzzle,prefix,route[i]),i===length-1?'win':'ok')
        assert.deepEqual(clue(puzzle,prefix),{back:0,cell:route[i]})
      }
    }
  }
})
test('Daily puzzles are reproducible and hints repair the first wrong turn',()=>{
  const puzzle=createStroll('2027-01-02',1)
  assert.deepEqual(createStroll('2027-01-02',1),puzzle)
  assert.notDeepEqual(createStroll('2027-01-02',1,1),puzzle)
  assert.equal(nextStep(puzzle,[puzzle.start],puzzle.start),'repeat')
  assert.equal(distance(3,4),4)
  const {route}=puzzle
  assert.deepEqual(clue(puzzle,[...route.slice(0,3),route[4],route[3]]),{back:2,cell:route[3]})
  assert.throws(()=>createStroll('2027-01-02',5))
})
