import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(path.dirname(process.execPath),'qa-loader.cjs'));
process.env.PLAYWRIGHT_BROWSERS_PATH=path.resolve('.browser');
const {chromium}=require('playwright');
await fs.mkdir('output/portfolio/preview',{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(2300);
 await page.screenshot({path:'output/portfolio/preview/desktop-hero.png'});
 for(const id of ['about','work','contact']){
   await page.evaluate(id=>{const el=document.getElementById(id);window.scrollTo({top:el.offsetTop,behavior:'instant'});},id);
   await page.waitForTimeout(1200);await page.screenshot({path:`output/portfolio/preview/desktop-${id}.png`});
 }
 await page.screenshot({path:'output/portfolio/preview/desktop-full.png',fullPage:true});
 await page.goto('http://localhost:5173/#works',{waitUntil:'networkidle'});await page.waitForTimeout(800);await page.screenshot({path:'output/portfolio/preview/archive.png',fullPage:true});
 await page.goto('http://localhost:5173/#project/zhonghuan-cloud',{waitUntil:'networkidle'});await page.waitForTimeout(1000);await page.screenshot({path:'output/portfolio/preview/project.png'});
 await page.setViewportSize({width:390,height:844});await page.goto('http://localhost:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(2200);await page.screenshot({path:'output/portfolio/preview/mobile-hero.png'});
 await page.evaluate(()=>window.scrollTo({top:document.getElementById('about').offsetTop,behavior:'instant'}));await page.waitForTimeout(1000);await page.screenshot({path:'output/portfolio/preview/mobile-about.png'});
 console.log(JSON.stringify({errors,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)}));
} finally{await browser.close();}
