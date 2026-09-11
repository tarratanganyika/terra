import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ headless: true });
const base = process.env.TERRA_URL || 'http://127.0.0.1:4321';
const dir = '.planning/2026-09-11-home-nav-polish/browser/before';
await mkdir(dir, { recursive: true });
const report = [];
try {
  for (const [width, height] of [[320,700],[390,844],[844,390],[768,1024],[1241,900],[1440,900],[1920,1080]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(base, {waitUntil:'networkidle'});
    await page.screenshot({path:`${dir}/hero-${width}.png`});
    const metrics = await page.evaluate(() => {
      const bounds = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return {x:r.x, y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}; };
      return {width:innerWidth, overflow:document.documentElement.scrollWidth-innerWidth, brand:bounds('.brand'), nav:bounds('.primary'), actions:bounds('.actions')};
    });
    if (width < 1241) {
      await page.getByRole('button',{name:'Open menu',exact:true}).click();
      await page.screenshot({path:`${dir}/menu-${width}.png`});
      metrics.menu = await page.evaluate(() => ({
        linksHeight:document.querySelector('.drawer-links').clientHeight,
        ctaBottom:document.querySelector('.drawer-cta').getBoundingClientRect().bottom,
        menuScroll:document.querySelector('#site-drawer').scrollHeight,
        toggleSize:document.querySelector('.drawer-toggle').offsetWidth
      }));
      await page.keyboard.press('Escape');
    }
    if ([390,1440].includes(width)) {
      for (let y=0;y<await page.evaluate(()=>document.documentElement.scrollHeight);y+=650) {
        await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
        await page.waitForTimeout(80);
      }
      await page.waitForTimeout(1000);
      await page.screenshot({path:`${dir}/full-${width}.png`,fullPage:true});
    }
    report.push(metrics);
    await page.close();
  }
} finally { await browser.close(); }
await writeFile(`${dir}/report.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
