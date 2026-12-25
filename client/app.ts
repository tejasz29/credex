import type {calculate,models as catalog} from '../engine.ts'
type Result=ReturnType<typeof calculate>
type Line=Parameters<typeof calculate>[0]
type Draft=Line & {inferred?:string[]}
type Report={id:string,current:number,after:number,lines:Result[]}
type Responses={intake:{lines:Draft[]},reports:Report,lead:{sent:boolean}}
type Catalog={models:typeof catalog,tasks:string[],quality:string[],booking:string}
const main=document.querySelector('main')!
const {models,tasks,quality,booking}:Catalog=await fetch('/catalog').then(r=>r.json())
const example={model:models[0].name,requests:40000,input:8000,output:400,task:tasks[0],quality:quality[1],prefix:60,delay:20}
const getProvider=(w:Draft)=>models.find(m=>m.name===w.model)!.provider
const money=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2})
let lines:Draft[]=[{...example}]
try{
 const stored:Draft[]=JSON.parse(localStorage.getItem('workloads')||'null')
 const validDraft=(w:Draft)=>models.some(m=>m.name===w.model)
   && tasks.includes(w.task) && quality.includes(w.quality)
   && [w.requests,w.input,w.output,w.prefix,w.delay].every(Number.isSafeInteger)
   && (w.inferred===undefined || Array.isArray(w.inferred))
 if(Array.isArray(stored)&&stored.length&&stored.length<=10&&stored.every(validDraft)) lines=stored
}catch{console.warn('Saved draft unavailable')}
function persist(){try{localStorage.setItem('workloads',JSON.stringify(lines))}catch{console.warn('Storage unavailable')}}
async function post<K extends keyof Responses>(path:K,data:unknown):Promise<Responses[K]>{
 const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
function editor(){
 main.innerHTML=`<div class="hero"><div><span class="tag">LLM cost optimizer / 01</span><h1>Find the waste in your LLM bill.</h1><p>Compare models, caching and batch pricing across six providers. Get a shareable savings estimate without signing in.</p></div><div aria-hidden="true" class="art">${[135,121,99,90,63,49,38].map(h=>'<i style="height:'+h+'px"></i>').join('')}</div></div>
 <section class="dark"><label for="description">✦ &nbsp; Describe your workload <b> • Optional AI setup</b></label><div class="row"><textarea maxlength="1200" id="description" placeholder="We run 40k support chats a month and tag 200k tickets overnight…"></textarea><button id="extract" class="primary">Fill fields ↓</button></div><output></output>Text goes to OpenAI. Omit secrets. Review estimates before calculating.</section>
 <form><div class="row"><h2>Your workloads</h2><button type="button" id="reset" class="right">Reset to sample</button></div><p class="muted">Edit the sample below. Drafts stay on this device.</p><div id="lines"></div><div class="row"><button type="button" id="add">＋ Add workload</button><button class="primary right">Calculate savings →</button></div><p class="muted">Calculating creates a public link with your models, volumes and estimates.</p><output></output></form>`
 const form=main.querySelector('form')!
 let revision=0
 main.oninput=()=>{revision++}
 function draw(){
  revision++
  persist()
  document.querySelector('#lines')!.innerHTML=lines.map((w,i)=>{
   function field(key:keyof Line|'provider',title:string,values?:string[]|null,max?:number){
    const value=key==='provider'?getProvider(w):w[key]
    return `<label>${title} ${w.inferred?.includes(key)?'<em>inferred</em>':''}${values?`<select data-key="${key}">${values.map(v=>`<option ${value===v?'selected':''}>${v}</option>`).join('')}</select>`:`<input data-key="${key}" required type="number" inputmode="numeric" min="${max===100?0:1}" max="${max}" value="${Number(value)}">`}</label>`
   }
   return `<article><div class="row"><strong>Workload ${String(i+1).padStart(2,'0')}</strong>${lines.length>1?'<button type="button" class="right">Remove</button>':''}</div><div class="grid fields">${field('provider','Provider',[...new Set(models.map(m=>m.provider))])}${field('model','Model',models.filter(m=>m.provider===getProvider(w)).map(m=>m.name))}${field('task','Task',tasks)}${field('quality','Quality',quality)}${field('requests','Monthly requests',null,1e9)}${field('input','Input tokens / request',null,64000)}${field('output','Output tokens / request',null,8192)}${field('prefix','Repeated prefix (%)',null,100)}${field('delay','Can wait 24 hours (%)',null,100)}</div></article>`
  }).join('')
  form.querySelectorAll('article').forEach((el,i)=>{
   const w=lines[i]
   el.oninput=({target:t})=>{
    if(!(t instanceof HTMLSelectElement||t instanceof HTMLInputElement))return
    const k=t.dataset.key as keyof Line|'provider'
    if(k==='provider'){
      w.model=models.find(m=>m.provider===t.value)!.name
      w.inferred=w.inferred?.filter(v=>v!=='model')
      draw()
      form.querySelectorAll<HTMLSelectElement>('[data-key=provider]')[i].focus()
      return
    }
    if(k==='task'||k==='model'||k==='quality') w[k]=t.value
    else w[k]=Number(t.value)
    w.inferred=w.inferred?.filter(v=>v!==k)
    t.parentElement!.querySelector('em')?.remove()
    persist()
   }
   if(lines.length>1)el.querySelector('button')!.onclick=()=>{lines.splice(i,1);draw()}
  })
  document.querySelector<HTMLButtonElement>('#add')!.disabled=lines.length>=10
 }
 draw()
 document.querySelector<HTMLButtonElement>('#reset')!.onclick=()=>{
  if(!confirm('Replace all saved workloads with the sample?'))return
  lines=[{...example}]
  document.querySelector('textarea')!.value=''
  main.querySelectorAll('output').forEach(o=>o.textContent='')
  draw()
 }
 document.querySelector<HTMLButtonElement>('#add')!.onclick=()=>{lines.push({...example});draw();form.querySelectorAll<HTMLSelectElement>('[data-key=provider]')[lines.length-1].focus()}
 document.querySelector<HTMLButtonElement>('#extract')!.onclick=async()=>{
  const status=main.querySelector('output')!
  const button=document.querySelector<HTMLButtonElement>('#extract')!
 button.disabled=true
 status.textContent='Reading workload…'
  const startedAt=revision
  try{
   const response=await post('intake',{description:document.querySelector('textarea')!.value})
   if(startedAt!==revision || !button.isConnected){
    status.textContent='Your edits were kept. Fill fields again to replace them.'
    return
   }
   lines=response.lines
   draw()
   status.textContent='Review inferred fields below.'
  }
  catch(error){
   status.textContent=error instanceof Error && error.message==='429'
    ? 'Daily AI limit reached. Enter your workload manually below.'
    : 'AI unavailable or input invalid. Enter your workload manually below.'
  }finally{button.disabled=false}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  revision++
  try{const data=await post('reports',lines.map(w=>{const copy={...w};delete copy.inferred;return copy}))
  history.pushState({},'','/r/'+data.id);results(data)}
  catch{form.querySelector('output')!.textContent='Could not create report. Check inputs or retry later.'}
 }
}
function tradeoff(w:Result,option:Result['options'][number]){
 const from=models.find(m=>m.name===w.model)
 const to=models.find(m=>m.name===option.name)
 const migration=option.name===w.model?'Keep your integration.':from?.provider===to?.provider?'Same provider. Retest prompts.':'New provider. Check data policies.'
 const cost=option.batch>0?'Requires delayed requests.':option.cache>0?'Depends on prefix reuse.':option.tier===1?'Limit to simple cases.':option.tier===3?'Meets the frontier filter.':'Check edge cases before rollout.'
 return migration+' '+cost
}
function results(data:Report|null){
 if(!data){main.textContent='Report unavailable.';return}
 const {current,after,lines}=data,s=current-after
 const commitment=lines.reduce((sum,w)=>sum+w.levers.Commit,0)
 const independent=Math.max(0,s-commitment)
 const efficient=independent<0.005
 const low=s<50 || efficient
 const pct=current?Math.round(s/current*100):0
 main.innerHTML=`<div class="hero report-heading"><div><span class="tag">Public cost report · ${lines.length} workload${lines.length===1?'':'s'}</span><h1>${s<.005?'No projected savings':money(s)+' / month'}</h1><p>${s<.005?'Review your quality settings and alternatives below.':'Estimated savings including a Meterline commitment.'}</p></div><div class="row"><a href="/">Calculator</a><button id="copy">Copy public link ↗</button></div></div>
 <section class="dark summary"><div class="stats">${['Today / month','Optimized / month','Annual savings'].map((v,i)=>`<div>${v}<b>${money([current,after,s*12][i])}</b></div>`).join('')}</div>
 <div class="meter" aria-hidden="true"><i style="width:${pct}%"></i></div>
 <div class="row"><strong>${pct}% projected reduction</strong><span class="right">${money(after+commitment)} / month without a commitment</span></div></section>
 <p class="notice">${efficient?'Your setup is already efficient within these assumptions. No operational savings identified.':money(independent)+' / month comes from workload changes.'} ${commitment>0?money(commitment)+' / month depends on an assumed 20% commitment discount.':''}</p>
 ${s>1000?`<section class="dark row"><h2>Review your savings with Meterline</h2><a class="button right" href="${booking||'#save'}">Request a call ↗</a></section>`:''}
 <article><h2>Where savings come from</h2>${Object.keys(lines[0].levers).map(k=>{
 const n=lines.reduce((a,w)=>a+w.levers[k as keyof Result["levers"]],0)
 return `<div class="bar"><span>${k}${n<0?' cost':''}</span><progress aria-label="${k}" max="${Math.max(s,Math.abs(n),0.000001)}" value="${Math.abs(n)}"></progress><b>${money(n)}</b></div>`
 }).join('')}<p class="muted">Switch or route → batch delayed calls → cache remaining calls → assumed 20% commitment. <a href="#method">See assumptions</a></p></article>
 ${lines.map(w=>`<article><span class="tag">${w.task} • ${w.requests.toLocaleString()} requests • ${w.input} in / ${w.output} out</span><h2>${w.model} → ${w.choice}</h2><p>${money(w.current)} → ${money(w.after)} / month • Save ${money(w.current-w.after)}</p><p>${w.reason}</p><h3>Top options before commitment</h3><div class="stats options">${w.options.map(o=>`<div><strong>${o.name}</strong><br>${money(o.total)} / mo • Tier ${o.tier}<br><span class="muted">${tradeoff(w,o)}</span></div>`).join('')}</div></article>`).join('')}
 <section id="save"><h2>${low?'Little room to save. Get price drop alerts.':s>1000?'Email your report':'Email this report'}</h2><form><div class="grid"><label>Email<input name="email" type="email" maxlength="254" required></label><label>Company (optional)<input name="company" maxlength="100"></label><label>Role (optional)<input name="role" maxlength="80"></label><label>Monthly spend (optional)<select name="band"><option value="">Choose range</option><option>Under $1k</option><option>$1k–10k</option><option>Over $10k</option></select></label></div><p>Contact details stay private.</p>${s>1000?'<label><input type="checkbox" name="callRequested" style="width:auto;min-height:0"> Contact me about a Meterline call</label><br>':''}<button class="primary">${low?'Send report and notify me':'Send report'}</button><output></output></form></section>`
 const heading=main.querySelector('h1')!
 heading.tabIndex=-1
 if(document.activeElement===document.body && document.title==='Prefix') heading.focus({preventScroll:true})
 scrollTo(0,0)
 document.querySelector<HTMLButtonElement>('#copy')!.onclick=async e=>{const b=e.currentTarget as HTMLButtonElement;try{await navigator.clipboard.writeText(location.href);b.textContent='Copied!'}catch{prompt('Copy this link',location.href)}}
 main.querySelector('form')!.onsubmit=async e=>{
  e.preventDefault()
  const status=main.querySelector('output')!
  const button=main.querySelector<HTMLButtonElement>('form button')!
  button.disabled=true
  status.textContent='Saving…'
  try{const r=await post('lead',{...Object.fromEntries(new FormData(e.currentTarget as HTMLFormElement)),id:data.id,alerts:low,callRequested:new FormData(e.currentTarget as HTMLFormElement).has('callRequested')});status.textContent=r.sent?'Email queued.':'Saved. Email unavailable, copy your link above.'}
  catch(error){status.textContent=error instanceof Error && error.message==='429'?'Daily submission limit reached. Copy your link above.':'Could not save. Copy your link above.'}
  finally{button.disabled=false}
 }
}
window.onpopstate=()=>location.reload()
if(location.pathname.startsWith('/r/'))results(await fetch('/data/'+location.pathname.split('/').pop()).then(r=>r.json()))
else editor()
