import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import config from '../portfolio.config.mjs';
import { assetGroup, includeAsset } from '../asset-rules.mjs';
const require = createRequire(import.meta.url);
let sharp;
try { sharp = require('sharp'); }
catch { sharp = createRequire(path.join(path.dirname(process.execPath), 'portfolio-loader.cjs'))('sharp'); }
const root = process.cwd();
const out = path.join(root, 'public', 'portfolio');
await fs.mkdir(out, { recursive: true });
await fs.mkdir('src/generated', { recursive: true });
await fs.mkdir('output/portfolio', { recursive: true });
const collator = new Intl.Collator('zh-CN', { numeric: true });
const categories = { APP小程序: 'APP / 小程序', 活动设计: '活动设计', 平面设计: '平面设计' };
const walk = async dir => (await Promise.all((await fs.readdir(dir, { withFileTypes: true })).map(async e => e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)))).flat();
const exists = async file => { try { await fs.access(file); return true; } catch { return false; } };
const escape = str => str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[m]));
const manifests = [], errors = [], covers = [];
for (const [index, item] of config.entries()) {
  const dir = path.join(root, '作品', item.folder);
  const dest = path.join(out, item.id);
  await fs.mkdir(dest, { recursive: true });
  const files = (await walk(dir)).sort(collator.compare);
  const rasters = files.filter(f => /\.(png|jpe?g|webp)$/i.test(f) && includeAsset(item, path.relative(dir,f).replaceAll('\\','/')));
  const gallery = [];
  let cursor = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (cursor < rasters.length) {
      const file = rasters[cursor++];
      try {
        const relative = path.relative(dir, file).replaceAll('\\', '/');
        const key = createHash('sha1').update(relative).digest('hex').slice(0, 12);
        const target = path.join(dest, `${key}.webp`);
        const meta = await sharp(file, { limitInputPixels: false }).metadata();
        if (!(await exists(target)) || (await fs.stat(file)).mtimeMs > (await fs.stat(target)).mtimeMs) {
          await sharp(file, { limitInputPixels: false }).rotate().resize({ width: 1440, height: 10000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84, effort: 3 }).toFile(target);
        }
        gallery.push({ src: `/portfolio/${item.id}/${key}.webp`, name: path.basename(file, path.extname(file)), file: relative, width: meta.width, height: meta.height, group: assetGroup(item,relative) });
      } catch (e) { errors.push({ file: path.relative(root, file), error: e.message }); }
    }
  }));
  const score = g => (g.file === item.cover ? -100 : /^-?首页\.(png|jpg)$/.test(g.file) ? -80 : /^首页/.test(g.name) ? -60 : /主背景|整体|启动/.test(g.name) ? -40 : /首页/.test(g.name) ? -30 : 0);
  gallery.sort((a,b) => score(a) - score(b) || collator.compare(a.file,b.file));
  const pageAssets=gallery.filter(g=>g.group==='小程序页面'||g.group==='设计物料');
  const picks = [...new Set([pageAssets[0], ...(item.picks || []).map(n => pageAssets.find(g => g.file === n)).filter(Boolean), ...pageAssets.filter(g => g.height / g.width > 1.4 && g.height / g.width < 4), ...pageAssets])].filter(Boolean).slice(0, 4);
  const mobile = item.folder.startsWith('APP');
  const coverPath = path.join(dest, 'cover.webp');
  if (item.id === 'zhonghuan-cloud') {
    const crop = await sharp(path.join(root,'public',gallery[0].src)).resize({width:850}).extract({left:0,top:0,width:850,height:740}).png().toBuffer();
    await sharp({create:{width:1200,height:800,channels:3,background:item.color}}).composite([{input:crop,left:175,top:60}]).webp({quality:88}).toFile(coverPath);
  } else if (item.id === 'zhongkui-village') {
    const m=await sharp(path.join(root,'public',gallery[0].src)).metadata();
    await sharp(path.join(root,'public',gallery[0].src)).extract({left:0,top:0,width:m.width,height:Math.min(m.height,Math.round(m.width*1.53))}).resize(1200,800,{fit:'cover',position:'center'}).webp({quality:88}).toFile(coverPath);
  } else if (mobile && gallery[0].height/gallery[0].width>1.5) {
    const layers = [];
    const screens = picks.slice(0, 3);
    const centers = screens.length === 1 ? [600] : screens.length === 2 ? [390,810] : [240,600,960];
    for (const [i,g] of screens.entries()) {
      const w = screens.length === 1 ? 370 : 322;
      const img = await sharp(path.join(root,'public',g.src)).resize({ width: w }).toBuffer();
      const m = await sharp(img).metadata();
      const clip = await sharp(img).extract({ left:0,top:0,width:w,height:Math.min(m.height,740) }).png().toBuffer();
      layers.push({ input: clip, left: Math.round(centers[i]-w/2), top: i===1 ? 42 : 96 });
    }
    await sharp({create:{width:1200,height:800,channels:3,background:item.color}}).composite(layers).webp({quality:86}).toFile(coverPath);
  } else {
    const g=gallery[0];
    const image=await sharp(path.join(root,'public',g.src)).resize({width:1080,height:690,fit:'inside'}).png().toBuffer();
    const m=await sharp(image).metadata();
    await sharp({create:{width:1200,height:800,channels:3,background:item.color}}).composite([{input:image,left:Math.round((1200-m.width)/2),top:Math.round((800-m.height)/2)}]).webp({quality:86}).toFile(coverPath);
  }
  const documents=[];
  for (const f of files.filter(f=>/\.pdf$/i.test(f))) {
    const name=path.basename(f), target=path.join(dest,name);
    if(!(await exists(target))) await fs.copyFile(f,target);
    documents.push({name,src:`/portfolio/${item.id}/${encodeURIComponent(name)}`,bytes:(await fs.stat(f)).size});
  }
  const galleryGroups=[...new Set(gallery.map(g=>g.group))].sort((a,b)=>['小程序页面','设计物料','功能图标','标志素材','视觉素材'].indexOf(a)-['小程序页面','设计物料','功能图标','标志素材','视觉素材'].indexOf(b));
  const entry={...item,number:String(index+1).padStart(2,'0'),category:categories[item.folder.split('/')[0]],cover:`/portfolio/${item.id}/cover.webp`,gallery,galleryGroups,picks:picks.map(g=>g.src),documents};
  manifests.push(entry);
  const label=Buffer.from(`<svg width="400" height="42"><rect width="400" height="42" fill="#101b2b"/><text x="16" y="28" fill="white" font-size="16" font-family="Microsoft YaHei">${escape(item.title)}</text></svg>`);
  covers.push({input:await sharp(coverPath).resize(400,266).extend({bottom:42,background:'#101b2b'}).composite([{input:label,left:0,top:266}]).png().toBuffer(),left:(index%4)*400,top:Math.floor(index/4)*308});
  console.log(`${entry.number} ${entry.title}: ${gallery.length} images, ${documents.length} PDF`);
}
for(const [name,file] of [['hero','第一屏.png'],['about','第二屏.png'],['process','第三屏.png'],['structure','第四屏.png'],['contact','第五屏.png']]) {
  await sharp(path.join(root,'IP',file)).webp({quality:90}).toFile(path.join(out,`${name}.webp`));
}
const heroMeta = await sharp(path.join(root,'IP','第一屏.png')).metadata();
await sharp(path.join(root,'IP','第一屏.png')).extract({left:0,top:0,width:heroMeta.width,height:Math.floor(heroMeta.height*.52)}).webp({quality:86}).toFile(path.join(out,'hero-sky.webp'));
await fs.writeFile('src/generated/portfolio.json',JSON.stringify(manifests));
await fs.writeFile('output/portfolio/import-report.json',JSON.stringify({projects:manifests.length,sourceFolders:new Set(manifests.map(p=>p.folder)).size,images:new Set(manifests.flatMap(p=>p.gallery.map(g=>p.folder+'/'+g.file))).size,errors},null,2));
await sharp({create:{width:1600,height:Math.ceil(config.length/4)*308,channels:3,background:'#06101b'}}).composite(covers).png().toFile('output/portfolio/contact-sheet.png');
console.log('Portfolio assets prepared.',JSON.stringify({errors:errors.length}));
