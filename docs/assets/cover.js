import {$,el,show,listen,numbers,num,value,buttons} from './ui.js'
import {checkSize,point,rectangle,flatten,swatches} from './cover-core.js'
import {format} from './core.js'

const surface=$('surface'),area=$('cover-frame'),ghost=$('cover-ghost')
const ctx=surface.getContext('2d',{alpha:false})
let source,regions=[],redo=[],anchor=null,drag=null,version=0,pictureURL,anchorColor
let color=Object.keys(swatches)[0]
function pan(active){
  area.classList.toggle('panning',active)
  $('pan').setAttribute('aria-pressed',String(active))
  show('pan',active?'가리기 모드로 돌아가기':'이동 모드 켜기')
  if(active)show('cover-state','사진을 밀어 움직이거나 스크롤하세요. 가리기 모드로 돌아가면 다시 네모를 그릴 수 있어요.')
}
listen('pan',()=>{
  const active=!area.classList.contains('panning')
  cancel();pan(active);draw()
})
function error(message='',id='error'){
  show(id,message)
  $(id).hidden=!message
}
function invalidate(){
  version++
  if(pictureURL)URL.revokeObjectURL(pictureURL)
  pictureURL=null
  $('artifact').hidden=true
  $('finished').removeAttribute('src')
  $('save').removeAttribute('href')
}
function draw(){
  flatten(ctx,source,regions)
  $('back-cover').disabled=!regions.length&&!anchor
  $('redo-cover').disabled=!redo.length||!!anchor
  $('render').disabled=!regions.length||!!anchor||!!drag
  show('cover-count',`가린 곳 ${regions.length}개`)
}
function cancel(){
  anchor=null;drag=null
  ghost.hidden=true
  show('cover-state','작은 부분은 두 모서리를 눌러 가릴 수 있습니다. 확대한 뒤에는 이동 모드를 켜고 화면을 밀어 보세요.')
}
function reset(){
  invalidate();cancel();error();error('','box-error')
  regions=[];redo=[]
  if(source)source.width=source.height=1
  source=null
  surface.width=surface.height=1
  $('cover-work').hidden=true
  $('coords').open=false
  $('drop').hidden=false
  $('demo').hidden=false
  pan(false)
  $('zoom').value='1'
  zoom()
  show('file-info','최대 1,600만 화소 · 한 변 최대 8,192px')
}
function zoom(){
  $('cover-scale').style.width=Number(value('zoom'))*100+'%'
  area.scrollTop=area.scrollLeft=0
}
function initialize(image,w,h,example=false){
  if(!checkSize(w,h))throw new RangeError('size')
  source=document.createElement('canvas')
  surface.width=source.width=w
  surface.height=source.height=h
  const original=source.getContext('2d')
  original.drawImage(image,0,0,w,h)
  show('file-info',(example?'연습용 예시 · ':'')+w+' × '+h+' px')
  $('drop').hidden=true
  $('demo').hidden=true
  $('cover-work').hidden=false
  for(const [id,start,max] of [['left',0,w-1],['top',0,h-1],['width',Math.ceil(w/3),w],['height',Math.ceil(h/8),h]]){
    $(id).max=max;$(id).value=start
  }
  draw()
}
async function openFile(file){
  if(!file)return
  reset()
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25000000)return error('25MB 이하의 JPG, PNG, WebP 파일을 선택하세요.')
  const n=version
  const object=URL.createObjectURL(file)
  try{
    const image=new Image()
    image.src=object
    await image.decode()
    if(n!==version)return
    initialize(image,image.naturalWidth,image.naturalHeight)
  }catch(e){
    if(n!==version)return
    reset()
    error(e.message==='size'?'한 변 8,192px, 총 1,600만 화소 이하의 사진을 선택하세요.':'사진을 열지 못했습니다. 파일을 확인해 주세요.')
  }finally{URL.revokeObjectURL(object)}
}
function demo(){
  reset()
  const c=document.createElement('canvas')
  c.width=1200;c.height=690
  const g=c.getContext('2d')
  g.fillStyle='#cfdefe';g.fillRect(0,0,1200,690)
  g.fillStyle='#fffefb';g.beginPath();g.roundRect(65,55,1070,580,36);g.fill()
  const write=(s,x,y,w=40,col='#1b213c')=>{
    g.fillStyle=col;g.font='bold '+w+'px HankanUI, sans-serif';g.fillText(s,x,y)
  }
  write('주말 전시 관람권',124,167,60)
  write('연습용 예시',880,163,35,'#4e50cb')
  g.strokeStyle='#949cbb';g.setLineDash([15,15]);g.lineWidth=2
  g.beginPath();g.moveTo(120,226);g.lineTo(1080,226);g.stroke()
  write('예약자',124,343,36,'#5c647c');write('한칸 예시',345,345,48)
  write('예약 번호',124,450,36,'#5c647c');write('HK-1234',345,450,48)
  write('이름과 예약 번호를 가려 보세요.',124,567,34,'#4e50cb')
  g.fillStyle='#ffc34b';g.beginPath();g.arc(911,394,115,0,Math.PI*2);g.fill()
  g.fillStyle='#1b213c';for(const x of [872,950]){g.beginPath();g.arc(x,375,8,0,Math.PI*2);g.fill()}
  g.strokeStyle='#1b213c';g.lineWidth=9;g.lineCap='round';g.setLineDash([])
  g.beginPath();g.arc(911,400,41,.2*Math.PI,.8*Math.PI);g.stroke()
  initialize(c,1200,690,true)
}
function add(rect){
  invalidate()
  regions.push(rect)
  redo=[]
  cancel();draw();error('','box-error')
  show('cover-state',`가림 ${regions.length}개 적용 · 마지막 영역 ${rect.w} × ${rect.h}px`)
}
function cursor(e){return point(surface.getBoundingClientRect(),e.clientX,e.clientY,surface.width,surface.height)}
function indicator(rect){
  const w=surface.width,h=surface.height
  Object.assign(ghost.style,{left:100*rect.x/w+'%',top:100*rect.y/h+'%',width:100*rect.w/w+'%',height:100*rect.h/h+'%',backgroundColor:anchorColor})
  ghost.classList.toggle('corner',!rect.w)
  ghost.hidden=false
}
function chooseColor(next){
  color=next
  for(const child of $('cover-colors').children)child.setAttribute('aria-pressed',String(child.dataset.value===next))
}
for(const [tone,name] of Object.entries(swatches)){
  const button=el('button','color-button')
  button.style.backgroundColor=tone
  button.dataset.value=tone
  button.setAttribute('aria-label',name+' 가림')
  button.title=name
  $('cover-colors').append(button)
}
chooseColor(color)
buttons('cover-colors',tone=>{chooseColor(tone);if(anchor){cancel();draw()}})
listen('surface',e=>{
  if(area.classList.contains('panning')||!source||e.button!==0||!e.isPrimary||drag)return
  e.preventDefault()
  surface.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,start:anchor||cursor(e),clientX:e.clientX,clientY:e.clientY}
  anchorColor=color
  invalidate()
  $('render').disabled=true
},'pointerdown')
listen('surface',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const rect=rectangle(drag.start,cursor(e),surface.width,surface.height,anchorColor)
  if(rect)indicator(rect)
},'pointermove')
listen('surface',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {start,clientX,clientY}=drag
  drag=null
  const rect=rectangle(start,cursor(e),surface.width,surface.height,anchorColor)
  if(anchor&&Math.abs(start.x-cursor(e).x)<.5&&Math.abs(start.y-cursor(e).y)<.5){
    show('cover-state','다른 쪽 모서리를 누르면 네모가 완성돼요.')
    indicator({...start,w:0,h:0})
    return
  }
  if(!anchor&&Math.hypot(e.clientX-clientX,e.clientY-clientY)<5){
    anchor=start
    indicator({...start,w:0,h:0})
    draw()
    show('cover-state','첫 모서리를 정했어요. 대각선 반대편 모서리를 누르거나 한 단계 취소를 누르세요.')
  }else if(rect)add(rect)
  else {cancel();draw();show('cover-state','서로 다른 모서리 두 지점을 선택하세요.')}
},'pointerup')
listen('surface',()=>{cancel();if(source)draw()},'pointercancel')
listen('add-box',()=>{
  if(!numbers(['left','top','width','height'])||num('left')+num('width')>surface.width||num('top')+num('height')>surface.height){
    return error('네모가 사진 안에 들어오도록 위치와 크기를 정수로 입력하세요.','box-error')
  }
  add({x:num('left'),y:num('top'),w:num('width'),h:num('height'),color})
})
listen('back-cover',()=>{
  if(anchor||drag){cancel();draw();return}
  if(!regions.length)return
  invalidate();redo.push(regions.pop());cancel();draw()
})
listen('redo-cover',()=>{if(redo.length){invalidate();regions.push(redo.pop());cancel();draw()}})
listen('render',async()=>{
  if(!regions.length||!source||anchor||drag)return
  invalidate();error()
  draw()
  const n=version
  $('render').disabled=true
  try{
    const file=await new Promise(resolve=>surface.toBlob(resolve,'image/png'))
    if(n!==version)return
    if(!file||file.type!=='image/png')throw Error('png')
    pictureURL=URL.createObjectURL(file)
    $('finished').src=pictureURL
    await $('finished').decode()
    if(n!==version)return
    $('save').href=pictureURL
    show('result-size',`${surface.width} × ${surface.height}px · PNG · ${format(Math.ceil(file.size/1000))} KB`)
    $('artifact').hidden=false
    $('ready-title').focus()
    $('artifact').scrollIntoView({block:'start'})
  }catch{
    if(n===version){invalidate();error('이미지를 만들 수 없어요. 더 작은 사진으로 시도해 주세요.')}
  }finally{if(source)draw()}
})
listen('edit-again',()=>{invalidate();area.scrollIntoView({block:'center'})})
listen('clear-file',()=>{reset();$('file').focus()})
listen('zoom',zoom,'change')
listen('file',e=>{const f=e.target.files[0];e.target.value='';openFile(f)},'change')
listen('drop',e=>{e.preventDefault();$('drop').classList.add('over')},'dragover')
listen('drop',()=>$('drop').classList.remove('over'),'dragleave')
listen('drop',e=>{e.preventDefault();$('drop').classList.remove('over');openFile(e.dataTransfer.files[0])},'drop')
listen('demo',demo)
window.addEventListener('pagehide',reset)
reset()
