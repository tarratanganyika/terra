import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({headless:true});
const checks = [
 ['/', '.closer .eyebrow'], ['/', '.purpose .eyebrow'],
 ['/itineraries/', '.journey:nth-child(even) .eyebrow'],
 ['/mt-trekking/', '.route-section .eyebrow'], ['/mt-trekking/', '.route-number'],
 ['/mt-trekking/', '.route-heading p'], ['/mt-trekking/', 'summary small'],
 ['/contacts/', 'input[name="name"]', '::placeholder'],
];
try {
 const page = await browser.newPage();
 for (const [route, selector, pseudo] of checks) {
  await page.goto(`http://127.0.0.1:3000${route}`);
  const ratios=await page.locator(selector).evaluateAll((elements,pseudo)=>elements.map(el=>{
   const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
   const luminance=c=>rgb(c).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);
   let ancestor=el;
   while(getComputedStyle(ancestor).backgroundColor==='rgba(0, 0, 0, 0)')ancestor=ancestor.parentElement;
   const fg=luminance(getComputedStyle(el,pseudo||null).color), bg=luminance(getComputedStyle(ancestor).backgroundColor);
   return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
  }),pseudo);
  assert(ratios.length>0,selector);
  assert(ratios.every(r=>r>=4.5),`${selector}: ${ratios}`);
  console.log(`${route} ${selector}: ${Math.min(...ratios).toFixed(2)}:1`);
 }
}finally{await browser.close()}
