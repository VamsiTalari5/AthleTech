const { chromium }=require('playwright')
const fs=require('node:fs')
async function main(){
 const browser=await chromium.launch()
 try {
 const size={width:390,height:844}
 const context=await browser.newContext({viewport:size,recordVideo:{dir:'clips',size}})
 const page=await context.newPage()
 page.on('pageerror',e=>console.error(e.message))
 await page.goto('http://127.0.0.1:8111')
 const open=page.getByText(/Try offline demo/)
 await open.waitFor({timeout:15000})
 await page.screenshot({path:'docs/welcome.png'})
 await page.waitForTimeout(2500)
 await open.click()
 await page.getByText(/Offline demo.*recent tests/).waitFor({timeout:10000})
 await page.screenshot({path:'docs/journal.png'})
 await page.waitForTimeout(3500)
 for(let i=0;i<7;i++){
   await page.mouse.move(205,600)
   await page.mouse.wheel(0,220)
   await page.waitForTimeout(950)
 }
 await page.getByText(/Exit demo and clear attempts/).click()
 await open.waitFor()
 await page.waitForTimeout(1500)
 await context.close()
 fs.copyFileSync(await page.video().path(),'docs/walkthrough.webm')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
