import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { sportsYellowPages } from '../asset-rules.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH=path.resolve('.browser');
const localRequire=createRequire(import.meta.url);
let chromium;
try {({chromium}=localRequire('playwright'));}
catch {({chromium}=createRequire(path.join(path.dirname(process.execPath),'qa-loader.cjs'))('playwright'));}
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:5173/';
const projects=JSON.parse(await fs.readFile('src/generated/portfolio.json'));
const results=[],errors=[];
const ensure=(pass,message)=>{if(!pass)throw Error(message);results.push(message);};
const out='output/portfolio/verification';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base.replace(/\/$/,'')))errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(base,{waitUntil:'networkidle'});await page.waitForTimeout(2400);
 ensure((await page.title()).includes('瞿积豪'),'Correct name in page title');
 ensure((await page.locator('.wordmark').innerText()).includes('QJH'),'Correct QJH identity');
 ensure(!(await page.locator('body').innerText()).includes('翟积豪'),'No previous name in rendered home');
 await page.screenshot({path:`${out}/hero-1440.png`});
 for(const [width,height] of [[1920,1080],[1440,900],[1024,768],[768,1024],[390,844],[320,720]]){
  await page.setViewportSize({width,height});await page.goto(base,{waitUntil:'networkidle'});await page.waitForTimeout(2100);
  const m=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,wrap:document.querySelector('.nav-inner').getBoundingClientRect().width,hero:document.querySelector('.hero').getBoundingClientRect().height,cta:document.querySelector('.hero-actions').getBoundingClientRect().bottom,heading:document.querySelector('h1').getBoundingClientRect().right}));
  ensure(!m.overflow,`${width}px home has no horizontal overflow`);ensure(m.wrap<=1700.1,`${width}px content is at most 1700px`);ensure(m.hero===height,`${width}px hero fills the first viewport`);ensure(m.cta<height,`${width}px hero actions stay above the fold`);
  await page.screenshot({path:`${out}/hero-${width}.png`});
  for(const id of ['about','work','contact']){await page.evaluate(id=>window.scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'}),id);await page.waitForTimeout(850);ensure(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${width}px ${id} has no horizontal overflow`);if([1440,390].includes(width))await page.screenshot({path:`${out}/${id}-${width}.png`});}
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(`${base}#work`,{waitUntil:'networkidle'});await page.waitForTimeout(900);
 ensure(await page.locator('.project-card').count()===8,'Home shows eight compact real projects');
 for(const [label,count] of [['活动设计',4],['平面设计',4],['APP 设计',8]]){await page.locator('.category-tabs button').filter({hasText:label}).click();ensure(await page.locator('.project-card').count()===count,`${label} selected work filter works`);}
 await page.locator('.project-card').first().hover();await page.waitForTimeout(800);const scale=await page.locator('.project-image img').first().evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).a);ensure(scale>1,'Project imagery responds to hover');
 await page.goto(`${base}#about`,{waitUntil:'networkidle'});await page.waitForTimeout(800);const y=await page.evaluate(()=>scrollY);await page.getByRole('button',{name:'暂停页面动效'}).click();await page.waitForTimeout(350);ensure(Math.abs(y-await page.evaluate(()=>scrollY))<3,'Pausing motion preserves reading position');ensure(await page.locator('html').getAttribute('data-motion')==='off','Page motion can be paused');await page.reload();await page.waitForTimeout(350);ensure(await page.locator('html').getAttribute('data-motion')==='off','Motion preference survives reload');await page.getByRole('button',{name:'开启页面动效'}).click();
 await page.goto(`${base}#works`,{waitUntil:'networkidle'});await page.waitForTimeout(700);ensure(await page.locator('.project-card').count()===projects.length,'Archive contains every case');
 await page.getByRole('searchbox',{name:'搜索项目'}).fill('运动健身');ensure(await page.locator('.project-card').count()===2,'Sports variants have two independent case entries');
 await page.getByRole('searchbox',{name:'搜索项目'}).fill('不存在的项目xyz');ensure(await page.locator('.empty-state').isVisible(),'Archive search has a useful empty state');await page.getByRole('button',{name:'清除搜索'}).click();
 for(const [label,count] of [['APP 设计',12],['活动设计',5],['平面设计',5]]){await page.locator('.category-tabs button').filter({hasText:label}).click();ensure(await page.locator('.project-card').count()===count,`${label} archive count is ${count}`);}
 await page.locator('.category-tabs button').filter({hasText:'全部作品'}).click();await page.screenshot({path:`${out}/archive-1440.png`,fullPage:true});
 await page.goto(`${base}#project/zhonghuan-cloud`,{waitUntil:'networkidle'});await page.waitForTimeout(900);ensure(await page.locator('h1').innerText()==='中环检测云系统','Project route opens');ensure(await page.locator('.asset').count()===18,'Large gallery initially loads eighteen images');await page.getByRole('button',{name:/继续加载设计图/}).click();ensure(await page.locator('.asset').count()===36,'Large gallery loads next eighteen images');
 await page.getByRole('searchbox',{name:'按设计图名称搜索'}).fill('考勤打卡');ensure(await page.locator('.asset').count()>0,'Project images can be searched by source name');await page.getByRole('button',{name:'清除图片搜索'}).click();
 await page.locator('.asset').first().click();await page.locator('dialog[open]').waitFor();ensure(await page.locator('.lightbox-counter').innerText()==='1 / 471','Lightbox opens within current collection');await page.keyboard.press('ArrowRight');ensure(await page.locator('.lightbox-counter').innerText()==='2 / 471','Lightbox supports right arrow');await page.keyboard.press('ArrowLeft');ensure(await page.locator('.lightbox-counter').innerText()==='1 / 471','Lightbox supports left arrow');await page.getByRole('button',{name:'放大查看',exact:true}).click();ensure(await page.locator('.lightbox-stage.is-full').count()===1,'Image reader supports enlargement');await page.keyboard.press('Escape');ensure(await page.locator('dialog[open]').count()===0,'Escape dismisses the image reader');ensure(await page.evaluate(()=>document.body.style.overflow!=='hidden'),'Closing reader restores page scrolling');
 await page.reload();ensure(await page.locator('.case-page').count()===1,'Project deep link survives refresh');
 const purple=projects.find(p=>p.id==='sports-community'),yellow=projects.find(p=>p.id==='sports-community-yellow');
 ensure(purple.gallery.every(g=>!sportsYellowPages.has(g.file)),'Purple case contains no yellow scheme pages');ensure(yellow.gallery.every(g=>sportsYellowPages.has(g.file)),'Yellow case contains only yellow scheme pages');ensure(purple.gallery.length+yellow.gallery.length===120,'All 120 sports assets remain accounted for');
 for(const p of projects){await page.goto(`${base}#project/${p.id}`,{waitUntil:'domcontentloaded'});await page.locator('h1').waitFor();ensure(await page.locator('h1').innerText()===p.title,`Case route: ${p.id}`);ensure(await page.locator('.asset').count()===Math.min(18,p.gallery.filter(g=>g.group===p.galleryGroups[0]).length),`Case initial gallery: ${p.id}`);}
 await page.goto(`${base}#project/zhongkui-village`,{waitUntil:'networkidle'});await page.waitForTimeout(750);ensure(await page.locator('.gallery-groups button[aria-pressed="true"]').textContent()==='小程序页面56','Village case defaults to 56 full pages');await page.locator('.highlight-image img').evaluateAll(images=>images.forEach(i=>i.loading='eager'));await page.waitForFunction(()=>[...document.querySelectorAll('.highlight-image img')].every(i=>i.complete&&i.naturalWidth));ensure(await page.locator('.highlight-image img').evaluateAll(images=>images.every(i=>i.naturalHeight/i.naturalWidth>1.5)),'Village selected images are full page designs');
 await page.locator('.gallery-groups button').filter({hasText:'功能图标'}).click();ensure(await page.locator('.asset-grid-icons .asset').count()===12,'Village icons have their own twelve-item grid');await page.locator('.asset').first().click();ensure((await page.locator('.lightbox-counter').innerText()).endsWith('/ 12'),'Icon lightbox stays within icon collection');await page.keyboard.press('Escape');await page.screenshot({path:`${out}/village-icons.png`});await page.locator('.gallery-groups button').filter({hasText:'视觉素材'}).click();ensure(await page.locator('.asset').count()===16,'Village visual material stays separate');
 for(const id of ['sports-community','sports-community-yellow']){await page.goto(`${base}#project/${id}`,{waitUntil:'networkidle'});await page.waitForTimeout(800);await page.screenshot({path:`${out}/${id}.png`});}
 await page.setViewportSize({width:390,height:844});await page.goto(base,{waitUntil:'networkidle'});await page.getByRole('button',{name:'打开导航'}).click();ensure(await page.locator('.nav-links.is-open').isVisible(),'Mobile menu opens');await page.locator('.nav-links').getByRole('link',{name:'关于我'}).click();ensure(await page.getByRole('button',{name:'打开导航'}).count()===1,'Mobile navigation closes after selection');
 for(const hash of ['#works','#project/zhonghuan-cloud','#project/zhongkui-village','#project/sports-community-yellow']){await page.goto(base+hash,{waitUntil:'networkidle'});await page.waitForTimeout(800);ensure(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`390px ${hash} has no overflow`);await page.screenshot({path:`${out}/mobile-${hash.slice(1).replaceAll('/','-')}.png`});}
 await page.goto(`${base}#project/not-a-project`,{waitUntil:'networkidle'});ensure(await page.locator('.not-found').isVisible(),'Unknown project has a recovery page');
 const resume=await page.request.get(base+'resume.txt');ensure((await resume.text()).includes('瞿积豪'),'Downloaded resume uses correct name');
 const pdf=projects.flatMap(p=>p.documents)[0];ensure((await page.request.head(new URL(pdf.src,base).href)).status()===200,'Original PDF has a valid viewing link');
 await page.goto(base+'#contact',{waitUntil:'networkidle'});await page.waitForTimeout(900);await page.getByRole('button',{name:'复制微信号'}).click();await page.locator('.toast.is-visible').waitFor();ensure((await page.locator('[role="status"]').innerText()).includes('微信号已复制'),'Contact copying shows actual success');
 await context.close();
 const reduced=await browser.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});const rp=await reduced.newPage();await rp.goto(base,{waitUntil:'networkidle'});ensure(await rp.locator('html').getAttribute('data-motion')==='off','System reduced motion is respected');ensure(await rp.getByRole('button',{name:'跟随系统：已减少动态效果'}).isDisabled(),'Motion control explains system preference');ensure(await rp.locator('.hero-char').evaluateAll(els=>els.every(el=>Number(getComputedStyle(el).opacity)===1)),'Reduced motion never hides the headline');await rp.screenshot({path:`${out}/reduced-motion.png`});await reduced.close();
 ensure(errors.length===0,`No runtime or missing-resource errors (${errors.length})`);
 await fs.writeFile(`${out}/results.json`,JSON.stringify({passed:results.length,results,errors},null,2));console.log(JSON.stringify({passed:results.length,errors}));
}catch(error){await fs.writeFile(`${out}/results.json`,JSON.stringify({passed:results.length,results,errors,failure:error.message},null,2));throw error;}finally{await browser.close();}
