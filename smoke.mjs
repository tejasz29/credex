import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['server.ts'],{env:{PATH:process.env.PATH,PORT:'3434',DB_FILE:':memory:'},stdio:['ignore','pipe','inherit']})
try{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',reject)})
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:1280,height:960},recordVideo:{dir:'../../work/video'}})
 p.setDefaultTimeout(5000)
 p.on('pageerror',console.error)
 await p.goto('http://localhost:3434')
 await p.waitForSelector('article')
 await p.screenshot({path:'screens/editor.png',fullPage:true})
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
 await p.screenshot({path:'screens/report.png',fullPage:true})
 const image=await p.request.get(await p.locator('[property="og:image"]').getAttribute('content'))
 assert.equal(image.headers()['content-type'],'image/png')
 await p.setViewportSize({width:390,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
 await p.screenshot({path:'screens/mobile.png',fullPage:true})
 await p.fill('[name=email]','sample@example.org')
 await p.click('form button')
 await p.getByText(/Saved\. Email/).waitFor()
 assert(!(await (await p.request.get(p.url().replace('/r/','/data/'))).text()).includes('example.org'))
 await p.close()
 }finally{await browser.close()}
}finally{server.kill()}
