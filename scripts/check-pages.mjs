import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve('.browser');
const { chromium } = createRequire(path.join(path.dirname(process.execPath), 'pages-qa.cjs'))('playwright');
const dist = path.resolve('dist');
const prefix = '/qjh-design-portfolio/';
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.txt':'text/plain; charset=utf-8', '.pdf':'application/pdf', '.webm':'video/webm' };
let server;
let base = process.env.PAGES_URL;
if (!base) {
  server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (!pathname.startsWith(prefix)) { response.writeHead(404); response.end(); return; }
      let relative = pathname.slice(prefix.length);
      if (!relative || relative.endsWith('/')) relative += 'index.html';
      const target = path.resolve(dist, relative);
      if (!target.startsWith(dist + path.sep)) throw Error('Invalid path');
      const stat = await fs.stat(target);
      if (!stat.isFile()) throw Error('Not a file');
      response.writeHead(200, { 'Content-Type':types[path.extname(target)] || 'application/octet-stream', 'Content-Length':stat.size });
      if (request.method === 'HEAD') response.end(); else createReadStream(target).pipe(response);
    } catch { response.writeHead(404); response.end(); }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}${prefix}`;
}
if (!base.endsWith('/')) base += '/';
const out = 'output/portfolio/pages';
await fs.mkdir(out, { recursive:true });
const errors = [], results = [];
const ensure = (condition, message) => { if (!condition) throw Error(message); results.push(message); };
const browser = await chromium.launch({ headless:true });
try {
  const page = await browser.newPage({ viewport:{width:1440,height:900}, reducedMotion:'reduce' });
  page.on('pageerror', error=>errors.push(error.message));
  page.on('response', response=>{ if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`); });
  const home = await page.goto(base, {waitUntil:'networkidle'});
  ensure(home.status()===200, 'Homepage responds with HTTP 200');
  ensure(await page.getByRole('heading',{level:1,name:'你好，我是瞿积豪',exact:true}).count()===1,'Published build displays the requested name');
  ensure(await page.locator('.hero-art img').evaluate(img=>img.complete&&img.naturalWidth>0),'Hero artwork loads below the project path');
  const resourcePrefix = new URL(base).pathname;
  ensure(await page.locator('script[src]').evaluateAll((nodes,prefix)=>nodes.every(n=>new URL(n.src).pathname.startsWith(prefix)),resourcePrefix),'JavaScript uses the repository path');
  await page.screenshot({path:`${out}/${process.env.PAGES_URL?'live':'local'}-home.png`});
  await page.getByRole('link',{name:'探索我的作品'}).click();
  await page.locator('.project-card').first().waitFor();
  await page.locator('.project-image img').evaluateAll(images=>images.forEach(img=>img.loading='eager'));
  await page.waitForFunction(()=>[...document.querySelectorAll('.project-image img')].every(img=>img.complete&&img.naturalWidth>0));
  ensure(await page.locator('.project-card').count()===8,'Eight project covers load under the repository path');
  const portfolioDownload=page.getByRole('link',{name:'下载作品集（PDF）',exact:true});
  ensure(await portfolioDownload.isVisible(),'Portfolio download button is visible in the work section');
  const portfolioUrl=new URL(await portfolioDownload.getAttribute('href'),page.url());
  ensure(portfolioUrl.pathname.startsWith(resourcePrefix),'Portfolio download uses the repository path');
  const portfolioResponse=await page.request.head(portfolioUrl.href);
  ensure(portfolioResponse.status()===200&&portfolioResponse.headers()['content-type']?.includes('application/pdf'),'Portfolio PDF returns HTTP 200 and PDF content type');
  await portfolioDownload.focus();
  const downloadEvent=page.waitForEvent('download');
  await portfolioDownload.press('Enter');
  const download=await downloadEvent;
  ensure(download.suggestedFilename()==='瞿积豪-作品集.pdf','Keyboard activation downloads the PDF with its original Chinese filename');
  const downloadedFile=`${out}/${process.env.PAGES_URL?'live':'local'}-download.pdf`;
  await download.saveAs(downloadedFile);
  const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
  ensure(hash(await fs.readFile(downloadedFile))===hash(await fs.readFile('public/downloads/qjh-portfolio.pdf')),'Downloaded portfolio matches the supplied PDF byte for byte');
  await page.locator('#work').screenshot({path:`${out}/${process.env.PAGES_URL?'live':'local'}-work-download.png`});
  const firstTitle = await page.locator('.project-card h3').first().innerText();
  await page.locator('.project-card').first().click();
  ensure(await page.locator('.case-page h1').innerText()===firstTitle,'Project detail navigation works');
  await page.reload({waitUntil:'networkidle'});
  ensure(await page.locator('.case-page h1').innerText()===firstTitle,'A project deep link survives refresh');
  ensure(await page.locator('.case-cover img').evaluate(img=>img.complete&&img.naturalWidth>0),'Project detail artwork loads');
  await page.goto(base+'#project/zhongkui-village',{waitUntil:'networkidle'});
  await page.locator('.gallery-groups button').filter({hasText:'功能图标'}).click();
  await page.locator('.asset-frame img').evaluateAll(images=>images.forEach(img=>img.loading='eager'));
  await page.waitForFunction(()=>[...document.querySelectorAll('.asset-frame img')].every(img=>img.complete&&img.naturalWidth>0));
  ensure(await page.locator('.asset-grid-icons img').count()===12,'All twelve village icons load');
  await page.goto(base+'#project/wenzhou-opc',{waitUntil:'networkidle'});
  const documents = await page.locator('.project-documents a').evaluateAll(nodes=>nodes.map(node=>node.href));
  ensure(documents.length===2,'Both original PDFs remain available');
  for (const url of documents) {
    ensure(new URL(url).pathname.startsWith(resourcePrefix),'PDF URL uses the repository path');
    const response=await page.request.head(url);
    ensure(response.status()===200&&response.headers()['content-type']?.includes('application/pdf'),'Original PDF returns HTTP 200 and PDF content type');
  }
  await page.goto(base+'#contact',{waitUntil:'networkidle'});
  const resume=await page.locator('a[download]').first().getAttribute('href');
  const resumeUrl=new URL(resume,page.url());
  const response=await page.request.get(resumeUrl.href);
  ensure(response.status()===200&&(await response.text()).includes('瞿积豪'),'Resume link loads the correct text');
  await page.goto(base+'#works',{waitUntil:'networkidle'});
  ensure(await page.locator('.project-card').count()===22,'The complete archive includes twenty-two cases');
  await page.setViewportSize({width:390,height:844});
  await page.goto(base,{waitUntil:'networkidle'});
  ensure(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile homepage has no horizontal overflow');
  await page.screenshot({path:`${out}/${process.env.PAGES_URL?'live':'local'}-mobile.png`});
  for(const width of [390,768]) {
    await page.setViewportSize({width,height:900});
    await page.goto(base+'#work',{waitUntil:'networkidle'});
    const button=page.getByRole('link',{name:'下载作品集（PDF）',exact:true});
    const bounds=await button.boundingBox();
    ensure(bounds&&bounds.height>=44&&bounds.x>=0&&bounds.x+bounds.width<=width&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Portfolio download fits the ${width}px viewport with a usable target`);
    await page.screenshot({path:`${out}/${process.env.PAGES_URL?'live':'local'}-work-download-${width}.png`});
  }
  ensure(errors.length===0,'No runtime errors or failed resources');
  const report={url:base,passed:results.length,results,errors};
  await fs.writeFile(`${out}/${process.env.PAGES_URL?'live':'local'}-checks.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify({url:base,passed:results.length,errors}));
} catch(error) {
  await fs.writeFile(`${out}/${process.env.PAGES_URL?'live':'local'}-checks.json`,JSON.stringify({url:base,results,errors,failure:error.message},null,2));
  throw error;
} finally { await browser.close(); if(server)server.close(); }
