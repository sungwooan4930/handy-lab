import {Resvg} from '../checks-local/render/node_modules/@resvg/resvg-js/index.js'
import {writeFileSync,mkdirSync} from 'node:fs'
import {art,scene} from '../src/art.mjs'
import {sites,items,byId} from '../src/catalog.mjs'
import {guides} from '../src/guides.mjs'

const font={fontFiles:['checks-local/HankanUI-520.ttf','checks-local/HankanUI-800.ttf'],loadSystemFonts:false,defaultFontFamily:'Hankan UI'}
const root='src/assets/share'
mkdirSync(root,{recursive:true})
const colors={blue:'#e1e7ff',mint:'#d2f7ee',coral:'#ffe0d7',yellow:'#fff0bc',lilac:'#ede5ff'}
function label(x,y,s,text,w=800,fill='#1b213c'){
  return `<text x="${x}" y="${y}" font-family="Hankan UI" font-size="${s}" font-weight="${w}" letter-spacing="-1" fill="${fill}">${text}</text>`
}
function split(str,len){
  const lines=[]
  let head=''
  for(const word of str.split(' ')){
    if(head&&(head+' '+word).length>len){lines.push(head);head=word}
    else head=(head+' '+word).trim()
  }
  if(head)lines.push(head)
  return lines
}
function share(id,site,title,desc,source,color,category){
  const titleLines=split(title,14)
  const lines=split(desc,22)
  const size=titleLines.length>1?54:64
  const top=titleLines.length>1?248:290
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${colors[color]}"/>
  <circle cx="1030" cy="335" r="410" fill="#fff" opacity=".4"/>
  <g transform="translate(67 53)">${art('home').replace('viewBox','width="61" height="61" viewBox')}</g>
  ${label(140,99,40,'한칸')}${category?label(247,99,31,category,520,'#414862'):''}
  ${titleLines.map((s,i)=>label(70,top+71*i,size,s)).join('')}
  ${lines.slice(0,3).map((s,i)=>label(72,top+71*(titleLines.length-1)+71+47*i,35,s,520,'#3d445e')).join('')}
  ${label(70,559,28,'sungwooan4930.github.io',520,'#43496c')}
  ${source}
  </svg>`
  const image=new Resvg(svg,{font}).render()
  writeFileSync(root+'/'+id+'.png',image.asPng())
}
const single=id=>`<g transform="translate(781 142) rotate(5 174 174)">${art(id).replace('viewBox','width="348" height="348" viewBox')}</g>`
for(const [site,o] of Object.entries(sites)){
  const drawing=`<g transform="translate(676 137)">${scene(site).replace('viewBox','width="506" height="350" viewBox')}</g>`
  share(site,site,o.headline,o.summary,drawing,site==='study'?'yellow':site==='travel'?'mint':site==='play'?'lilac':'blue','')
}
for(const t of items)share(t.id,t.site,t.title,t.desc,single(t.id),t.color,sites[t.site].name)
for(const g of guides){
  const t=byId[g.tools[0]]
  share('guide-'+g.id,'home',g.title,g.group+' · 한칸에서 사례로 읽기',single(t.id),t.color,'읽을거리')
}
console.log('Created share images for',items.length+guides.length+Object.keys(sites).length,'pages')
