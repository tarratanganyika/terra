import { chromium } from '/home/clinton/dev/terra/node_modules/playwright/index.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
const phase = process.argv[2] || 'after';
const out = '/home/clinton/dev/terra/.planning/2026-09-09-nomad-font-size/browser/' + phase;
await mkdir(out,{recursive:true});
const browser = await chromium.launch({headless:true});
const rows=[]; const errors=[];
const routes=['/','/destinations/northern-tanzania/','/destinations/southern-tanzania/','/destinations/western-tanzania/','/destinations/coast-and-islands/','/itineraries/','/itineraries/wildebeest-migration-10-day/','/mt-trekking/','/cultural/','/terra-tanganyika/','/faqs/','/contacts/','/travel-with-purpose/save-the-mountains/'];
for(const width of (phase==='before'?[390,1440]:[360,390,768,1241,1440,1800])) {
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 page.on('pageerror',error=>errors.push(error.message));
 for(const route of routes){
  await page.goto('http://127.0.0.1:3000'+route,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  const state=await page.evaluate(()=>{
   const bounds=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
   const hero=document.querySelector('main .hero');const copy=document.querySelector('main .hero-copy');
   const header=[...document.querySelectorAll('.site-header .brand,.site-header nav.primary,.site-header .actions')].filter(el=>el.getBoundingClientRect().width>0).map(el=>({name:el.className,...bounds(el)}));
   const overlap=header.slice(1).some((el,i)=>el.left<header[i].right-1);
   const small=[...document.querySelectorAll('main p, main dd, main summary, main input, main textarea')].filter(el=>el.getBoundingClientRect().width>0&&parseFloat(getComputedStyle(el).fontSize)<15).map(el=>({name:el.className||el.tagName,text:el.textContent.slice(0,60),size:getComputedStyle(el).fontSize}));
   return {overflow:document.documentElement.scrollWidth>innerWidth+1,width:document.documentElement.scrollWidth,headerOverlap:overlap,header,heroClipped:hero&&copy?copy.getBoundingClientRect().bottom>hero.getBoundingClientRect().bottom+1:false,small,type:[...document.querySelectorAll('main h1, main h2, main .h-md, main .card-name, main .prose, main .lede')].slice(0,35).map(el=>({text:el.textContent.trim().slice(0,70),size:getComputedStyle(el).fontSize})),body:getComputedStyle(document.body).fontSize,h1:getComputedStyle(document.querySelector('h1')).fontSize};
  });
  rows.push({width,route,...state});
  if((width===390||width===1440)&&['/','/destinations/western-tanzania/','/itineraries/','/contacts/'].includes(route)){
   await page.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
   const slug=route==='/'?'home':route.split('/').filter(Boolean).at(-1);
   await page.screenshot({path:out+'/'+slug+'-'+width+'.png',fullPage:true});
   if(route==='/')await page.locator('.intro').screenshot({path:out+'/intro-'+width+'.png'});
  }
 }
 await page.close();
}
await browser.close();
await writeFile(out+'/type-report.json',JSON.stringify(rows,null,2));
console.log(JSON.stringify({cases:rows.length,errors,issues:rows.filter(x=>x.overflow||x.headerOverlap||x.heroClipped).map(({width,route,overflow,headerOverlap,heroClipped,header})=>({width,route,overflow,headerOverlap,heroClipped,...(headerOverlap?{header}:{})})),smallText:[...new Set(rows.flatMap(r=>r.small.map(x=>x.name+' '+x.size)))],body:rows.filter(x=>x.route==='/').map(x=>({width:x.width,body:x.body,h1:x.h1}))},null,2));

if(rows.some(x=>x.overflow||x.headerOverlap||x.heroClipped)||errors.length)process.exitCode=1;
