import assert from 'node:assert/strict';
import { chromium } from '/home/clinton/dev/terra/node_modules/playwright/index.mjs';
const browser=await chromium.launch({headless:true});
const out='/home/clinton/dev/terra/.planning/2026-09-09-nomad-font-size/browser/after';
const errors=[];const clipping=[];
for(const viewport of [{width:360,height:640},{width:390,height:667},{width:844,height:390},{width:1440,height:900}]){
 const page=await browser.newPage({viewport,reducedMotion:'reduce'});
 page.on('pageerror',error=>errors.push(error.message));
 for(const route of ['/','/destinations/coast-and-islands/','/mt-trekking/']){
  await page.goto('http://127.0.0.1:3000'+route,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  const clipped=await page.locator('.hero').evaluate(el=>el.querySelector('.hero-copy').getBoundingClientRect().bottom>el.getBoundingClientRect().bottom+1);
  if(clipped)clipping.push({viewport,route});
 }
 await page.goto('http://127.0.0.1:3000/',{waitUntil:'networkidle'});
 if(viewport.width<1241){
  const toggle=page.getByRole('button',{name:'Open menu'});
  await toggle.focus();await page.keyboard.press('Enter');
  await page.getByRole('dialog',{name:'Site menu'}).waitFor({state:'visible'});
  await page.getByRole('dialog',{name:'Site menu'}).getByRole('link',{name:'Purpose',exact:true}).scrollIntoViewIfNeeded();
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('.drawer-toggle').getAttribute('aria-expanded')==='false');
  assert(await toggle.evaluate(el=>el===document.activeElement));
 }
 await page.getByRole('button',{name:'Enquire',exact:true}).first().click();
 const dialog=page.getByRole('dialog',{name:'Make an enquiry'});
 await dialog.waitFor({state:'visible'});
 assert(await dialog.evaluate(el=>el.querySelector('h2').getBoundingClientRect().top>=el.querySelector('.close').getBoundingClientRect().bottom),'Dialog title clears the close control');
 const button=dialog.locator('button[type="submit"]');
 await button.scrollIntoViewIfNeeded();
 assert(await button.isVisible());
 if(viewport.width===390)await page.screenshot({path:out+'/enquiry-390.png'});
 await page.keyboard.press('Escape');
 assert(!(await dialog.isVisible()));
 await page.goto('http://127.0.0.1:3000/faqs/');
 const question=page.locator('main details').first();
 await question.locator('summary').focus();await page.keyboard.press('Enter');
 assert.equal(await question.getAttribute('open'),'');
 assert(parseFloat(await question.locator('p').first().evaluate(el=>getComputedStyle(el).fontSize))>=20);
 if(viewport.width===390)await question.screenshot({path:out+'/faq-open-390.png'});
 await page.close();
}
const page=await browser.newPage({viewport:{width:390,height:844}});
await page.goto('http://127.0.0.1:3000/contacts/?region=West');
assert.equal(await page.getByLabel('Where are you drawn to?').inputValue(),'West');
await page.getByLabel('Your name').fill('Test Traveller');
await page.getByLabel('Email address').fill('traveller@example.com');
await page.getByLabel('What would make this your kind of journey?').fill('Lake and forest, with time to walk.');
await page.getByRole('button',{name:'Prepare my email'}).click();
assert((await page.getByRole('link',{name:'Open email draft'}).getAttribute('href')).startsWith('mailto:info@terratanganyikasafaris.com?'));
await page.getByRole('button',{name:'Edit your details'}).click();
assert.equal(await page.getByLabel('Your name').inputValue(),'Test Traveller');
await browser.close();
console.log(JSON.stringify({viewports:4,menuEnquiryFaq:'passed',contactEmailDraft:'passed',errors,clipping},null,2));
assert.equal(errors.length,0);assert.equal(clipping.length,0);
