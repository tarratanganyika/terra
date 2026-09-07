import { chromium } from 'playwright';
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({viewport:{width:768,height:900}});
  for (const slug of ['southern-tanzania','western-tanzania','coast-and-islands']) {
    await page.goto(`http://127.0.0.1:4321/destinations/${slug}/`);
    console.log(slug, await page.evaluate(() => [...document.querySelectorAll('figure')].filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>({right:el.getBoundingClientRect().right,margin:getComputedStyle(el).marginRight,parentWidth:el.parentElement.getBoundingClientRect().width,gutter:getComputedStyle(el.parentElement).getPropertyValue('--gutter')}))));
    await page.addStyleTag({content:'.forest figure,.mahale figure,.coast-opening figure{margin-right:calc(-1 * var(--gutter))!important}'});
    console.log('with gutter-based margin', await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})));
  }
} finally {await browser.close();}
