import express from 'express'
import {isIP} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import pg from 'pg'
import sharp from 'sharp'
import {z} from 'zod'
import {models,tasks,quality,workload,calculate} from './engine.ts'
import {requestBody,parseResponse,reserveMicros,dailyAttempts} from './intake.ts'
import {join} from 'node:path'
const env=process.env, port=Number(env.PORT||3000)
const domain=env.PUBLIC_URL || (env.RAILWAY_PUBLIC_DOMAIN && 'https://'+env.RAILWAY_PUBLIC_DOMAIN)
const base=new URL(domain||'http://localhost:'+port).origin
const disk=env.RAILWAY_VOLUME_MOUNT_PATH
const db=env.DB_FILE || (disk && join(disk,'prefix.db')) || 'prefix.db'
const durable=!!env.DATABASE_URL || !!(disk && db===join(disk,'prefix.db'))
const app=express()
app.disable('x-powered-by')
if(env.TRUST_PROXY==='1') app.set('trust proxy',1)
const pool=env.DATABASE_URL?new pg.Pool({connectionString:env.DATABASE_URL}):null
const local=pool?null:new DatabaseSync(db)
async function query(sql:string,...params:string[]){
 if(pool)return (await pool.query(sql,params)).rows[0]
 const stmt=local!.prepare(sql.replace(/\$\d/g,'?'))
 return stmt.get(...params)
}
await query('CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, body TEXT NOT NULL)')
await query('CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, hits INTEGER NOT NULL)')
// Railway's public HTTP edge supplies the originating address.
function clientAddress(req:express.Request){
 if(env.RAILWAY_ENVIRONMENT_ID){
  const address=req.get('X-Real-IP')
  if(address && isIP(address))return address
  return req.socket.remoteAddress || 'unknown'
 }
 return req.ip || 'unknown'
}

async function allow(key:string,max:number,increment=1){
 const id=new Date().toISOString().slice(0,10)+key
 const row=await query('INSERT INTO limits VALUES ($1,$2) ON CONFLICT(id) DO UPDATE SET hits=limits.hits+excluded.hits RETURNING hits',id,String(increment))
 return Number(row.hits)<=max
}
const save=(id:string,value:unknown)=>query('INSERT INTO records VALUES ($1,$2)',id,JSON.stringify(value))
async function report(id:string){
 const row=await query('SELECT body FROM records WHERE id=$1','report:'+id)
 return row?JSON.parse(String(row.body)):null
}
app.use(express.json({limit:'16kb'}))
app.use(express.static('public'))
app.get('/catalog',(_,res)=>res.json({models,tasks,quality,booking:env.BOOK_URL||''}))
app.post('/reports',async(req,res)=>{
 const lines=workload.parse(req.body).map(calculate)
 if(!await allow('report:'+clientAddress(req),200))return res.sendStatus(429)
 const id=randomUUID()
 const current=lines.reduce((n,l)=>n+l.current,0)
 const after=lines.reduce((n,l)=>n+l.after,0)
 const data={id,current,after,lines}
 await save('report:'+id,data)
 res.json(data)
})
app.get('/data/:id',async(req,res)=>res.json(await report(req.params.id)))
app.get('/r/:id',async(req,res)=>{
 const data=await report(req.params.id)
 if(!data)return res.sendStatus(404)
 const title='Prefix • Save $'+Math.round((data.current-data.after)*12)+' per year'
 const url=base+'/r/'+data.id
 res.send(readFileSync('public/index.html','utf8').replace('<title>Prefix</title>',
 '<title>'+title+'</title><meta property="og:title" content="'+title+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base+'/image/'+data.id+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+base+'/image/'+data.id+'">'))
})
app.get('/image/:id',async(req,res)=>{
 const data=await report(req.params.id)
 if(!data)return res.sendStatus(404)
 const amount=Math.round((data.current-data.after)*12).toLocaleString('en-US')
 const svg='<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#132f29"/><g font-family="sans-serif" fill="#caff72"><text x="70" y="110" font-size="50">Prefix / Meterline</text><text x="70" y="340" font-size="98">$'+amount+'</text><text x="70" y="450" font-size="42">Estimated annual savings</text></g></svg>'
 res.type('png').set('Cache-Control','public,max-age=86400').send(await sharp(Buffer.from(svg)).png().toBuffer())
})
app.post('/intake',async(req,res)=>{
 const description=z.string().trim().min(5).max(1200).parse(req.body?.description)
 if(!env.GROQ_API_KEY || !durable)return res.sendStatus(503)
 const body=requestBody(description)
 if(!await allow('ai:'+clientAddress(req),8))return res.sendStatus(429)
 // Retain the previous global key so today's earlier attempts still count.
 if(!await allow('global',dailyAttempts) ||
    !await allow('reserved-usd-micros',5_000_000,reserveMicros))
   return res.status(429).json({code:'budget'})
 try{
  const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',signal:AbortSignal.timeout(12000),redirect:'error',
   headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body})
  if(!response.ok)return res.sendStatus(502)
  res.json(parseResponse(await response.json()))
 }catch{res.sendStatus(502)}
})
app.post('/lead',async(req,res)=>{
 if(!await allow('lead:'+clientAddress(req),5))return res.sendStatus(429)
 const lead=z.strictObject({id:z.uuid(),email:z.email().max(254),company:z.string().max(100),role:z.string().max(80),band:z.string().max(40),alerts:z.boolean(),callRequested:z.boolean().default(false)}).parse(req.body)
 const snapshot=await report(lead.id)
 if(!snapshot)return res.sendStatus(404)
 if(lead.callRequested && snapshot.current-snapshot.after<=1000)return res.sendStatus(400)
 await save('lead:'+randomUUID(),lead)
 if(!env.RESEND_KEY||!env.FROM_EMAIL||!domain)return res.status(202).json({sent:false})
 try{
 const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),headers:{Authorization:'Bearer '+env.RESEND_KEY,'Content-Type':'application/json'},
 body:JSON.stringify({from:env.FROM_EMAIL,to:[lead.email],subject:'Your Prefix report',text:'Your public cost report: '+base+'/r/'+lead.id})})
 res.json({sent:response.ok})
 }catch{res.status(202).json({sent:false})}
})
const errorHandler:express.ErrorRequestHandler=(err,_req,res,next)=>{
 if(res.headersSent)return next(err)
 res.sendStatus(err.status===413?413:err instanceof z.ZodError||err.status===400?400:503)
}
app.use(errorHandler)
const server=app.listen(port,'0.0.0.0',()=>{
 const address=server.address()
 console.log(address && typeof address==='object'?address.port:port)
})
