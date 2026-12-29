import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createFalClient } from '@fal-ai/client'
import { handle } from './studio.js'

const routes = {'/':'text/html','/app.js':'text/javascript','/print.js':'text/javascript','/style.css':'text/css'}
export function studioServer(agent){
 let busy = false
 return createServer(async (req,res)=>{
  const host = '127.0.0.1:' + req.socket.localPort
  const fail = (status,message)=>{res.writeHead(status);res.end(JSON.stringify({error:message}))}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src https:; media-src https:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  if(req.headers.host!==host) return fail(403,'Use the local address printed in the terminal.')
  if(req.method==='GET' && Object.hasOwn(routes,req.url)){
    res.setHeader('Content-Type',routes[req.url]+'; charset=utf-8')
    return res.end(await readFile(new URL('./public'+(req.url==='/'?'/index.html':req.url),import.meta.url)))
  }
  res.setHeader('Content-Type','application/json')
  if(req.url!=='/turn'||req.method!=='POST') return fail(404,'Unknown endpoint')
  if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json') return fail(403,'Invalid origin or format.')
  if(!agent) return fail(503,'Add an AGENT-enabled FAL_KEY to the server .env and restart. Your prompt is still here.')
  if(busy) return fail(429,'Another request is running. Try again shortly.')
  busy=true
  try{
    let body=''
    req.setEncoding('utf8')
    for await(const data of req){
      body+=data
      if(body.length>18000)return fail(413,'Please shorten your request.')
    }
    const result=await handle(agent.responses,JSON.parse(body))
    res.end(JSON.stringify(result))
  }catch(e){
    if(e instanceof RangeError || e instanceof SyntaxError) return fail(400,'Check your prompt and use a public HTTPS image URL.')
    fail(502,'Could not confirm the fal response. Check credentials, credit and ongoing jobs before retrying.')
  }finally{busy=false}
 })
}

if(import.meta.main){
  const agent = process.env.FAL_KEY ? createFalClient().agent : null
  const port = Number(process.env.PORT || 3784)
  studioServer(agent).listen(port,'127.0.0.1',()=>console.log('Frameleaf at http://127.0.0.1:'+port))
}
