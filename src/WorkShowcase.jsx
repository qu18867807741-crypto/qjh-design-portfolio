import { useEffect, useMemo, useRef, useState } from 'react';
import { projects, categories } from './portfolio';
import { Arrow, Button, SectionLabel } from './ui';
import { CategoryTabs, ProjectCard } from './Portfolio.jsx';
import { gsap, useGSAP, useMotion, useSectionReveal } from './motion';
import { assetUrl } from './asset-url';

const IDLE_DELAY = 6000;
const getColumns = () => innerWidth >= 1280 ? 4 : innerWidth >= 960 ? 3 : innerWidth >= 360 ? 2 : 1;

function getPageStarts(total, capacity, columns) {
  if (total <= capacity) return [0];
  const starts = [];
  for (let start = 0; start < total - capacity; start += columns) starts.push(start);
  return [...new Set([...starts, total - capacity])];
}

export default function WorkShowcase() {
  const root = useRef(null);
  const stage = useRef(null);
  const progress = useRef(null);
  const entrance = useRef(null);
  const exit = useRef(null);
  const isBusy = useRef(false);
  const transitionKind = useRef('');
  const lastActivity = useRef(performance.now());
  const stopRef = useRef(() => {});
  const navigateRef = useRef(() => {});
  const [category, setCategory] = useState(categories[0].label);
  const [pageIndex, setPageIndex] = useState(0);
  const [columns, setColumns] = useState(getColumns);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const [busy, setBusy] = useState(false);
  const { enabled } = useMotion();
  const selected = useMemo(() => projects.filter(p => p.category === category), [category]);
  // Use complete rows where possible, so automatic paging never changes the section height.
  const capacity = selected.length > columns && selected.length < columns * 2
    ? columns : Math.min(columns * 2, selected.length);
  const starts = useMemo(() => getPageStarts(selected.length, capacity, columns), [selected.length, capacity, columns]);
  const page = Math.min(pageIndex, starts.length - 1);
  const cards = selected.slice(starts[page], starts[page] + capacity);
  const { contextSafe } = useGSAP({ scope: root });
  useSectionReveal(root);

  function resetIdle() {
    lastActivity.current = performance.now();
    if (progress.current && progress.current.style.transform !== 'scaleX(0)') progress.current.style.transform = 'scaleX(0)';
  }

  const stop = contextSafe(() => {
    exit.current?.kill();
    entrance.current?.kill();
    const nodes = root.current?.querySelectorAll('.work-card-slot');
    if (nodes?.length) gsap.set(nodes, { clearProps: 'transform,opacity,filter,clipPath' });
    transitionKind.current = '';
    isBusy.current = false;
    setBusy(false);
  });
  stopRef.current = stop;

  const navigate = contextSafe((nextIndex, kind = 'manual') => {
    if (isBusy.current || starts.length < 2) return;
    const next = (nextIndex + starts.length) % starts.length;
    if (next === page) return;
    resetIdle();
    transitionKind.current = kind;
    if (!enabled) {
      setPageIndex(next);
      transitionKind.current = '';
      return;
    }
    isBusy.current = true;
    setBusy(true);
    const nodes = [...root.current.querySelectorAll('.work-card-slot')];
    exit.current = gsap.timeline({ onComplete: () => setPageIndex(next) });
    nodes.forEach((node, i) => {
      const row = Math.floor(i / columns);
      const column = i % columns;
      const order = row % 2 ? columns - column - 1 : column;
      exit.current.to(node, {
        x: row % 2 ? 16 : -16, y: -10, scale: .98, opacity: 0,
        duration: .24, ease: 'power2.in',
      }, order * .025 + row * .04);
    });
  });
  navigateRef.current = navigate;

  useGSAP(() => {
    const nodes = [...root.current.querySelectorAll('.work-card-slot')];
    resetIdle();
    if (!enabled) {
      isBusy.current = false;
      transitionKind.current = '';
      setBusy(false);
      return;
    }
    if (!transitionKind.current) transitionKind.current = 'entrance';
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: stage.current, start: 'top 90%', once: true },
      onStart: () => { isBusy.current = true; setBusy(true); },
      onComplete: () => {
        isBusy.current = false;
        transitionKind.current = '';
        setBusy(false);
        resetIdle();
      },
    });
    entrance.current = timeline;
    nodes.forEach((node, i) => {
      const row = Math.floor(i / columns);
      const column = i % columns;
      const order = row % 2 ? columns - column - 1 : column;
      timeline.from(node, {
        y: 26, x: row % 2 ? 12 : -12, scale: .975, opacity: 0,
        filter: 'blur(3px)', duration: .65, ease: 'power3.out',
        clearProps: 'transform,opacity,filter',
      }, order * .05 + row * .1);
    });
    return () => timeline.kill();
  }, { scope: root, dependencies: [category, page, columns, enabled], revertOnUpdate: true });

  useEffect(() => {
    let frame;
    const resize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setColumns(getColumns()));
    };
    window.addEventListener('resize', resize, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= .25);
      resetIdle();
    }, { threshold: [0, .25] });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const activity = () => {
      resetIdle();
      if (transitionKind.current === 'auto') stopRef.current();
    };
    const visibility = () => { setTabVisible(!document.hidden); activity(); };
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll'];
    events.forEach(type => window.addEventListener(type, activity, { passive: true }));
    document.addEventListener('visibilitychange', visibility);
    return () => {
      events.forEach(type => window.removeEventListener(type, activity));
      document.removeEventListener('visibilitychange', visibility);
      exit.current?.kill();
      entrance.current?.kill();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const nextStart = starts[(page + 1) % starts.length];
    selected.slice(nextStart, nextStart + capacity).forEach(project => {
      const image = new window.Image();
      image.src = assetUrl(project.cover);
      image.decode?.().catch(() => {});
    });
  }, [visible, selected, starts, page, capacity]);

  const eligible = enabled && visible && tabVisible && !paused && !hovered && !focused && !busy && starts.length > 1;
  useEffect(() => {
    if (!enabled) { stopRef.current(); resetIdle(); }
  }, [enabled]);

  useEffect(() => {
    if (!eligible) {
      if (progress.current) progress.current.style.transform = 'scaleX(0)';
      return;
    }
    const timer = setInterval(() => {
      if (document.hidden || !stage.current) return;
      const bounds = stage.current.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= innerHeight) { resetIdle(); return; }
      const elapsed = performance.now() - lastActivity.current;
      if (progress.current) progress.current.style.transform = `scaleX(${Math.min(elapsed / IDLE_DELAY, 1)})`;
      if (elapsed >= IDLE_DELAY) navigateRef.current(page + 1, 'auto');
    }, 100);
    return () => clearInterval(timer);
  }, [eligible, page]);

  const selectCategory = next => {
    stop(); resetIdle(); setPageIndex(0); setCategory(next);
  };
  const pause = () => { stop(); resetIdle(); setPaused(value => !value); };
  const hover = event => {
    if (event.pointerType === 'touch') return;
    stop(); resetIdle(); setHovered(true);
  };
  const status = !enabled ? '静态展示' : starts.length < 2 ? '当前分类已全部展示'
    : paused ? '自动轮播已暂停' : hovered || focused ? '停留浏览，轮播暂歇' : '闲置时自动轮播';
  const categoryKey = categories.find(c => c.label === category).key;

  return <section ref={root} id="work" className="selected-work compact-showcase"
    data-work-page={page + 1} data-work-pages={starts.length} data-work-busy={busy}
    onFocusCapture={() => { stop(); resetIdle(); setFocused(true); }}
    onBlurCapture={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) { setFocused(false); resetIdle(); }
    }}>
    <div className="wrap">
      <div className="work-heading" data-reveal>
        <div><SectionLabel number="02">SELECTED WORK</SectionLabel><h2>作品展示<span className="heading-dot">.</span></h2></div>
        <div className="work-heading-aside">
          <p>从产品界面，到视觉表达。<br/>每个项目，都回应一个具体的场景。</p>
          <Button className="portfolio-download" href={assetUrl('/downloads/qjh-portfolio.pdf')} download="瞿积豪-作品集.pdf" aria-label="下载作品集（PDF）">下载作品集 <span aria-hidden="true">PDF</span><Arrow direction="down"/></Button>
        </div>
      </div>
      <div className="work-toolbar"><CategoryTabs value={category} onChange={selectCategory}/><span className="archive-count">{String(selected.length).padStart(2, '0')} 个项目 <span>/</span> 持续更新</span></div>
      <div ref={stage} className="work-stage" role="region" aria-roledescription="轮播" aria-label={`${category}作品`}>
        <div className="project-grid home-project-grid" id="work-showcase-grid">
          {cards.map(project => <div className="work-card-slot" key={`${category}:${page}:${project.id}`}
            onPointerEnter={hover} onPointerLeave={() => { setHovered(false); resetIdle(); }}>
            <ProjectCard project={project} back="#work" eager={visible}/>
          </div>)}
        </div>
      </div>
      <div className="work-showcase-footer">
        <a className="text-link work-view-all" href={`#works/${categoryKey}`}>查看全部{selected.length}个项目 <Arrow/></a>
        <span className="work-rotation-status"><span className="work-idle-track" aria-hidden="true"><span ref={progress}/></span>{status}</span>
        <div className="work-controls" role="group" aria-label="作品轮播控制">
          <span className="work-page-count" aria-hidden="true">{String(page + 1).padStart(2, '0')}<i>/</i>{String(starts.length).padStart(2, '0')}</span>
          <button aria-label="上一组作品" aria-controls="work-showcase-grid" disabled={starts.length < 2} onClick={() => navigate(page - 1)}><Arrow direction="left"/></button>
          <button className="work-autoplay-toggle" aria-label={paused ? '开启作品自动轮播' : '暂停作品自动轮播'} aria-pressed={paused || !enabled}
            disabled={!enabled || starts.length < 2} onClick={pause} title={!enabled ? '页面动效已关闭' : paused ? '开启自动轮播' : '暂停自动轮播'}>
            {paused || !enabled ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 8 5-8 5V5Z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg> : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10" stroke="currentColor" strokeWidth="1.5"/></svg>}
          </button>
          <button aria-label="下一组作品" aria-controls="work-showcase-grid" disabled={starts.length < 2} onClick={() => navigate(page + 1)}><Arrow direction="right"/></button>
        </div>
        <span className="sr-only" aria-live={focused ? 'polite' : 'off'} aria-atomic="true">第{page + 1}组，共{starts.length}组，当前展示{cards.length}个{category}项目。</span>
      </div>
    </div>
  </section>;
}
