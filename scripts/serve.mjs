import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
const dir=resolve('preview')
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.png':'image/png'}
createServer(async(req,res)=>{
  try{
    const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
    const file=resolve(dir,'.'+p+(p.endsWith('/')?'index.html':''))
    if(!file.startsWith(dir+sep)||!types[extname(file)])throw Error('invalid path')
    const data=await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-cache'})
    res.end(data)
  }catch{res.writeHead(404);res.end('Not found')}
}).listen(8721,'127.0.0.1',()=>console.log('http://127.0.0.1:8721/'))
