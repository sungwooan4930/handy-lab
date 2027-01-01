import {origin,sites} from '../src/catalog.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {releaseRoots} from './files.mjs'

// Read only the addresses actually served by the four Pages repositories.
const targets=new Map()
for(const [key,root] of Object.entries(releaseRoots)){
  const prefix=sites[key].path
  for(const file of readdirSync(root,{recursive:true,withFileTypes:true})){
    if(!file.isFile())continue
    const disk=join(file.parentPath,file.name)
    const rel=disk.slice(join(root).length+1).replaceAll('\\','/')
    if(!/^(?:.*\/)?index\.html$|^(?:robots\.txt|ads\.txt|sitemap(?:-[a-z-]+)?\.xml|google[\da-f]+\.html)$|^assets\/.+\.(?:woff2|png|svg|js|css|txt|json)$/.test(rel))continue
    if(key==='home' && Object.values(sites).some(site=>site.path&&rel.startsWith(site.path)))continue
    if(rel==='assets/fonts/PretendardVariable.woff2')continue // Legacy compatibility font, no longer requested.
    const name=prefix+rel.replace(/index\.html$/,'')
    assert.ok(!targets.has(name),'Duplicate public path '+name)
    targets.set(name,disk)
  }
}
const sitemap=readFileSync('portal/docs/sitemap.xml','utf8')
const urls=Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),m=>new URL(m[1]))
assert.ok(urls.length>0)
for(const url of urls){
  assert.equal(url.origin,origin)
  assert.ok(targets.has(url.pathname.slice(1)),url.href)
}
for(const f of ['robots.txt','ads.txt','sitemap.xml','sitemap-index.xml','assets/fonts/HankanUI.woff2'])assert.ok(targets.has(f),f)
const jobs=[...targets]
let cursor=0,bad=0
const normalized=buf=>buf.toString('utf8').replaceAll('\r\n','\n')
async function worker(){
  while(cursor<jobs.length){
    const [path,file]=jobs[cursor++]
    const url=origin+'/'+path
    try{
      const expected=readFileSync(file)
      const r=await fetch(url,{redirect:'manual',headers:{'User-Agent':'Hankan deployment validation','Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)})
      if(!r.ok)throw Error('HTTP '+r.status)
      const body=Buffer.from(await r.arrayBuffer())
      const binary=/\.(?:png|woff2)$/.test(path)
      if(binary?!body.equals(expected):normalized(body)!==normalized(expected))throw Error('not current')
      if(path.endsWith('.xml')&&!/xml/.test(r.headers.get('content-type')))throw Error('unexpected XML MIME type')
    }catch(e){bad++;console.log(url,e.message)}
  }
}
await Promise.all(Array.from({length:3},worker))
console.log((jobs.length-bad)+'/'+jobs.length+' public files match the release including '+urls.length+' canonical pages.')
if(bad)process.exitCode=1
