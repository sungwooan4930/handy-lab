import fs from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sites,items,origin,byId} from '../src/catalog.mjs'
import {art} from '../src/art.mjs'
import {guides} from '../src/guides.mjs'
import {hub,toolPage,guidePage,guidesPage,infoPages,fallback} from '../src/layout.mjs'
const base=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const release=process.argv.includes('--release')
const sitePreview=process.argv.includes('--sites')
import {releaseRoots as roots} from './files.mjs'
const dest=(site,file)=>{
  const dir=release?roots[site]:join(sitePreview?'handy/dist':'preview',sites[site].path)
  if(!roots[site]||file.split('/').includes('..'))throw Error('Unexpected output')
  return join(base,dir,file)
}
function put(site,file,data){
  const to=dest(site,file)
  fs.mkdirSync(dirname(to),{recursive:true})
  if(!fs.existsSync(to)||!fs.readFileSync(to).equals(Buffer.from(data)))fs.writeFileSync(to,data)
}
const ads=dest('home','ads.txt')
const existing=release&&fs.existsSync(ads)?fs.readFileSync(ads,'utf8').match(/^google\.com, (pub-\d{16}), DIRECT, f08c47fec0942fa0\s*$/)?.[1]:null
const publisher=process.env.ADSENSE_PUBLIC_ID||existing
if(publisher&&!/^pub-\d{16}$/.test(publisher))throw Error('Expected public AdSense publisher ID')
if(release&&!publisher&&fs.existsSync(dest('home','ads.txt')))throw Error('Supply ADSENSE_PUBLIC_ID to retain ownership tags')
const urls=[]
function page(site,path,html){
  if(!path.startsWith(sites[site].path)||urls.includes(path))throw Error('Path conflict '+path)
  urls.push(path)
  if(publisher&&!sitePreview)html=html.replace('</head>','<meta name="google-adsense-account" content="ca-'+publisher+'">\n</head>')
  put(site,path.slice(sites[site].path.length)+'index.html',html.replace(/^[ \t]+$/gm,'')+'\n')
}
for(const [site,info] of Object.entries(sites)){
  page(site,info.path,hub(site))
  put(site,'.nojekyll','')
  put(site,'assets/favicon.svg',art(info.icon))
  const files=['common.js','style.css','ui.js','fonts/LICENSE.txt']
  if(site==='home'){
    files.push('fonts/HankanUI.woff2')
    for(const filename of fs.readdirSync(join(base,'src/assets/share'))){
      if(/^[a-z-]+\.png$/.test(filename))files.push('share/'+filename)
    }
  }
  if(site!=='home')files.push('core.js')
  if(site==='lab')files.push('lab.js','photo.js','price.js','price-core.js','cover.js','cover-core.js','everyday.css')
  if(site==='study')files.push('study-core.js','study.css',...items.filter(t=>t.site==='study').map(t=>t.id+'.js'))
  if(site==='travel')files.push('travel.js','quiz.js','trip-core.js','trip.css','leave.js','sun.js')
  if(site==='play')files.push('games.js','quiz.js','play.css','stroll.js','stroll-core.js','pair.js','pair-core.js')
  for(const file of files)put(site,'assets/'+file,fs.readFileSync(join(base,'src/assets',file)))
}
for(const t of items)page(t.site,t.path,toolPage(t))
page('home','guides/',guidesPage())
for(const g of guides)page('home','guides/'+g.id+'/',guidePage(g))
for(const [path,html] of infoPages())page('home',path,html)
put('home','404.html',fallback())
if(sitePreview){
  for(const id of ['floor','photo','text','color','exchange','quiz']){
    const item=byId[id],href='../'+item.path
    put('home',id+'/index.html',`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${item.title} | 한칸</title><meta http-equiv="refresh" content="0; url=${href}"><p><a href="${href}">${item.title} 열기</a></p></html>`)
  }
}
for(const id of ['color','exchange','quiz']){
  const t=byId[id],href='../../'+t.path
  put('lab',id+'/index.html',`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t.title} | 한칸</title><link rel="canonical" href="${origin}/${t.path}"><meta http-equiv="refresh" content="0; url=${href}"><p><a href="${href}">${t.title} 열기</a></p></html>`)
}
// Keep the original address useful to readers and crawlers that already know it.
const xml=(root,tag,paths)=>`<?xml version="1.0" encoding="UTF-8"?>\n<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path=>`<${tag}><loc>${origin}/${path}</loc></${tag}>`).join('\n')}\n</${root}>\n`
put('home','sitemap.xml',xml('urlset','url',urls))
const sections=[...Object.values(sites).map(s=>s.path).filter(Boolean),'guides/']
const maps=[]
for(const section of [...sections,'']){
  const paths=urls.filter(path=>section?path.startsWith(section):!sections.some(prefix=>path.startsWith(prefix)))
  if(!paths.length)continue
  const file='sitemap-'+(section.slice(0,-1)||'main')+'.xml'
  maps.push(file)
  put('home',file,xml('urlset','url',paths))
}
put('home','sitemap-index.xml',xml('sitemapindex','sitemap',maps))
put('home','robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap-index.xml\n')
if(publisher&&!sitePreview)put('home','ads.txt','google.com, '+publisher+', DIRECT, f08c47fec0942fa0\n')
console.log('Built',urls.length,'pages including',items.length,'tools across',Object.keys(sites).length,'sections.',release?'GitHub':sitePreview?'Sites':'Preview')
