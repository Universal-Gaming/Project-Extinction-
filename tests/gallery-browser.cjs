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
console.log('Gallery count, lazy thumbnails, fullscreen originals, filters and standalone edition PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
