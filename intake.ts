import {readFileSync} from 'node:fs'
import {z} from 'zod'
import {intake,models} from './engine.ts'

const model='gpt-6-luna'
const maxOutput=1800
const maxBodyBytes=16000
const schema=z.toJSONSchema(intake)
const instructions=readFileSync('prompt.txt','utf8')

// One USD per million tokens = one microdollar per token.
// Reserve at a deliberately higher tariff than the short-context list price.
export const dailyAttempts=100
export const reserveMicros=50000
export function requestBody(description:string){
 const price=models.find(m=>m.name==='GPT-6 Luna')
 if(!price || price.input>0.2 || price.output>1)throw Error('Unreviewed tariff')
 const body=JSON.stringify({model,store:false,instructions,input:description,max_output_tokens:maxOutput,
  text:{format:{type:'json_schema',strict:true,name:'workload',schema}}})
 if(Buffer.byteLength(body)>maxBodyBytes)throw Error('Request exceeds intake budget')
 return body
}
export function parseResponse(payload:unknown){
 const response=z.object({status:z.literal('completed'),output:z.array(z.object({
  type:z.string(),content:z.unknown().optional()
 }))}).parse(payload)
 const message=response.output.find(item=>item.type==='message')
 const [part]=z.tuple([z.object({type:z.literal('output_text'),text:z.string()})]).parse(message?.content)
 return intake.parse(JSON.parse(part.text))
}
