import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['server.ts'],{env:{PATH:process.env.PATH,PORT:'3434',DB_FILE:':memory:'},stdio:['ignore','pipe','inherit']})
try{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',reject)})
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:1280,height:960}})
 p.setDefaultTimeout(5000)
 p.on('pageerror',console.error)
 await p.goto('http://localhost:3434')
 await p.waitForSelector('article')
 await p.screenshot({path:'test-results/editor.png',fullPage:true})
 await p.evaluate(()=>localStorage.setItem('workloads',JSON.stringify([{model:'GPT-6.3 Astra',inferred:42}])))
 await p.reload()
 assert.equal(await p.inputValue('[data-key=requests]'),'40000')
 await p.selectOption('[data-key=provider]','Groq')
 await p.fill('[data-key=requests]','75000')
 await p.reload()
 assert.equal(await p.inputValue('[data-key=provider]'),'Groq')
 assert.equal(await p.inputValue('[data-key=requests]'),'75000')
 p.once('dialog',d=>d.accept())
 await p.click('#reset')
 assert.equal(await p.inputValue('[data-key=requests]'),'40000')
 await p.fill('textarea','40k chats a month')
 await p.click('#extract')
 await p.getByText(/AI unavailable/).waitFor()
 await p.click('#add')
 await p.reload()
 await p.locator('article').nth(1).waitFor()
 await p.locator('article button').last().click()
 await p.click('form .primary')
 await p.waitForSelector('#copy')
 await p.reload()
 await p.waitForSelector('#copy')
 await p.screenshot({path:'test-results/report.png',fullPage:true})
 const image=await p.request.get(await p.locator('[property="og:image"]').getAttribute('content'))
 assert.equal(image.headers()['content-type'],'image/png')
 await p.setViewportSize({width:390,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
 await p.screenshot({path:'test-results/mobile.png',fullPage:true})
 await p.fill('[name=email]','sample@example.org')
 await p.click('form button')
 await p.getByText(/Saved\. Email/).waitFor()
 assert(!(await (await p.request.get(p.url().replace('/r/','/data/'))).text()).includes('example.org'))
 await p.getByRole('link',{name:/Request a call/}).waitFor()
 assert.equal(await p.locator('.options>div').count(),3)
 assert(await p.locator('.notice').innerText().then(text=>text.includes('20%')))
 const catalog=await (await p.request.get('http://localhost:3434/catalog')).json()
 const workload={model:catalog.models[0].name,requests:1,input:1,output:1,prefix:0,delay:0,task:'Chat',quality:'Good enough'}
 for(const requests of [1,1000000000]){
  const response=await p.request.post('http://localhost:3434/reports',{data:[{...workload,requests,input:requests===1?1:64000}]})
  const report=await response.json()
  await p.goto('http://localhost:3434/r/'+report.id)
  await p.waitForSelector('.notice')
  if(requests===1){
   await p.getByText(/Little room to save/).waitFor()
   assert.equal(await p.locator('[name=callRequested]').count(),0)
  }
  for(const width of [320,390,768,1280]){
   await p.setViewportSize({width,height:844})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'Overflow at '+width)
  }
 }
 await p.close()
 }finally{await browser.close()}
}finally{server.kill()}
