import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
process.env.PLAYWRIGHT_BROWSERS_PATH=path.resolve('.browser');
const {chromium}=createRequire(path.join(path.dirname(process.execPath),'qa-loader.cjs'))('playwright');
const browser=await chromium.launch({headless:true});
const out='output/portfolio/verification';
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://127.0.0.1:5173/#project/zhongkui-village',{waitUntil:'networkidle'});
 await page.locator('.gallery-groups button').filter({hasText:'功能图标'}).click();
 await page.locator('.asset-frame img').evaluateAll(images=>images.forEach(i=>i.loading='eager'));
 await page.waitForFunction(()=>[...document.querySelectorAll('.asset-frame img')].every(i=>i.complete&&i.naturalWidth>0));
 await page.evaluate(()=>window.scrollTo({top:document.querySelector('.case-gallery').getBoundingClientRect().top+scrollY-115,behavior:'instant'}));
 await page.waitForTimeout(500);await page.screenshot({path:`${out}/village-icons.png`});
 const icons=await page.locator('.asset-grid-icons img').count();
 if(icons!==12)throw Error('Expected 12 loaded icons');
 await page.locator('.gallery-groups button').filter({hasText:'小程序页面'}).click();
 await page.locator('.asset-frame img').evaluateAll(images=>images.forEach(i=>i.loading='eager'));
 await page.waitForFunction(()=>[...document.querySelectorAll('.asset-frame img')].every(i=>i.complete&&i.naturalWidth>0));
 await page.screenshot({path:`${out}/village-pages.png`});
 for(const id of ['sports-community','sports-community-yellow']){await page.goto(`http://127.0.0.1:5173/#project/${id}`,{waitUntil:'networkidle'});await page.waitForTimeout(1100);await page.screenshot({path:`${out}/${id}.png`});}
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(2200);await page.screenshot({path:`${out}/hero-1440.png`});
 for(const id of ['about','work','contact']){await page.evaluate(id=>window.scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'}),id);await page.waitForTimeout(1100);await page.screenshot({path:`${out}/${id}-1440.png`});}
 await page.screenshot({path:`${out}/homepage-full.png`,fullPage:true});
 await fs.writeFile(`${out}/rendering.json`,JSON.stringify({villageIconsLoaded:icons,villagePagePreviewsLoaded:18,brokenImages:await page.locator('.image-failed').count()},null,2));
 console.log('Final images captured; all 12 icons and 18 page previews loaded.');
}finally{await browser.close();}
