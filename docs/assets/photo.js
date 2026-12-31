import {$,show,num,numbers,listen,buttons,stat} from './ui.js'
import {format} from './core.js'
let source,sourceUrl,resultUrl,sequence=0
function alertText(text=''){
  $('error').hidden=!text;show('error',text)
}
function resetOutput(){
  sequence++
  if(resultUrl){URL.revokeObjectURL(resultUrl);resultUrl=null}
  $('compressed').removeAttribute('src')
  $('save').removeAttribute('href')
  $('save').hidden=$('compressed').hidden=$('comparison').hidden=true
  $('stats').replaceChildren()
  $('compress').disabled=!source
  alertText()
  show('status',source?'원본을 확인하고 압축하세요.':'사진을 선택해 주세요.')
}
function resetSource(){
  if(sourceUrl){URL.revokeObjectURL(sourceUrl);sourceUrl=null}
  source=null
  $('original').hidden=true;$('original').removeAttribute('src');$('hint').hidden=false
  show('file-info','선택한 파일이 없습니다.')
  resetOutput()
}
const kb=bytes=>format(bytes/1000)+' KB'
async function select(file){
  if(!file)return
  resetSource()
  const id=sequence
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return alertText('JPG, PNG, WebP 형식만 지원합니다.')
  if(file.size>25000000)return alertText('25MB 이하의 파일을 선택하세요.')
  show('file-info','사진을 읽고 있어요.')
  sourceUrl=URL.createObjectURL(file)
  const image=new Image()
  image.src=sourceUrl
  try{
    await image.decode()
    if(sequence!==id)return
    const {naturalWidth:w,naturalHeight:h}=image
    if(!w||!h||w*h>50000000)throw Error('해상도가 너무 큽니다. 5천만 화소 이내의 사진으로 다시 시도하세요.')
    source={image,w,h,bytes:file.size}
    $('original').src=sourceUrl;$('original').hidden=false;$('hint').hidden=true
    show('file-info',w+' × '+h+' px · '+kb(file.size))
    resetOutput()
  }catch(e){
    if(sequence!==id)return
    resetSource()
    alertText(e.name==='Error'?e.message:'파일을 열 수 없어요. 다른 사진을 골라 주세요.')
  }
}
function preview(){
  $('compressed').style.clipPath='inset(0 0 0 '+$('slider').value+'%)'
  $('preview').style.setProperty('--cut',$('slider').value+'%')
}
async function compress(){
  resetOutput()
  if(!source)return
  if(!numbers(['px','kb']))return alertText('최대 용량은 5~25,000KB, 긴 변은 50~4,096px로 입력하세요.')
  const id=sequence,limit=num('kb')*1000
  const {image,w,h,bytes}=source
  $('compress').disabled=true;show('status','화질을 맞추고 있어요…')
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
  let scale=Math.min(1,num('px')/Math.max(w,h))
  try{
    for(let i=0;i<34&&sequence===id;i++,scale*=.85){
      canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale))
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(image,0,0,canvas.width,canvas.height)
      let low=.42,high=.965,best
      for(let j=0;j<9;j++){
        const q=j===0?low:j===1?high:(high+low)/2
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q))
        if(sequence!==id)return
        if(!blob||blob.type!=='image/jpeg')throw Error('JPEG 미지원')
        if(blob.size<=limit){best=blob;low=q;if(j===1)break}
        else if(!j)break
        else high=q
      }
      if(!best)continue
      resultUrl=URL.createObjectURL(best)
      $('compressed').src=resultUrl;$('save').href=resultUrl
      $('save').hidden=$('compressed').hidden=$('comparison').hidden=false
      $('slider').value=50;preview()
      const diff=(1-best.size/bytes)*100
      show('status',kb(best.size)+' · '+canvas.width+' × '+canvas.height+' px')
      $('stats').replaceChildren(stat('원본',kb(bytes)),stat('변화',Math.abs(diff).toFixed(1)+'% '+(diff>=0?'감소':'증가')))
      if(diff<0)alertText('변환본이 원본보다 큽니다. 원본이 이미 용량 제한을 충족하면 그대로 사용해도 됩니다.')
      return
    }
    if(sequence===id)throw Error('목표 용량 초과')
  }catch{
    if(sequence===id){alertText('이 설정에서는 변환할 수 없어요. 목표 용량을 더 크게 설정해 주세요.');show('status','변환 실패')}
  }finally{
    canvas.width=canvas.height=1
    if(sequence===id)$('compress').disabled=false
  }
}
listen('file',e=>{const f=e.target.files[0];e.target.value='';select(f)},'change')
listen('drop',e=>{e.preventDefault();$('drop').classList.add('over')},'dragover')
listen('drop',()=>$('drop').classList.remove('over'),'dragleave')
listen('drop',e=>{e.preventDefault();$('drop').classList.remove('over');select(e.dataTransfer.files[0])},'drop')
listen('slider',preview,'input')
for(const id of ['kb','px'])listen(id,()=>{if(source)resetOutput()},'input')
buttons('sizes',n=>{$('kb').value=n;if(source)resetOutput()})
listen('compress',compress)
listen('demo',async()=>{
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=1800;c.height=1200
  const gradient=g.createLinearGradient(0,0,0,1200)
  gradient.addColorStop(0,'#6262c5');gradient.addColorStop(.55,'#ffb298');gradient.addColorStop(1,'#ffc678')
  g.fillStyle=gradient;g.fillRect(0,0,1800,1200)
  g.fillStyle='#ffeaac';g.beginPath();g.arc(1220,465,220,0,Math.PI*2);g.fill()
  for(let k=0;k<6;k++){
    g.fillStyle=['#bd8aac','#8c77ad','#6360a4','#494b8b','#292e67','#1a204e'][k]
    g.beginPath();g.moveTo(0,1200)
    for(let x=0;x<=1800;x+=3)g.lineTo(x,550+95*k+65*Math.sin(x/165+1.7*k)+27*Math.sin(x/67+k)+4*Math.sin(3*x+k))
    g.lineTo(1800,1200);g.fill()
  }
  const id=sequence
  const blob=await new Promise(r=>c.toBlob(r,'image/png'))
  if(sequence===id)await select(blob)
})
resetSource()
