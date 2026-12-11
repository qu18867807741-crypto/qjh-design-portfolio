import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
process.env.PLAYWRIGHT_BROWSERS_PATH=path.resolve('.browser');
const {chromium}=createRequire(path.join(path.dirname(process.execPath),'qa-loader.cjs'))('playwright');
const browser=await chromium.launch({headless:true});
const results=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(2300);
 for(let i=0;i<31;i++){
  await page.keyboard.press('Tab');
  const m=await page.evaluate(()=>{const el=document.activeElement;if(!el||el===document.body)return null;const r=el.getBoundingClientRect(),s=getComputedStyle(el);let hidden=false;for(let p=el;p&&p!==document.body;p=p.parentElement){if(+getComputedStyle(p).opacity<.95)hidden=true;}return {tag:el.tagName,name:el.getAttribute('aria-label')||el.textContent.trim().replace(/\s+/g,' ').slice(0,45),top:r.top,bottom:r.bottom,width:r.width,hidden,outline:s.outlineStyle,outlineWidth:s.outlineWidth};});
  if(!m)continue;
  if(m.hidden||m.bottom<0||m.top>=900||m.width===0)throw Error(`Invisible keyboard target: ${JSON.stringify(m)}`);
  results.push(m);
 }
 await page.goto('http://127.0.0.1:5173/#project/zhongkui-village',{waitUntil:'networkidle'});await page.keyboard.press('Tab');await page.locator('.skip-link').focus();await page.keyboard.press('Enter');
 if(!page.url().includes('#project/zhongkui-village')||await page.evaluate(()=>document.activeElement.id)!=='main')throw Error('Skip link must keep the current project route and focus main');
 await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(2300);await page.screenshot({path:'output/portfolio/verification/hero-390.png'});
 await fs.writeFile('output/portfolio/verification/keyboard.json',JSON.stringify({passed:results.length+1,results},null,2));console.log(JSON.stringify({passed:results.length+1}));
}finally{await browser.close();}
