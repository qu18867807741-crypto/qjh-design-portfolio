import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
process.env.PLAYWRIGHT_BROWSERS_PATH=path.resolve('.browser');
const {chromium}=createRequire(path.join(path.dirname(process.execPath),'qa-loader.cjs'))('playwright');
const browser=await chromium.launch({headless:true});
try{const page=await browser.newPage({viewport:{width:1440,height:900}});await page.goto('http://127.0.0.1:5173/#project/zhongkui-village',{waitUntil:'networkidle'});console.log(await page.locator('.gallery-groups button').allTextContents());console.log(await page.locator('.gallery-groups button[aria-pressed="true"]').innerText());console.log(await page.locator('.gallery-toolbar').innerText());await page.locator('.gallery-groups button').filter({hasText:'功能图标'}).click();await page.waitForTimeout(600);console.log('icons',await page.locator('.asset').count());await page.screenshot({path:'output/portfolio/verification/village-icons.png',fullPage:true});}finally{await browser.close();}
