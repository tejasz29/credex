import test from 'node:test'
import assert from 'node:assert/strict'
import {calculate,quote,intake,models,tasks,quality} from './engine.ts'
const sample={requests:1000,model:models[4].name,input:10000,output:200,task:tasks[0],quality:quality[2],delay:0,prefix:0}
const calc=fields=>calculate({...sample,...fields})
test('commitment is applied last',()=>assert.equal(calc({}).after,35.2))
test('fully batched traffic has no cache savings',()=>{
 const r=calc({delay:100,prefix:100})
 assert.equal(r.levers.Cache,0)
 assert.equal(r.after,17.6)
})
test('cache write premium reduces the benefit',()=>assert.equal(calc({model:'Claude Haiku 5.5',task:tasks[1],quality:quality[1],prefix:100,output:1}).levers.Cache.toFixed(3),'0.785'))
test('short prefixes receive no savings',()=>assert.equal(calc({prefix:10}).levers.Cache,0))
test('all savings reconcile without overlap',()=>{
 for(const m of models)for(const task of tasks)for(const q of quality){
 const r=calc({model:m.name,task,quality:q,prefix:70,delay:35})
 assert(Math.abs(r.current-r.after-Object.values(r.levers).reduce((a,b)=>a+b))<1e-8)
 assert(r.after<=r.current && r.after>=0)
 assert(!r.levers.Routing||!r.levers.Switch)
 }
})
const valid=fields=>intake.safeParse({lines:[{...sample,inferred:[],...fields}]}).success
test('accepts inferred volume',()=>assert(valid({inferred:['requests']})))
test('rejects hallucinated models',()=>assert(!valid({model:'unknown'})))
test('rejects invalid percentages',()=>assert(!valid({prefix:101})))
test('rejects extra contact fields',()=>assert(!valid({email:'private'})))
test('Groq bills nine hits and one ordinary prompt per ten real-time calls',()=>{
 const r=quote({...sample,requests:20,prefix:100,delay:50},models[17])
 assert.equal(r.cache.toFixed(5),'0.00765')
 assert.equal(r.batch,r.price/4)
})
test('Mistral batches only whole eligible requests',()=>{
 const r=quote({...sample,requests:3,delay:50},models[11])
 assert.equal(r.batch,r.price/6)
})
test('cache threshold is inclusive',()=>{
 const q=input=>quote({...sample,input,prefix:100},models[0]).cache
 assert.equal(q(4095),0)
 assert(q(4096)>0)
})
test('a cheap model below frontier cannot count as a frontier saving',()=>{
 const r=calc({model:'Ministral 3B'})
 assert.equal(r.current,r.after)
 assert(r.options.every(o=>o.tier===3))
})
test('routing reprices each pool with its own cold writes',()=>{
 const r=calc({model:'DeepSeek V4.1 Flash',requests:101,quality:quality[1],prefix:100})
 assert(r.levers.Routing>0)
 assert.equal(r.levers.Cache,quote({...sample,requests:71,prefix:100},models[14]).cache+quote({...sample,requests:30,prefix:100},models[2]).cache)
})
