import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {origin,items,sites} from '../src/catalog.mjs'
const release=process.argv.includes('--release')
const sitePreview=process.argv.includes('--sites')
function fileFor(relative){
  const raw=relative.replace(/^\//,'')
  const path=!raw||raw.endsWith('/')?raw+'index.html':raw
  if(!release)return join(sitePreview?'handy/dist':'preview',path)
  for(const [key,{path:p}] of Object.entries(sites)){
    if(p&&path.startsWith(p))return join(key==='lab'?'docs':p+'docs',path.slice(p.length))
  }
  return join('portal/docs',path)
}
const pathFor=url=>new URL(url).pathname
const sitemap=fs.readFileSync(fileFor('sitemap.xml'),'utf8')
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const entries=new Set(urls)
assert.equal(entries.size,urls.length)
const inbound=new Set(),titles=new Set(),descs=new Set()
let links=0
for(const url of urls){
  const html=fs.readFileSync(fileFor(pathFor(url)),'utf8')
  assert.ok(html.includes('<link rel="canonical" href="'+url+'">'),url)
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,url)
  assert.ok(!html.includes('undefined')&&!html.includes('[object Object]'),url)
  if(release)assert.match(html,/<meta name="google-adsense-account" content="ca-pub-\d{16}">/)
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length,url+' duplicate id')
  for(const s of html.matchAll(/<script[^>]*type="application\/(?:ld\+)?json"[^>]*>(.*?)<\/script>/gs))JSON.parse(s[1])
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
  for(const asset of ['style.css','ui.js','common.js','fonts/PretendardVariable.woff2','fonts/LICENSE.txt'])assert.ok(fs.existsSync(fileFor(base+asset)))
}
if(release){
  const ads=fs.readFileSync(fileFor('ads.txt'),'utf8')
  assert.match(ads,/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\s*$/)
}
console.log('Verified',urls.length,'pages,',links,'references, unique metadata, structured data and navigation')
