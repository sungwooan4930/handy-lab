import test from 'node:test'
import assert from 'node:assert/strict'
import {checkSize,point,rectangle,flatten} from '../src/assets/cover-core.js'

test('Mask coordinates cover every touched source pixel and stay in bounds',()=>{
  const view={left:15,top:42,width:350,height:200}
  const a=point(view,39.5,101.4,1400,800),b=point(view,500,46.25,1400,800)
  const box=rectangle(a,b,1400,800,'#000000')
  assert.deepEqual(box,{x:98,y:17,w:1302,h:221,color:'#000000'})
  assert.deepEqual(rectangle(b,a,1400,800,'#000000'),box)
  assert.equal(rectangle(a,b,1400,800,'transparent'),null)
  assert.equal(rectangle({x:2,y:7},{x:2,y:8},120,120,'#000000'),null)
  assert.equal(checkSize(4000,4000),true)
  assert.equal(checkSize(5000,4000),false)
  assert.equal(checkSize(8193,100),false)
})
test('Export composites opaque rectangles after drawing the photo, including overlaps',()=>{
  const grid=Array.from({length:4},()=>Array(6).fill(null))
  const ctx={canvas:{width:6,height:4},drawImage(){for(const row of grid)row.fill('photo')},
    fillRect(x,y,w,h){
      assert.equal(this.globalAlpha,1)
      assert.equal(this.globalCompositeOperation,'source-over')
      for(let i=y;i<y+h;i++)grid[i].fill(this.fillStyle,x,x+w)
    }}
  const full={x:1,y:1,w:4,h:3,color:'#000000'},second={x:3,y:2,w:3,h:1,color:'#ffffff'}
  flatten(ctx,{},[full,second])
  assert.equal(grid[0][3],'photo')
  assert.equal(grid[1][1],'#000000')
  assert.equal(grid[2][3],'#ffffff')
  assert.equal(grid[3][4],'#000000')
  assert.equal(grid[3][5],'photo')
  assert.throws(()=>flatten(ctx,{},[{...full,color:'transparent'}]))
  assert.throws(()=>flatten(ctx,{},[{...full,w:100}]))
})
