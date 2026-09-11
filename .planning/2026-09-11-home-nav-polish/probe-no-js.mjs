import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:3000',{waitUntil:'networkidle'});
  const target=page.getByRole('link',{name:'Explore Tanzania',exact:true});
  for(let i=0;i<4;i++){
    console.log(await target.evaluate(el=>({rect:el.getBoundingClientRect().toJSON(),animations:document.getAnimations().map(a=>({state:a.playState,time:a.currentTime,target:a.effect?.target?.className})),visibility:getComputedStyle(el).visibility})));
    await page.waitForTimeout(300);
  }
  await target.click({timeout:5000});
  assert.match(page.url(),/#regions$/);
  console.log('PASS no-JS native anchor');
}finally{await browser.close();}
