import {z} from 'zod'
import {monthlyCost} from './cost.mjs'

export const tasks=['Chat','Extraction / classification','Summary','Code','RAG / Q&A','Agent']
export const quality=['Cheapest that works','Good enough','Must stay frontier']
function model(provider:string,name:string,input:number,output:number,tiers:string,read=input,write=input,batch=false){
 return {provider,name,input,output,tiers,read,write,batch}
}
export const models=[
 model('OpenAI','GPT-6.3 Astra',8,40,'333333',.4,10,true),
 model('OpenAI','GPT-6.1 Terra',1,5,'232222',.05,1.25,true),
 model('OpenAI','GPT-6 Luna',.1,.5,'121111',.01,.125,true),
 model('Anthropic','Claude Fable 5.2',8,40,'333333',.2,10,true),
 model('Anthropic','Claude Opus 5.6',4,20,'333333',.2,5,true),
 model('Anthropic','Claude Sonnet 5.6',2,10,'232322',.1,2.5,true),
 model('Anthropic','Claude Haiku 5.5',.1,.5,'121111',.01,.125,true),
 model('Google','Gemini Carbon',4,20,'333333',.2,4,true),
 model('Google','Gemini Neon',3,15,'232222',.15,3,true),
 model('Google','Gemini Helium',1.5,7.5,'222121',.075,1.5,true),
 model('Mistral','Mistral Large 4',.7,2.1,'232222',.07),
 model('Mistral','Mistral Small 4',.15,.6,'122111'),
 model('Mistral','Ministral 3B',.1,.1,'111000'),
 model('DeepSeek','DeepSeek V4 Pro',1.32,3.96,'232322',.044),
 model('DeepSeek','DeepSeek V4.1 Flash',.3,1.2,'222222',.006),
 model('Groq','Qwen3.8 27B',.8,4,'222221'),
 model('Groq','GPT OSS 120B',.33,.71,'222221'),
 model('Groq','GPT OSS 20B',.17,.36,'121111')]
const percent=z.int().min(0).max(100)
export const line=z.strictObject({
 model:z.enum(models.map(m=>m.name)),task:z.enum(tasks),quality:z.enum(quality),
 requests:z.int().min(1).max(1e9),input:z.int().min(1).max(64000),
 output:z.int().min(1).max(8192),prefix:percent,delay:percent
})
export const workload=z.array(line).min(1).max(10)
export const intake=z.strictObject({lines:z.array(line.extend({inferred:z.array(line.keyof()).max(8)})).min(1).max(10)})
export function calculate(w:z.infer<typeof line>){
 const task=tasks.indexOf(w.task), floor=quality.indexOf(w.quality)+1
 const options=models.map(m=>{
   const price=monthlyCost(w.requests,w.input,w.output,m.input,m.output)
   const batch=m.batch?price*w.delay/200:0
   const realtime=w.requests*(m.batch?1-w.delay/100:1)
   const repeated=Math.floor(w.input*w.prefix/100)
   // Model clusters of ten requests within one cache lifetime.
   const writes=Math.ceil(realtime/10)
   const cache=repeated<4096?0:Math.max(0,repeated*((realtime-writes)*(m.input-m.read)-writes*(m.write-m.input))/1e6)
   return {name:m.name,tier:Number(m.tiers[task]),price,batch,cache,total:price-batch-cache}
 }).sort((a,b)=>a.total-b.total)
 const current=options.find(m=>m.name===w.model)!
 const eligible=options.filter(m=>m.tier>=floor)
 const target=eligible[0].total<current.total?eligible[0]:current
 const easy=options.find(m=>m.tier>=1)!
 const share=floor===2 && current.tier>=floor && easy.total<current.total ? .3:0
 const routeTotal=current.total*(1-share)+easy.total*share
 const routed=routeTotal<target.total
 const chosen=routed?current:target
 const fraction=routed?share:0
 const blend=(key:'batch'|'cache')=>chosen[key]*(1-fraction)+easy[key]*fraction
 const net=routed?routeTotal:target.total
 const levers={Switch:current.price-chosen.price,Routing:(current.price-easy.price)*fraction,Batch:blend('batch'),Cache:blend('cache'),Commit:net*.2}
 return {...w,current:current.price,after:net*.8,levers,choice:routed?'30% to '+easy.name+' • 70% stay':chosen.name,
 reason:chosen.tier<floor?'Current model is below your requested tier. Meeting it costs extra.':routed?'Only route verified easy cases. Keep complex work on the current model.':chosen===current?'No qualifying switch beats this model after discounts.':'Lowest estimated cost in the requested tier or higher. Replay a sample before switching.',
 options:eligible.slice(0,3)}
}
