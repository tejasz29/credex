import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {models,tasks,workload} from './engine.ts'

test('every selectable model has six documented task ratings',()=>{
 const rows=readFileSync('MODEL_TIERS.md','utf8').split('\n').filter(s=>s.startsWith('| ['))
 assert.equal(rows.length,models.length)
 for(const m of models){
  const row=rows.find(s=>s.startsWith('| ['+m.name+'](https://'))
  assert.ok(row,m.name)
  assert.equal(row.split('|').slice(2,2+tasks.length).map(x=>x.trim()).join(''),m.tiers)
 }
})
test('list, cache and batch rates match each individual pricing entry',()=>{
 const entries=readFileSync('PRICING_SOURCES.md','utf8').split('\n- ').slice(1)
 for(const m of models){
  const i=entries.findIndex(s=>s.startsWith(m.name+': input $'+m.input+' / output $'+m.output+' per 1M tokens — https://'))
  assert(i>=0,m.name)
  let next=i+1
  if(m.read<m.input)assert(entries[next++].startsWith('Prompt caching: write $'+m.write+' / read $'+m.read+' per 1M tokens'),m.name)
  if(m.batch)assert(entries[next].startsWith('Batch: input $'+m.input/2+' / output $'+m.output/2+' per 1M tokens'),m.name)
 }
})
test('submissions reject missing, oversized and fractional lines',()=>{
 const w={model:models[0].name,task:tasks[0],quality:'Good enough',requests:1,input:1,output:1,prefix:0,delay:100}
 assert(workload.safeParse(Array(10).fill(w)).success)
 for(const invalid of [[],Array(11).fill(w),[{...w,requests:0.5}],[{...w,input:64001}],[{...w,output:8193}]])assert(!workload.safeParse(invalid).success)
})

test('documented intake instructions and JSON schema match the outgoing request',async()=>{
 const {requestBody}=await import('./intake.ts')
 const request=JSON.parse(requestBody('We tag 200k tickets per month.'))
 const doc=readFileSync('PROMPTS.md','utf8')
 assert.equal(doc.split('~~~text\n')[1].split('~~~')[0],request.messages[0].content)
 assert.deepEqual(JSON.parse(doc.split('~~~json')[1].split('~~~')[0]),request.response_format.json_schema.schema)
})
