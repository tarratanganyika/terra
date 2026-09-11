import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try {
  const page=await browser.newPage({viewport:{width:390,height:900},isMobile:true,hasTouch:true});
  await page.goto('http://127.0.0.1:4321',{waitUntil:'networkidle'});
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=500;y<height;y+=650){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(80);}
  await page.waitForTimeout(900);
  const pending=()=>page.locator('[data-reveal-state="pending"]').evaluateAll(els=>els.map(el=>({tag:el.tagName,class:el.className,top:el.getBoundingClientRect().top,kind:el.dataset.reveal,images:[...el.querySelectorAll('img')].map(img=>({complete:img.complete,loading:img.loading,width:img.naturalWidth,src:img.currentSrc}))})));
  console.log('After scroll',JSON.stringify(await pending(),null,2));
  await page.waitForTimeout(2500);
  console.log('After images settle',JSON.stringify(await pending(),null,2));
}finally{await browser.close();}
