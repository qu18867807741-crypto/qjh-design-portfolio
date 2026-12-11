import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const projects=JSON.parse(await fs.readFile('src/generated/portfolio.json'));
await fs.mkdir('output/portfolio/classification',{recursive:true});
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const results=[];
for(const id of ['sports-community','zhongkui-village']){
 const p=projects.find(p=>p.id===id); const sheets=[];
 for(const [i,g] of p.gallery.entries()){
  const file=path.join('public',g.src);
  const pixels=await sharp(file).flatten({background:'#fff'}).resize(80,120,{fit:'fill'}).removeAlpha().raw().toBuffer();
  let yellow=0,purple=0;
  for(let n=0;n<pixels.length;n+=3){const [r,green,b]=[pixels[n],pixels[n+1],pixels[n+2]];if(r>150&&green>100&&b<155&&r>b*1.25&&green>b*1.15)yellow++;if(b>100&&b>green*1.2&&r>green*1.1&&b>r*.9)purple++;}
  const group=yellow>purple*1.4&&yellow>12?'yellow':purple>yellow*1.4&&purple>12?'purple':'shared';
  results.push({project:id,file:g.file,width:g.width,height:g.height,yellow,purple,group});
  const preview=await sharp(file).resize(145,218,{fit:'contain',background:'#edf0f2'}).png().toBuffer();
  const color=group==='yellow'?'#ffe58d':group==='purple'?'#c8b9fb':'#d0dbe4';
  const name=g.file.slice(0,21);
  const label=Buffer.from(`<svg width="160" height="52"><rect width="160" height="52" fill="${color}"/><text x="5" y="19" font-size="10" font-family="Microsoft YaHei">${i+1} ${escape(name)}</text><text x="5" y="39" font-size="10" font-family="Consolas">Y:${yellow} P:${purple} · ${g.width}/${g.height}</text></svg>`);
  const tile=await sharp({create:{width:160,height:270,channels:3,background:'#edf0f2'}}).composite([{input:preview,left:7,top:0},{input:label,left:0,top:218}]).png().toBuffer();
  const s=Math.floor(i/40);if(!sheets[s])sheets[s]=[];const j=i%40;
  sheets[s].push({input:tile,left:j%8*160,top:Math.floor(j/8)*270});
 }
 for(const [i,sheet] of sheets.entries())await sharp({create:{width:1280,height:Math.ceil(sheet.length/8)*270,channels:3,background:'#edf0f2'}}).composite(sheet).png().toFile(`output/portfolio/classification/${id}-${i+1}.png`);
}
await fs.writeFile('output/portfolio/classification/analysis.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results.filter(r=>r.project==='sports-community').reduce((a,r)=>(a[r.group]=(a[r.group]||0)+1,a),{})));
