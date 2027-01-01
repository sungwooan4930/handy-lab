import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {origin,items,sites} from '../src/catalog.mjs'
import {releaseRoots} from './files.mjs'
const release=process.argv.includes('--release')
const sitePreview=process.argv.includes('--sites')
function fileFor(relative){
  const raw=relative.replace(/^\//,'')
  const path=!raw||raw.endsWith('/')?raw+'index.html':raw
  if(!release)return join(sitePreview?'handy/dist':'preview',path)
  for(const [key,{path:p}] of Object.entries(sites)){
    if(p&&path.startsWith(p))return join(releaseRoots[key],path.slice(p.length))
  }
  return join(releaseRoots.home,path)
}
const pathFor=url=>new URL(url).pathname
const sitemap=fs.readFileSync(fileFor('sitemap.xml'),'utf8')
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const entries=new Set(urls)
assert.ok(urls.length>0)
assert.ok(urls.every(url=>url.startsWith(origin+'/')&&url.endsWith('/')))
assert.ok(fs.readFileSync(fileFor('robots.txt'),'utf8').includes('Sitemap: '+origin+'/sitemap-index.xml'))
const index=fs.readFileSync(fileFor('sitemap-index.xml'),'utf8')
const maps=Array.from(index.matchAll(/<sitemap><loc>([^<]+)<\/loc><\/sitemap>/g),m=>m[1])
const sections=[...Object.values(sites).map(s=>s.path).filter(Boolean),'guides/']
const mapped=[]
assert.equal(maps.length,sections.length+1)
for(const name of ['main',...sections.map(p=>p.slice(0,-1))]){
  const file='sitemap-'+name+'.xml'
  assert.ok(maps.includes(origin+'/'+file),file)
  const doc=fs.readFileSync(fileFor(file),'utf8')
  assert.ok(doc.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'))
  const paths=Array.from(doc.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g),m=>m[1])
  assert.ok(paths.length>0,file)
  for(const url of paths){
    const section=sections.find(section=>url.startsWith(origin+'/'+section))
    assert.equal(name,section?.slice(0,-1)||'main',url)
    mapped.push(url)
  }
}
assert.deepEqual(mapped.sort(),[...urls].sort(),'Section sitemaps must cover every canonical page exactly once')
const font=fs.readFileSync(fileFor('assets/fonts/HankanUI.woff2'))
assert.equal(font.subarray(0,4).toString(),'wOF2')
assert.ok(font.length<300000,'Check web font size')
const publisher=release?fs.readFileSync(fileFor('ads.txt'),'utf8').split(', ')[1]:null
assert.equal(entries.size,urls.length)
const inbound=new Set(),titles=new Set(),descs=new Set()
let links=0
for(const url of urls){
  const html=fs.readFileSync(fileFor(pathFor(url)),'utf8')
  assert.ok(html.includes('<link rel="canonical" href="'+url+'">'),url)
  const share=html.match(/property="og:image" content="([^"]+)"/)[1]
  assert.ok(share.startsWith(origin+'/assets/share/'))
  if(release)assert.ok(html.includes('name="google-adsense-account" content="ca-'+publisher+'"'),url)
  const image=fs.readFileSync(fileFor(pathFor(share)))
  assert.equal(image.subarray(1,4).toString(),'PNG')
  assert.equal(image.readUInt32BE(16),1200)
  assert.equal(image.readUInt32BE(20),630)
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,url)
  assert.ok(!html.includes('undefined')&&!html.includes('[object Object]'),url)
  if(release)assert.match(html, /<meta name="google-adsense-account" content="ca-pub-\d{16}">/)
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length,url+' duplicate id')
  for(const s of html.matchAll(/<script[^>]*type="application\/(?:ld\+)?json"[^>]*>(.*?)<\/script>/gs))JSON.parse(s[1])
  const selects=[...html.matchAll(/<select[^>]* id="([^"]+)"/g)].map(m=>m[1])
  for(const [,source] of html.matchAll(/<script type="module" src="([^"]+)"/g)){
    const srcURL=new URL(source,url)
    const code=fs.readFileSync(fileFor(srcURL.pathname),'utf8')
    for(const select of selects)assert.ok(!code.includes("num('"+select+"')"),url+' select has no valueAsNumber: '+select)
    for(const [,dependency] of code.matchAll(/from\s*['"](\.\/[^'"]+)['"]/g)){
      const href=new URL(dependency,srcURL).pathname
      assert.ok(fs.existsSync(fileFor(href)),srcURL.pathname+' missing '+href)
    }
  }
  const title=html.match(/<title>(.+?)<\/title>/)[1]
  const desc=html.match(/name="description" content="(.+?)"/)[1]
  assert.ok(!titles.has(title)&&!descs.has(desc),url)
  titles.add(title);descs.add(desc)
  for(const match of html.matchAll(/<(?:a|script|link|img) [^>]*?(?:href|src)="([^"]+)"/g)){
    const dest=new URL(match[1],url)
    if(dest.origin!==origin)continue
    if(dest.hash)assert.ok(ids.includes(dest.hash.slice(1)))
    assert.ok(fs.existsSync(fileFor(dest.pathname)),url+' broken '+dest.href)
    if(dest.pathname.endsWith('/')&&!dest.hash&&!match[0].startsWith('<link')){
      assert.ok(entries.has(dest.href),dest.href)
      inbound.add(dest.href)
    }
    links++
  }
}
for(const url of urls)assert.ok(inbound.has(url),'orphan '+url)
for(const item of items)assert.ok(entries.has(origin+'/'+item.path))
for(const t of Object.values(sites)){
  const base=t.path+'assets/'
  for(const asset of ['style.css','ui.js','common.js','fonts/LICENSE.txt'])assert.ok(fs.existsSync(fileFor(base+asset)))
}
if(release){
  const ads=fs.readFileSync(fileFor('ads.txt'),'utf8')
  assert.match(ads,/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\s*$/)
}
console.log('Verified',urls.length,'pages,',links,'references, unique metadata, structured data and navigation')
