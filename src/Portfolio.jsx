import { useEffect, useMemo, useRef, useState } from 'react';
import { projects, categories } from './portfolio';
import { Arrow, Button, Image, SearchIcon, SectionLabel } from './ui';
import { gsap, useGSAP, useMotion, scrollToElement } from './motion';
import { assetUrl } from './asset-url';

export function CategoryTabs({ value, onChange, all = false }) {
  const tabs = all ? [{ label: '全部作品', short: '全部作品' }, ...categories] : categories;
  return <div className="category-tabs" role="group" aria-label="作品分类">{tabs.map(c => <button key={c.label} className={value===c.label ? 'is-selected' : ''} aria-pressed={value===c.label} onClick={()=>onChange(c.label)}>{c.short}<span>{String(c.label==='全部作品' ? projects.length : projects.filter(p=>p.category===c.label).length).padStart(2,'0')}</span></button>)}</div>;
}

export function ProjectCard({ project: p, back = '#works', eager = false }) {
  return <a className="project-card" href={`#project/${p.id}`} onClick={()=>{try{sessionStorage.setItem('portfolio-back',back);}catch{/* Navigation still works without storage. */}}} aria-label={`查看项目：${p.title}`}>
    <div className="project-image"><Image src={p.cover} alt={`${p.title}的实际设计作品`} width="1200" height="800" eager={eager}/><span className="project-image-index">{p.number} / {p.category}</span><span className="project-open" aria-hidden="true">查看项目 <Arrow/></span></div>
    <div className="project-info"><div><p>{p.en}</p><h3>{p.title}</h3><span className="project-kind">{p.category}</span></div><span className="card-arrow"><Arrow/></span></div>
  </a>;
}

export function Archive({ categoryKey }) {
  const [category, setCategory] = useState(categories.find(c=>c.key===categoryKey)?.label || '全部作品');
  const [query,setQuery] = useState('');
  const { enabled } = useMotion();
  const ref = useRef(null);
  useEffect(()=>{setCategory(categories.find(c=>c.key===categoryKey)?.label || '全部作品');},[categoryKey]);
  const filtered = useMemo(()=>projects.filter(p=>(category==='全部作品'||p.category===category) && `${p.title} ${p.en} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase())),[category,query]);
  useGSAP(()=>{
    if(!enabled)return;
    gsap.from('.project-card',{opacity:0,y:16,duration:.5,stagger:{each:.035,amount:.3},ease:'power3.out',clearProps:'all'});
  },{scope:ref,dependencies:[category,query,enabled],revertOnUpdate:true});
  return <main ref={ref} id="main" className="archive-page"><div className="wrap">
    <a className="text-link page-back" href="#work"><Arrow direction="left"/> 回到首页作品</a>
    <div className="archive-heading"><div><SectionLabel number="INDEX">WORK ARCHIVE</SectionLabel><h1>作品档案<span className="heading-dot">.</span></h1><p>从移动界面到现场视觉，按设计场景归档。</p></div><div className="archive-total"><span>{String(projects.length).padStart(2,'0')}</span><p>个项目 <i>/</i> 持续更新</p></div></div>
    <div className="archive-toolbar"><CategoryTabs all value={category} onChange={setCategory}/><label className="search-field"><SearchIcon/><span className="sr-only">搜索项目</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索项目名称"/>{query && <button onClick={()=>setQuery('')} aria-label="清除搜索">×</button>}</label></div>
    <div className="search-summary" aria-live="polite"><span>{query ? `“${query}”的搜索结果` : category}</span><span>{filtered.length} 个项目</span></div>
    {filtered.length ? <div className="project-grid archive-project-grid">{filtered.map(p=><ProjectCard key={p.id} project={p} back={`#works${category==='全部作品'?'':`/${categories.find(c=>c.label===category)?.key}`}`}/>)}</div> : <div className="empty-state"><SearchIcon/><h2>没有找到这个项目。</h2><p>试试其他关键词，或浏览全部作品。</p><Button onClick={()=>{setCategory('全部作品');setQuery('');}}>查看全部作品 <Arrow/></Button></div>}
    <div className="archive-end"><span className="small-status-dot"/><p>设计还在继续，新的项目会在这里相遇。</p><a className="text-link" href="#contact">聊聊下一个项目 <Arrow/></a></div>
  </div></main>;
}

function Lightbox({ items, initialIndex, onClose }) {
  const [index,setIndex] = useState(initialIndex);
  const [full,setFull] = useState(false);
  const ref = useRef(null);
  const scrollRef = useRef(null);
  const overflowRef = useRef('');
  const item = items[index];
  const close = () => {document.body.style.overflow=overflowRef.current;ref.current.close();};
  useEffect(()=>{
    const previous = document.body.style.overflow;
    overflowRef.current=previous;
    document.body.style.overflow='hidden';
    ref.current.showModal();
    const keyboard = e=>{
      if(e.key==='ArrowLeft'){e.preventDefault();setIndex(v=>(v-1+items.length)%items.length);}
      if(e.key==='ArrowRight'){e.preventDefault();setIndex(v=>(v+1)%items.length);}
    };
    window.addEventListener('keydown',keyboard);
    return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',keyboard);};
  },[items.length]);
  useEffect(()=>{setFull(false);scrollRef.current?.scrollTo(0,0);},[index]);
  const change = delta => setIndex(v=>(v+delta+items.length)%items.length);
  return <dialog ref={ref} className="lightbox" aria-label={`设计大图：${item.name}`} onClose={onClose} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className="lightbox-shell"><div className="lightbox-toolbar"><span className="lightbox-name">{item.name}</span><span className="lightbox-counter">{index+1} / {items.length}</span><button onClick={()=>setFull(!full)} aria-pressed={full}>{full?'适合窗口':'放大查看'}</button><button className="lightbox-close" aria-label="关闭大图" autoFocus onClick={close}>关闭 <span>×</span></button></div>
    <div className={`lightbox-stage ${full?'is-full':''}`} ref={scrollRef}><Image eager src={item.src} alt={item.name}/></div>
    <div className="lightbox-bottom"><button onClick={()=>change(-1)} disabled={items.length<2}><Arrow direction="left"/> 上一张</button><span>使用 ← → 切换，Esc 关闭</span><button onClick={()=>change(1)} disabled={items.length<2}>下一张 <Arrow direction="right"/></button></div></div>
  </dialog>;
}

function Highlights({ project, onOpen }) {
  const ref = useRef(null);
  const {enabled}=useMotion();
  const picks=project.picks.map(src=>project.gallery.find(g=>g.src===src)).filter(Boolean);
  const slide = direction => ref.current.scrollBy({left:direction*ref.current.clientWidth*.7,behavior:enabled?'smooth':'instant'});
  return <section className="highlights" aria-labelledby="highlight-title"><div className="case-section-heading"><div><p className="micro-label">A CLOSER LOOK</p><h2 id="highlight-title">先看几个设计画面。</h2></div><div className="sequence-controls"><button aria-label="向左浏览精选画面" onClick={()=>slide(-1)}><Arrow direction="left"/></button><button aria-label="向右浏览精选画面" onClick={()=>slide(1)}><Arrow direction="right"/></button></div></div><div className={`highlight-track ${project.category==='APP / 小程序'?'mobile-screens':'graphic-screens'}`} ref={ref}>{picks.map((g,i)=><button className="highlight-image" key={g.src} onClick={()=>onOpen(project.gallery.indexOf(g))} aria-label={`放大精选画面：${g.name}`}><span className="highlight-number">0{i+1}</span><Image src={g.src} alt={g.name}/><span className="image-expand" aria-hidden="true"><Arrow/></span></button>)}</div></section>;
}

export function ProjectPage({ project }) {
  const [query,setQuery]=useState('');
  const [limit,setLimit]=useState(18);
  const [group,setGroup]=useState(project.galleryGroups?.[0]||'全部设计');
  const [zoom,setZoom]=useState(null);
  const {enabled}=useMotion();
  const ref=useRef(null);
  const galleryRef=useRef(null);
  const filtered=useMemo(()=>project.gallery.filter(g=>(!g.group||g.group===group)&&`${g.name} ${g.file}`.toLowerCase().includes(query.trim().toLowerCase())),[project,query,group]);
  const openImage=index=>{const item=project.gallery[index];const items=project.gallery.filter(g=>g.group===item.group);setZoom({items,index:items.indexOf(item)});};
  let back='#works'; try{back=sessionStorage.getItem('portfolio-back')||back;}catch{/* Use archive fallback. */}
  const next = projects[(projects.indexOf(project)+1)%projects.length];
  useGSAP(()=>{
    if(!enabled)return;
    gsap.from('.case-title > *',{opacity:0,y:18,duration:.7,stagger:.08,ease:'power3.out'});
    gsap.from('.case-cover',{opacity:0,y:24,duration:.9,delay:.15,ease:'power3.out'});
  },{scope:ref,dependencies:[project.id,enabled],revertOnUpdate:true});
  return <main ref={ref} id="main" className="case-page"><div className="wrap">
    <div className="case-breadcrumb"><a className="text-link" href={back}><Arrow direction="left"/> 返回作品</a><span>{project.category} <i>/</i> PROJECT {project.number}</span></div>
    <div className="case-title"><p className="micro-label">{project.en}</p><h1>{project.title}</h1><div className="case-title-bottom"><p>{project.description}</p><span>{project.category} <i>·</i> {project.gallery.length} 张设计图</span></div></div>
    <div className="case-cover"><Image eager src={project.cover} alt={`${project.title}的设计画面总览`} width="1200" height="800"/></div>
    <div className="case-body"><aside className="case-index"><p>项目目录</p><button onClick={()=>scrollToElement('case-overview',enabled)}><span>01</span>项目概览 <Arrow/></button><button onClick={()=>scrollToElement('highlight-title',enabled)}><span>02</span>精选画面 <Arrow/></button><button onClick={()=>scrollToElement('case-gallery',enabled)}><span>03</span>全部设计 <Arrow/></button><a href={back}><Arrow direction="left"/> 返回作品列表</a></aside>
    <div className="case-content"><section id="case-overview" className="case-overview"><SectionLabel number="01">PROJECT OVERVIEW</SectionLabel><h2>设计，在具体场景中展开。</h2><p>{project.description}</p><dl><div><dt>项目名称</dt><dd>{project.title}</dd></div><div><dt>设计分类</dt><dd>{project.category}</dd></div><div><dt>作品收录</dt><dd>{project.gallery.length} 张设计图{project.documents.length>0?` / ${project.documents.length} 份 PDF`:''}</dd></div></dl></section>
    <Highlights project={project} onOpen={openImage}/>
    <section id="case-gallery" ref={galleryRef} className="case-gallery"><div className="case-section-heading"><div><p className="micro-label">DESIGN ARCHIVE</p><h2>完整设计展示<span className="heading-dot">.</span></h2></div><span>{filtered.length} 张</span></div>
    {project.galleryGroups?.length>1&&<div className="gallery-groups" role="group" aria-label="设计素材类型">{project.galleryGroups.map(name=><button key={name} className={name===group?'is-selected':''} aria-pressed={name===group} onClick={()=>{setGroup(name);setQuery('');setLimit(18);}}>{name}<span>{project.gallery.filter(g=>g.group===name).length}</span></button>)}</div>}
    <div className="gallery-toolbar"><label className="search-field"><SearchIcon/><span className="sr-only">按设计图名称搜索</span><input type="search" placeholder="按页面或图片名称查找" value={query} onChange={e=>{setQuery(e.target.value);setLimit(18);}}/>{query&&<button aria-label="清除图片搜索" onClick={()=>setQuery('')}>×</button>}</label><span aria-live="polite">已展示 {Math.min(limit,filtered.length)} / {filtered.length} <i>·</i> 点击看大图</span></div>
    {filtered.length ? <div className={`asset-grid ${/图标|标志/.test(group)?'asset-grid-icons':group==='视觉素材'?'asset-grid-graphic':project.category==='APP / 小程序'?'asset-grid-ui':'asset-grid-graphic'}`}>{filtered.slice(0,limit).map(g=><button key={g.src} className="asset" onClick={()=>openImage(project.gallery.indexOf(g))} aria-label={`放大查看：${g.name}`}><div className="asset-frame"><Image src={g.src} alt={g.name} width={g.width} height={g.height}/><span className="image-expand"><Arrow/></span></div><span className="asset-name">{g.name}</span></button>)}</div> : <div className="empty-state compact-empty"><h3>没有找到相应的设计图。</h3><button className="text-link" onClick={()=>{setQuery('');setLimit(18);}}>清除搜索 <Arrow/></button></div>}
    {limit<filtered.length&&<div className="load-more"><Button onClick={()=>setLimit(n=>n+18)}>继续加载设计图 <span>+18</span><Arrow direction="down"/></Button></div>}
    {project.documents.length>0&&<div className="project-documents"><h3>PDF 设计文件</h3>{project.documents.map(d=><a key={d.src} href={assetUrl(d.src)} target="_blank" rel="noreferrer"><span>{d.name}</span><span>{(d.bytes/1024/1024).toFixed(1)} MB <Arrow/></span></a>)}</div>}
    </section></div></div>
    <a className="next-project" href={`#project/${next.id}`}><div><p>下一个项目 <span>/ NEXT PROJECT</span></p><h2>{next.title}</h2></div><div className="next-project-image"><Image src={next.cover} alt=""/></div><span className="next-arrow"><Arrow/></span></a>
  </div>{zoom!==null&&<Lightbox items={zoom.items} initialIndex={zoom.index} onClose={()=>setZoom(null)}/>}</main>;
}

export function NotFound(){return <main id="main" className="not-found wrap"><SectionLabel number="404">PROJECT NOT FOUND</SectionLabel><h1>这个项目还没有归档。</h1><p>到作品档案中看看其他设计。</p><Button primary href="#works">浏览全部作品 <Arrow/></Button></main>;}
