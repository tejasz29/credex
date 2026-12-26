import {readFileSync} from 'node:fs'
import {z} from 'zod'
import {intake,models} from './engine.ts'

const model='openai/gpt-oss-20b'
const maxOutput=1800
const maxBodyBytes=16000
const schema=z.toJSONSchema(intake)
const instructions=readFileSync('prompt.txt','utf8')

// One USD per million tokens = one microdollar per token.
// Reserve at a deliberately higher tariff than the short-context list price.
export const dailyAttempts=100
export const reserveMicros=50000
export function requestBody(description:string){
 const price=models.find(m=>m.provider==='Groq' && m.name==='GPT OSS 20B')
 if(!price || price.input>0.2 || price.output>1)throw Error('Unreviewed tariff')
 const body=JSON.stringify({
  model,reasoning_effort:'low',max_completion_tokens:maxOutput,
  messages:[{role:'system',content:instructions},{role:'user',content:description}],
  response_format:{type:'json_schema',json_schema:{strict:true,name:'workload',schema}}
 })
 if(Buffer.byteLength(body)>maxBodyBytes)throw Error('Request exceeds intake budget')
 return body
}
export function parseResponse(payload:unknown){
 const choice=z.object({
  finish_reason:z.literal('stop'),message:z.object({content:z.string()})
 })
 const {choices}=z.object({choices:z.tuple([choice])}).parse(payload)
 return intake.parse(JSON.parse(choices[0].message.content))
}
