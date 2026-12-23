import test from 'node:test'
import assert from 'node:assert/strict'
import {calculate,intake,models,tasks,quality} from './engine.ts'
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
