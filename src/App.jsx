import { useEffect, useRef, useState } from 'react';
import Home, { Contact } from './Home';
import { Archive, ProjectPage, NotFound } from './Portfolio.jsx';
import { projects } from './portfolio';
import { Arrow, Button } from './ui';
import { MotionProvider, ReadProgress, ScrollTrigger, useMotion } from './motion';

function Header({ page, active }) {
  const [open,setOpen]=useState(false);
  const [scrolled,setScrolled]=useState(scrollY>24);
  const {enabled,toggle,systemReduced}=useMotion();
  const button=useRef(null);
  useEffect(()=>{setOpen(false);},[page]);
  useEffect(()=>{
    const scroll=()=>setScrolled(scrollY>24);
    const escape=e=>{if(e.key==='Escape'&&document.querySelector('.menu-toggle.is-open')){setOpen(false);button.current?.focus();}};
    window.addEventListener('scroll',scroll,{passive:true});
    document.addEventListener('keydown',escape);
    return()=>{window.removeEventListener('scroll',scroll);document.removeEventListener('keydown',escape);};
  },[]);
  return <header className={`nav ${scrolled||open?'is-scrolled':''}`}><div className="wrap nav-inner">
    <a className="wordmark" href="#home" onClick={()=>setOpen(false)} aria-label="瞿积豪，返回首页"><span>QJH<span className="logo-dot">.</span></span><span className="brand-name">瞿积豪</span></a>
    <nav id="main-navigation" className={`nav-links ${open?'is-open':''}`} aria-label="主导航">{[['home','首页'],['about','关于我'],['work','作品展示']].map(([id,label])=><a key={id} href={`#${id}`} aria-current={(page==='home'?active===id:id==='work')?'location':undefined} onClick={()=>setOpen(false)}>{label}</a>)}</nav>
    <div className="nav-actions"><button className="motion-toggle" onClick={toggle} disabled={systemReduced} aria-label={systemReduced?'跟随系统：已减少动态效果':enabled?'暂停页面动效':'开启页面动效'} aria-pressed={!enabled} title={systemReduced?'系统已开启减少动态效果':enabled?'暂停动效':'开启动效'}>{enabled?<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10" stroke="currentColor" strokeWidth="1.5"/></svg>:<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 8 5-8 5V5Z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>}</button><Button href="#contact" className="nav-contact">聊聊合作 <Arrow/></Button><button ref={button} className={`menu-toggle ${open?'is-open':''}`} aria-controls="main-navigation" aria-expanded={open} aria-label={open?'关闭导航':'打开导航'} onClick={()=>setOpen(!open)}><span/><span/></button></div>
  </div></header>;
}

function Site() {
  const [hash,setHash]=useState(location.hash);
  const [active,setActive]=useState('home');
  const [toast,setToast]=useState('');
  const timer=useRef();
  const previous=useRef(null);
  const {enabled}=useMotion();
  const page=hash.startsWith('#project/')?'project':hash.startsWith('#works')?'archive':'home';
  const projectId=page==='project'?hash.slice(9):null;
  const project=projects.find(p=>p.id===projectId);
  const categoryKey=page==='archive'?hash.split('/')[1]:undefined;
  useEffect(()=>{
    const change=()=>setHash(location.hash);
    window.addEventListener('hashchange',change);
    return()=>{window.removeEventListener('hashchange',change);clearTimeout(timer.current);};
  },[]);
  useEffect(()=>{
    document.title=project?`${project.title} — 瞿积豪作品集`:page==='archive'?'作品档案 — 瞿积豪 UI 设计师':'瞿积豪 — UI 设计师 · 个人作品集';
    const pageChanged=previous.current!==page;
    const first=previous.current===null;
    if(pageChanged||first)ScrollTrigger.refresh();
    const frame=requestAnimationFrame(()=>{
      if(page==='project'||page==='archive') window.scrollTo({top:0,behavior:'instant'});
      else {
        const id=hash.slice(1)||'home';
        const el=document.getElementById(id);
        if(el)window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+scrollY-(id==='home'||id==='main'?0:88)),behavior:!first&&!pageChanged&&enabled&&document.documentElement.dataset.navigation!=='keyboard'?'smooth':'instant'});
      }
      if(pageChanged&&!first){document.getElementById('main')?.focus({preventScroll:true});}
      previous.current=page;
    });
    return()=>cancelAnimationFrame(frame);
  },[hash,page,project]);
  useEffect(()=>{
    if(page!=='home')return;
    const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)setActive(e.target.id);});},{rootMargin:'-15% 0px -65% 0px'});
    ['home','about','work','contact'].forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el);});
    return()=>observer.disconnect();
  },[page]);
  useEffect(()=>{
    const main=document.getElementById('main');if(main)main.setAttribute('tabindex','-1');
  },[page,projectId]);
  useEffect(()=>{
    let frame;
    const observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh(true));});
    observer.observe(document.body);
    return()=>{cancelAnimationFrame(frame);observer.disconnect();};
  },[]);
  useEffect(()=>{
    const keyboard=e=>{if(e.key==='Tab')document.documentElement.dataset.navigation='keyboard';};
    const pointer=()=>{document.documentElement.dataset.navigation='pointer';};
    const focus=e=>{
      const el=e.target;
      if(document.documentElement.dataset.navigation!=='keyboard'||!(el instanceof HTMLElement)||el.closest('.nav,.lightbox')||el.matches('main,.skip-link'))return;
      const rect=el.getBoundingClientRect();
      if(rect.top<105||rect.bottom>innerHeight-24)window.scrollTo({top:Math.max(0,scrollY+rect.top-140),behavior:'instant'});
    };
    document.addEventListener('keydown',keyboard,true);document.addEventListener('pointerdown',pointer,true);
    document.addEventListener('focusin',focus);
    return()=>{document.removeEventListener('keydown',keyboard,true);document.removeEventListener('pointerdown',pointer,true);document.removeEventListener('focusin',focus);};
  },[]);
  const copy=async(value,label)=>{
    try{await navigator.clipboard.writeText(value);setToast(`${label}已复制：${value}`);}catch{setToast(`请手动复制${label}：${value}`);}
    clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),4500);
  };
  return <><a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus();}}>跳转到主要内容</a><ReadProgress route={hash}/><Header page={page} active={active}/>{page==='home'?<Home/>:page==='archive'?<Archive categoryKey={categoryKey}/>:project?<ProjectPage key={project.id} project={project}/>:<NotFound/>}<Contact onCopy={copy} compact={page!=='home'}/><div className={`toast ${toast?'is-visible':''}`} role="status" aria-live="polite">{toast}</div></>;
}
export default function App(){return <MotionProvider><Site/></MotionProvider>;}
