import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {requestBody,parseResponse,dailyAttempts,reserveMicros} from './intake.ts'

async function fixture(t,railway=false){
 const dir=mkdtempSync(join(tmpdir(),'prefix-test-'))
 let child,url
 async function stop(){
  if(!child||child.exitCode!==null||child.signalCode)return
  const exited=once(child,'exit')
  child.kill()
  await exited
 }
 t.after(async()=>{await stop();rmSync(dir,{recursive:true,force:true})})
 async function restart(){
  await stop()
  child=spawn(process.execPath,['--import','./fixtures/providers.mjs','server.ts'],{
   env:{PORT:'0',TRUST_PROXY:railway?'0':'1',RAILWAY_ENVIRONMENT_ID:railway?'test':'',RAILWAY_VOLUME_MOUNT_PATH:dir,PUBLIC_URL:'https://prefix.example',
    GROQ_API_KEY:'dummy',RESEND_KEY:'dummy',FROM_EMAIL:'demo@example.org'},
   stdio:['ignore','pipe','inherit']})
  const port=await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('server failed')})])
  url='http://127.0.0.1:'+String(port[0]).trim()
 }
 await restart()
 const post=(path,data,ip=1)=>fetch(url+'/'+path,{method:'POST',headers:{
  'Content-Type':'application/json','X-Forwarded-For':railway?'192.0.2.1':'192.0.2.'+ip,...(railway?{'X-Real-IP':ip===0?'invalid':'192.0.2.'+ip}:{})},body:JSON.stringify(data)})
 return {restart,post,get:path=>fetch(url+'/'+path),ai:(description,ip)=>post('intake',{description},ip)}
}
test('request and response envelopes enforce the budget assumptions',()=>{
 const body=JSON.parse(requestBody('support chats'))
 assert.equal(body.model,'openai/gpt-oss-20b')
 assert.equal(body.max_completion_tokens,1800)
 assert(body.response_format.json_schema.strict)
 assert(dailyAttempts*reserveMicros<=5_000_000)
 assert.throws(()=>requestBody('a'.repeat(16000)))
 assert.throws(()=>parseResponse({choices:[{finish_reason:'length',message:{content:'{}'}}]}))
})
test('intake validates, recovers from provider errors and limits each IP',async t=>{
 const {ai}=await fixture(t)
 assert.equal((await ai('a'.repeat(1201))).status,400)
 for(const input of ['timeout','invalid'])assert.equal((await ai(input)).status,502)
 for(let i=0;i<6;i++)assert.deepEqual((await (await ai('40k chats')).json()).lines[0].inferred,['input','output'])
 assert.equal((await ai('40k chats')).status,429)
 assert.equal((await ai('40k chats',2)).status,200)
})
test('concurrent reservations across IPs survive process restart',async t=>{
 const {ai,restart}=await fixture(t)
 const replies=await Promise.all(Array.from({length:108},(_,i)=>ai('40k chats',i+1)))
 assert.equal(replies.filter(r=>r.status===200).length,100)
 assert.equal(replies.filter(r=>r.status===429).length,8)
 await restart()
 assert.equal((await ai('40k chats',120)).status,429)
})
test('reports survive restart and never expose saved leads or call consent',async t=>{
 const {ai,restart,post,get}=await fixture(t)
 const line=(await (await ai('40k chats')).json()).lines[0]
 delete line.inferred
 const {id}=await (await post('reports',[line])).json()
 const lead={id,email:'reader@example.org',company:'Hidden Company',role:'Engineer',band:'',alerts:true}
 assert.equal((await post('lead',{...lead,callRequested:true})).status,400)
 assert.equal((await post('lead',{...lead,email:'timeout@example.org'})).status,202)
 for(let i=0;i<3;i++)assert.equal((await (await post('lead',lead)).json()).sent,true)
 assert.equal((await post('lead',lead)).status,429)
 await restart()
 for(const path of ['r/','data/']){
  const r=await get(path+id)
  assert.equal(r.status,200)
  assert.doesNotMatch(await r.text(),/reader@|Hidden Company|callRequested/)
 }
})

test('Railway separates users behind a shared proxy and bounds invalid addresses',async t=>{
 const {ai}=await fixture(t,true)
 for(let i=0;i<8;i++)assert.equal((await ai('40k chats',1)).status,200)
 assert.equal((await ai('40k chats',1)).status,429)
 assert.equal((await ai('40k chats',2)).status,200)
 for(let i=0;i<8;i++)assert.equal((await ai('40k chats',0)).status,200)
 assert.equal((await ai('40k chats',0)).status,429)
})
