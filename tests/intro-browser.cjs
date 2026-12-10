const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const expected = ['UGN STUDIOS','BEFORE THE FALL','THE OUTBREAK','THE SILENT CITY','THE WORLD DIDN’T END.','PROJECT: EXTINCTION'];
(async () => {
 const browser = await chromium.launch({headless:true});
 fs.mkdirSync('intro-screenshots',{recursive:true});
 try {
  await Promise.all([[1920,740],[390,844]].map(async ([width,height])=>{
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   try {
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
    await page.locator('#intro.running').waitFor({timeout:15000});
    for(let i=0;i<expected.length;i++){
     const title=expected[i];
     await page.waitForFunction(t=>document.getElementById('cin-title').textContent===t,title,{timeout:8000});
     const info=await page.locator('#cin-title').evaluate(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el),p=getComputedStyle(el.parentElement);
      return {text:el.textContent,subtitle:document.getElementById('cin-sub').textContent,visible:s.visibility==='visible'&&s.display!=='none'&&s.opacity==='1'&&p.opacity==='1',layer:Number(p.zIndex),center:Math.abs(r.x+r.width/2-innerWidth/2)<3,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,width:r.width,height:r.height,font:parseFloat(s.fontSize)};
     });
     assert(info.visible&&info.center&&info.inside&&info.width>0&&info.height>0&&info.layer>=5&&info.font>=30&&info.subtitle,JSON.stringify(info));
     await page.screenshot({path:'intro-screenshots/'+width+'-scene-'+i+'.png',timeout:3000});
     console.log(width,title,'PASS');
    }
    await page.locator('#intro').waitFor({state:'hidden',timeout:8000});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('#intro').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
    await page.locator('#intro').waitFor({state:'hidden',timeout:4000});
   }finally{await page.close()}
  }));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
