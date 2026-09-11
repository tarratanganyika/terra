import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true});
let release;
const gate=new Promise(resolve=>{release=resolve;});
try {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  let held=false;
  await page.route('**/*',async route=>{
    if(route.request().url().includes('lake-natron')){held=true;await gate;}
    await route.continue();
  });
  await page.goto(process.env.TERRA_URL || 'http://127.0.0.1:3000',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('[data-home] [data-reveal-state]'));
  await page.locator('.manifesto-frame').evaluate(el=>scrollTo({top:el.getBoundingClientRect().top+scrollY-100,behavior:'instant'}));
  await page.waitForTimeout(1600);
  assert(held,'initial active Natron photograph is intentionally delayed');
  const waiting=await page.locator('.manifesto-frame').evaluate(el=>({state:el.dataset.revealState,activeLoaded:el.querySelector('[data-active="true"] img').complete,firstLoaded:el.querySelector('img').complete}));
  assert.equal(waiting.firstLoaded,true,'inactive first photograph has loaded');
  assert.equal(waiting.activeLoaded,false,'active photograph is still loading');
  assert.equal(waiting.state,'pending','reveal waits for the active photograph');
  release();
  await page.waitForFunction(()=>document.querySelector('.manifesto-frame').dataset.revealState==='visible');
  assert(await page.locator('.manifesto-frame [data-active="true"] img').evaluate(img=>img.naturalWidth>0));
  console.log('PASS: photo reveal waits for the active scene, then reveals once it can paint');
}finally{release();await browser.close();}
