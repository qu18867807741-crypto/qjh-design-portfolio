import { useRef } from 'react';
import { profile, experience } from './data';
import { Arrow, Button, DecodeText, Image, SectionLabel } from './ui';
import { gsap, useGSAP, useMotion, useSectionReveal } from './motion';
import WorkShowcase from './WorkShowcase.jsx';
import { assetUrl } from './asset-url';

function Hero() {
  const ref = useRef(null);
  const { enabled } = useMotion();
  useGSAP(() => {
    if (!enabled) return;
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero-eyebrow', { y: 12, opacity: 0, duration: .7 }, .1)
      .from('.hero-char', { yPercent: 75, opacity: 0, filter: 'blur(8px)', stagger: .025, duration: .8 }, .2)
      .from('.hero-subtitle', { y: 12, opacity: 0, duration: .7 }, .65)
      .from('.hero-actions > *', { y: 14, opacity: 0, stagger: .1, duration: .7 }, .85)
      .from('.hero-art', { yPercent: 45, opacity: 0, duration: 1.6, ease: 'back.out(1.15)' }, .45)
      .from('.hero-foot', { opacity: 0, duration: .7 }, 1.2)
      .from('.hero-foot > p', { clipPath: 'inset(0 100% 0 0)', duration: .9, ease: 'steps(24)' }, 1.25);
    const media = gsap.matchMedia();
    media.add('(min-width: 901px)', () => {
      gsap.to('.hero-parallax', { y: 100, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: .7 } });
    });
    return () => media.revert();
  }, { scope: ref, dependencies: [enabled], revertOnUpdate: true });
  const move = event => {
    if (!enabled || event.pointerType === 'touch') return;
    const r = event.currentTarget.getBoundingClientRect();
    ref.current.style.setProperty('--look-x', `${(event.clientX / r.width - .5) * 9}px`);
    ref.current.style.setProperty('--look-y', `${((event.clientY-r.top) / r.height - .5) * 5}px`);
  };
  const characters = (text, accent = false) => [...text].map((char,i) => <span className={`hero-char ${accent ? 'accent' : ''}`} key={`${text}-${i}`}>{char}</span>);
  return <section ref={ref} id="home" className="hero" data-enter onPointerMove={move} onPointerLeave={() => { ref.current.style.setProperty('--look-x','0px'); ref.current.style.setProperty('--look-y','0px'); }}>
    <div className="hero-sky" aria-hidden="true" />
    <div className="hero-art" aria-hidden="true"><div className="hero-parallax"><div className="hero-pointer"><img src={assetUrl('/portfolio/hero.webp')} alt="" fetchPriority="high" width="1672" height="941" /></div></div></div>
    <div className="wrap hero-content">
      <p className="hero-eyebrow">UI 设计师 <span>/</span> <DecodeText>PORTFOLIO 2026</DecodeText></p>
      <h1 className="hero-title-name" aria-label="你好，我是瞿积豪"><span className="headline-line" aria-hidden="true">{characters('你好，')}</span><span className="headline-line" aria-hidden="true">{characters('我是')}{characters(profile.name,true)}</span></h1>
      <p className="hero-subtitle">以清晰的逻辑与细腻的视觉，连接产品与人。</p>
      <div className="hero-actions"><Button href="#work" primary>探索我的作品 <Arrow/></Button><Button href="#about">关于我 <Arrow direction="down"/></Button></div>
    </div>
    <div className="wrap hero-foot"><p>UI DESIGN /<br/>VISUAL DESIGN</p><a href="#about" className="scroll-link"><span>向下探索</span><span className="scroll-orbit"><Arrow direction="down"/></span></a></div>
  </section>;
}

function About() {
  const ref = useRef(null);
  const { enabled } = useMotion();
  useSectionReveal(ref);
  useGSAP(() => {
    if (!enabled) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 72%', once: true } });
    tl.from('.about-visual', { x: -36, opacity: 0, duration: 1.15, ease: 'power3.out' })
      .fromTo('.hologram-ring', { attr: { r: 8 }, opacity: 0 }, { attr: { r: 38 }, opacity: .8, duration: .65, ease: 'power2.out' }, .7)
      .to('.hologram-ring', { opacity: 0, duration: .5 }, 1.25);
  }, { scope: ref, dependencies: [enabled], revertOnUpdate: true });
  return <section ref={ref} id="about" className="about-section">
    <div className="about-visual" aria-hidden="true"><img src={assetUrl('/portfolio/about.webp')} width="1672" height="941" alt="" loading="lazy"/><svg viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice"><circle className="hologram-ring" cx="590" cy="468" r="30" fill="none" stroke="#65ebfa" strokeWidth="1.5" opacity="0"/></svg></div>
    <div className="wrap about-layout"><div className="about-copy">
      <div data-reveal><SectionLabel number="01">ABOUT ME</SectionLabel><h2>你好，我是瞿积豪。</h2><p className="about-role">UI 设计师 <span>/</span> 视觉设计师</p></div>
      <p className="about-description" data-reveal>近5年设计工作经验，专注界面、原型与视觉设计。覆盖 App、小程序、活动视觉与平面物料，以清晰的逻辑和一致的视觉，让设计落到真实场景。</p>
      <div className="about-disciplines" data-reveal><span>APP 设计</span><i>·</i><span>活动设计</span><i>·</i><span>平面设计</span></div>
      <div className="about-links" data-reveal><a className="text-link" href={assetUrl('/resume.txt')} download="瞿积豪_UI设计师_简历.txt">下载我的简历 <Arrow direction="down"/></a><a className="text-link muted-link" href={`mailto:${profile.email}`}>联系我 <Arrow/></a></div>
      <details className="experience-details"><summary>工作经历 <span>2021 — 2026</span><Arrow direction="down"/></summary><div>{experience.map(job => <article key={job.company}><p>{job.period}</p><h3>{job.company}</h3><span>{job.role}</span></article>)}</div></details>
    </div></div>
  </section>;
}

export function Contact({ onCopy, compact = false }) {
  const ref = useRef(null);
  useSectionReveal(ref);
  return <footer ref={ref} id="contact" className={`contact-section ${compact ? 'compact' : ''}`}>
    {!compact && <div className="contact-visual" aria-hidden="true"><img src={assetUrl('/portfolio/contact.webp')} width="1672" height="941" alt="" loading="lazy"/></div>}
    <div className="wrap contact-wrap">
      <div className="contact-main" data-reveal><SectionLabel number="03">LET’S CONNECT</SectionLabel><h2>下一个好体验，<br/>一起创造。</h2><p>有合适的项目，或想聊聊设计？</p><a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a></div>
      <div className="contact-channels"><button className="text-link" onClick={() => onCopy(profile.wechat,'微信号')}>复制微信号 <Arrow/></button><a className="text-link" href={assetUrl('/resume.txt')} download="瞿积豪_UI设计师_简历.txt">下载简历 <Arrow direction="down"/></a><a className="text-link" href={`tel:${profile.phone}`}>电话联系 <Arrow/></a></div>
      <div className="footer-line"><a href="#home">瞿积豪 <span>·</span> UI 作品集</a><span>© 2026</span><a className="back-top" href="#home">回到顶部 <Arrow direction="up"/></a></div>
    </div>
  </footer>;
}

export default function Home() { return <main id="main"><Hero/><About/><WorkShowcase/></main>; }
