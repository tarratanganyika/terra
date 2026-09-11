import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.TERRA_URL || 'http://127.0.0.1:4321';
const dir = '.planning/2026-09-11-home-nav-polish/browser/after';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
const report={viewports:[],checks:[],errors:[]};
try {
  for (const [width,height] of [[320,700],[360,640],[390,844],[600,800],[700,900],[768,1024],[844,390],[900,600],[1024,768],[1240,900],[1241,900],[1440,900],[1800,1000],[2560,1440]]) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<1241,isMobile:width<700});
    page.on('pageerror',e=>report.errors.push(e.message));
    await page.goto(base,{waitUntil:'networkidle'});
    await page.waitForTimeout(750);
    const metrics=await page.evaluate(()=>{
      const bounds=selector=>{const r=document.querySelector(selector).getBoundingClientRect(); return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
      return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,brand:bounds('.brand img'),actions:bounds('.actions'),nav:bounds('.primary'),header:bounds('.site-header'),toggle:bounds('.drawer-toggle')};
    });
    assert.equal(metrics.overflow,0,`document overflow at ${width}`);
    assert(Math.abs(metrics.brand.width/metrics.brand.height-629/170)<.015,`logo aspect ratio at ${width}`);
    assert(metrics.brand.right<metrics.actions.left,`brand clear of enquiry at ${width}`);
    if(width>=1241) {
      const links=await page.locator('.primary a').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right};}));
      assert(links[0].left>metrics.brand.right && links.at(-1).right<metrics.actions.left,`navigation fits at ${width}`);
    } else {
      assert(metrics.toggle.width>=44 && metrics.toggle.height>=44);
      await page.getByRole('button',{name:'Open menu',exact:true}).click();
      await page.waitForTimeout(300);
      assert.equal(await page.locator('.drawer-toggle').getAttribute('aria-expanded'),'true');
      assert.equal(await page.evaluate(()=>getComputedStyle(document.body).overflow),'hidden');
      for(let i=0;i<14;i++) {
        await page.keyboard.press('Tab');
        const focus=await page.evaluate(()=>({tag:document.activeElement.tagName,inside:document.querySelector('#site-drawer').contains(document.activeElement)}));
        // Native dialogs may cycle through browser chrome (reported as BODY), but never background controls.
        assert(focus.inside || focus.tag==='BODY',`native modal blocks background focus: ${JSON.stringify(focus)}`);
      }
      await page.locator('.drawer-body').evaluate(el=>el.scrollTop=0);
      if([320,390,768,844].includes(width)) await page.screenshot({path:`${dir}/menu-${width}.png`});
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#site-drawer').isVisible(),false);
      assert(await page.locator('.drawer-toggle').evaluate(el=>el===document.activeElement));
      assert.notEqual(await page.evaluate(()=>getComputedStyle(document.body).overflow),'hidden');
    }
    if([320,390,768,844,1241,1440,2560].includes(width)) await page.screenshot({path:`${dir}/hero-${width}.png`});
    const fullHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
    for(let y=0;y<fullHeight;y+=Math.min(650,height*.7)) {
      await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('[data-reveal-state="pending"]').count(),0,`all reveals complete at ${width}`);
    assert.equal(await page.locator('[data-reveal="photo"]').evaluateAll(els=>els.filter(el=>getComputedStyle(el).clipPath!=='inset(0px)' && getComputedStyle(el).clipPath!=='none').length),0,'photographs fully unmasked');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    assert.deepEqual(await page.evaluate(()=>[...document.images].filter(img=>img.complete&&!img.naturalWidth).map(img=>img.src)),[]);
    if([390,1440].includes(width)) {
      await page.screenshot({path:`${dir}/full-${width}.png`,fullPage:true});
      for(const selector of ['.mosaic','#regions','.experiences']) {
        await page.locator(selector).evaluate(el=>scrollTo({top:el.getBoundingClientRect().top+scrollY-90,behavior:'instant'}));
        await page.screenshot({path:`${dir}/${selector.replace(/[.#]/g,'')}-${width}.png`});
      }
    }
    report.viewports.push(metrics);
    console.log(`PASS ${width} × ${height}`);
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(base,{waitUntil:'networkidle'});
  // Play menu transitions at 10% speed and check both directions, then interrupt.
  const slow=await page.addStyleTag({content:'.drawer:not([data-instant]),.drawer:not([data-instant])::backdrop{transition-duration:2600ms!important}'});
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await page.waitForTimeout(250);
  const opening=await page.locator('#site-drawer').evaluate(el=>el.getBoundingClientRect().left);
  assert(opening<0 && opening>-366,'drawer has a real intermediate entrance');
  await page.screenshot({path:`${dir}/menu-slowed.png`});
  await page.evaluate(()=>document.querySelector('#site-drawer').getAnimations().forEach(a=>a.finish()));
  // Clicking empty drawer space must not dismiss it.
  await page.locator('.drawer-head').click({position:{x:200,y:65}});
  assert(await page.locator('#site-drawer').evaluate(el=>el.open));
  await page.getByRole('button',{name:'Close menu',exact:true}).click();
  await page.waitForTimeout(100);
  assert(await page.locator('#site-drawer').evaluate(el=>el.open),'modality remains throughout exit');
  assert(await page.locator('#site-drawer').evaluate(el=>el.getBoundingClientRect().left<0));
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#site-drawer').isVisible(),false,'Escape interrupts exit');
  await slow.evaluate(el=>el.remove());
  report.checks.push('10% speed enter/exit, empty-space click, Escape interrupts exit');

  await page.locator('.drawer-toggle').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#site-drawer').evaluate(el=>el.getBoundingClientRect().left),0,'keyboard entrance is immediate');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await page.waitForTimeout(300);
  await page.mouse.click(380,300);
  await page.waitForTimeout(300);
  assert.equal(await page.locator('#site-drawer').isVisible(),false,'backdrop dismissal');
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await page.setViewportSize({width:1440,height:900});
  assert.equal(await page.locator('#site-drawer').isVisible(),false,'desktop resize releases the drawer');
  assert.notEqual(await page.evaluate(()=>getComputedStyle(document.body).overflow),'hidden');
  report.checks.push('keyboard entrance, focus return, backdrop close, breakpoint resize');

  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  assert.equal(await page.locator('#site-drawer').evaluate(el=>el.getBoundingClientRect().left),0);
  await page.getByRole('button',{name:'Close menu',exact:true}).click();
  assert.equal(await page.locator('#site-drawer').isVisible(),false);
  assert.equal(await page.locator('[data-reveal-state="pending"]').count(),0);
  report.checks.push('reduced motion: immediate drawer and fully visible page');

  await page.goto(`${base}/itineraries/mahale-4-day/`,{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  assert.equal(await page.locator('.drawer-links a[aria-current]').innerText(),'Itineraries\n↗');
  await page.keyboard.press('Escape');
  await page.close();
  report.checks.push('active section remains identified on journey detail pages');
  assert.deepEqual(report.errors,[]);
} catch(error) {report.errors.push(error.stack);throw error;}
finally {await browser.close();await writeFile(`${dir}/report.json`,JSON.stringify(report,null,2));}
