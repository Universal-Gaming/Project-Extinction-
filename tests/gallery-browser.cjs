const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch();try{
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
await page.locator('#art-heading').scrollIntoViewIfNeeded();
assert.equal(await page.locator('#gallery-count').textContent(),'Showing 12 of 51 artworks');
while(await page.locator('#gallery-more').isVisible())await page.locator('#gallery-more').click();
assert.equal(await page.locator('#gal button').count(),51);
assert.equal(await page.locator('#gallery-count').textContent(),'Showing 51 of 51 artworks');
const btn=page.locator('#gal button').nth(8);await btn.scrollIntoViewIfNeeded();const image=btn.locator('img');
await image.evaluate(el=>el.decode());assert((await image.evaluate(el=>el.naturalWidth))>0);
assert((await image.getAttribute('src')).endsWith('.webp'));
await btn.click();await page.locator('#lb').waitFor({state:'visible'});await page.locator('#lbi').evaluate(el=>el.decode());assert((await page.locator('#lbi').getAttribute('src')).endsWith('.png'));
await page.keyboard.press('ArrowRight');await page.keyboard.press('Escape');await page.locator('#lb').waitFor({state:'hidden'});
await page.locator('#flt button[data-category="Infrastructure"]').click();assert((await page.locator('#gal button').count())>0);assert((await page.locator('#gallery-count').textContent()).includes('Infrastructure'));
const standalone=await browser.newPage({reducedMotion:'reduce'});await standalone.goto('http://127.0.0.1:8765/project-extinction-single-file.html',{waitUntil:'domcontentloaded'});assert.equal(await standalone.locator('#gallery-count').textContent(),'Showing 12 of 51 artworks');assert((await standalone.locator('#gal img').nth(8).getAttribute('src')).startsWith('data:image/webp;base64,'));
const page2=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
await page2.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
for(const id of ['vision','world','gameplay','technology','development','media','faq','community']){
 const section=page2.locator('#'+id);assert.equal(await section.count(),1);assert(await section.locator('h2').first().isVisible());assert((await section.innerText()).length>100);
}
assert.equal(await page2.locator('.survival-loop article').count(),5);
assert.equal(await page2.locator('.detail-boros article').count(),5);
assert.equal(await page2.locator('#faq details').count(),7);
const question=page2.locator('#faq details').first();await question.locator('summary').click();assert(await question.evaluate(el=>el.open));
assert(await page2.locator('#development').innerText().then(t=>t.includes('not completed Unreal Engine content')));
assert.equal(await page2.locator('#gallery-count').textContent(),'Showing 12 of 51 artworks');
console.log('Expanded content, five boroughs, survival loop, FAQ, status disclosures and mobile gallery PASS');
// Archive is a connected set of ten fictional recovered emails.
for(const p of [page,page2,standalone]){
 const files=p.locator('#archive-mail .archive-file');
 assert.equal(await files.count(),10);
 for(let i=0;i<10;i++){const file=files.nth(i);await file.locator('summary').click();assert(await file.evaluate(e=>e.open));assert((await file.locator('.mail-text').innerText()).length>350);assert.equal(await file.locator('.mail-meta dt').count(),4);await file.locator('summary').click()}
 await p.locator('#archive-mail [data-command="help"]').click();
 assert((await p.locator('#tout').innerText()).includes('open <001-010>'));
 async function command(v){await p.locator('#tin').fill(v);await p.locator('#tf button[type="submit"]').click()}
 await command('morrow');assert((await p.locator('#tout').innerText()).includes('PROJECT MORROW'));
 await command('quiet');assert((await p.locator('#tout').innerText()).includes('Recovery unconfirmed'));
 await command('zone g');assert((await p.locator('#tout').innerText()).includes('predates MORROW'));
 await command('cure');assert((await p.locator('#tout').innerText()).includes('No verified cure'));
 await command('open 010');assert(await files.nth(9).evaluate(e=>e.open));
 await command('clear');assert.equal(await p.locator('#tout').textContent(),'');
}
console.log('Ten classified emails, desktop/mobile/standalone, terminal shortcuts, hidden clues and file navigation PASS');
// Counter stays inactive on local builds; simulate production without incrementing real stats.
for(const p of [page,page2,standalone]){
 assert.equal(await p.locator('#views-badge').getAttribute('src'),null);
 assert((await p.locator('#views-fallback').innerText()).includes('Visits: -'));
}
const badgeURL='https://hits.sh/universal-gaming.github.io/Project-Extinction-.svg';
const publicHosts=['https://extinction.universalgaming.us/','https://universal-gaming.github.io/Project-Extinction-/'];
for(const host of publicHosts){
 const counterPage=await browser.newPage({reducedMotion:'reduce'});
 let requests=0;
 await counterPage.route('**/*',route=>route.abort());
 await counterPage.route(host,route=>route.fulfill({contentType:'text/html',body:require('node:fs').readFileSync('index.html','utf8')}));
 await counterPage.route(badgeURL+'?*',route=>{requests++;return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="24"><text x="2" y="16">Visits: 1</text></svg>'})});
 await counterPage.goto(host,{waitUntil:'domcontentloaded'});
 await counterPage.locator('#views-badge').waitFor({state:'visible'});
 assert.equal(requests,1);
 assert.equal(await counterPage.locator('nav #site-views').count(),1);
 assert.equal(await counterPage.locator('footer #site-views').count(),0);
 assert(await counterPage.locator('#views-fallback').isHidden());
 assert((await counterPage.locator('#views-badge').getAttribute('src')).includes('label=Visits%3A'));
 await counterPage.unroute(badgeURL+'?*');
 await counterPage.route(badgeURL+'?*',route=>route.abort());
 await counterPage.reload({waitUntil:'domcontentloaded'});
 await counterPage.waitForFunction(()=>!document.querySelector('#views-fallback').hidden && document.querySelector('#views-fallback').textContent==='Visits: —');
 assert(await counterPage.locator('#views-badge').isHidden());
 assert.equal(await counterPage.locator('#views-fallback').getAttribute('title'),'Visit counter unavailable');
 await counterPage.close();
}
console.log('Production-only site counter, mock badge rendering and network failure fallback PASS');
console.log('Gallery count, lazy thumbnails, fullscreen originals, filters and standalone edition PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
