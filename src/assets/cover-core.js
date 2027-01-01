export const swatches={'#1b213c':'남색','#000000':'검정','#ffffff':'흰색','#4e50cb':'보라'}
export const clamp=(n,max)=>Math.min(max,Math.max(0,n))
export function checkSize(width,height){
  return [width,height].every(n=>Number.isInteger(n)&&n>0&&n<=8192)&&width*height<=16000000
}
export function point(bounds,x,y,width,height){
  return {
    x:clamp((x-bounds.left)*width/bounds.width,width),
    y:clamp((y-bounds.top)*height/bounds.height,height)
  }
}
// Include every pixel touched by the selection, in either drag direction.
export function rectangle(a,b,width,height,color){
  if(!checkSize(width,height)||!Object.hasOwn(swatches,color)||![a?.x,b?.x,a?.y,b?.y].every(Number.isFinite))return null
  const x=clamp(Math.floor(Math.min(a.x,b.x)),width)
  const y=clamp(Math.floor(Math.min(a.y,b.y)),height)
  const r=clamp(Math.ceil(Math.max(a.x,b.x)),width)
  const bottom=clamp(Math.ceil(Math.max(a.y,b.y)),height)
  if(x===r||y===bottom)return null
  return {x,y,w:r-x,h:bottom-y,color}
}
export function flatten(ctx,image,rects){
  const {width,height}=ctx.canvas
  if(!checkSize(width,height))throw new RangeError('size')
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
  ctx.fillStyle='#ffffff'
  ctx.fillRect(0,0,width,height)
  ctx.drawImage(image,0,0,width,height)
  for(const {x,y,w,h,color} of rects){
    if(![x,y,w,h].every(Number.isInteger)||x<0||y<0||w<1||h<1||x+w>width||y+h>height||!Object.hasOwn(swatches,color))throw new RangeError('mask')
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
}
