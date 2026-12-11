import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve('.browser');
const { chromium } = createRequire(path.join(path.dirname(process.execPath), 'showcase-qa.cjs'))('playwright');
const out = 'output/portfolio/showcase';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/hero-1440.png` });
  await page.goto('http://127.0.0.1:5173/#work', { waitUntil: 'networkidle' });
  await page.mouse.move(8, 8);
  await page.waitForTimeout(1200);
  console.log(await page.locator('.home-project-grid').evaluate(grid => ({ count: grid.children.length, columns: getComputedStyle(grid).gridTemplateColumns, height: grid.getBoundingClientRect().height, bottom: grid.getBoundingClientRect().bottom, first: grid.querySelector('.project-card').getBoundingClientRect().width })));
  await page.screenshot({ path: `${out}/work-1440.png` });
  await page.waitForFunction(() => document.getElementById('work').dataset.workPage === '2', null, { timeout: 15000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${out}/work-idle-next.png` });
  console.log('Idle rotation advanced to page', await page.locator('#work').getAttribute('data-work-page'));
  for (const width of [1920, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1080 : width === 768 ? 1024 : width === 320 ? 720 : 844 });
    await page.goto('http://127.0.0.1:5173/#work', { waitUntil: 'networkidle' });
    await page.mouse.move(8, 8);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${out}/work-${width}.png` });
    console.log(width, await page.locator('.project-card').count(), await page.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  }
  await page.goto('http://127.0.0.1:5173/#contact', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${out}/contact-320.png` });
  console.log(JSON.stringify({ errors }));
} finally { await browser.close(); }
