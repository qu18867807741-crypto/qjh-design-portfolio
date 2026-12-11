import { useEffect, useRef, useState } from 'react';
import { useMotion } from './motion';
import { assetUrl } from './asset-url';

export function Arrow({ direction = 'up-right', className = '' }) {
  const paths = { 'up-right': 'M5 19 19 5M5 5h14v14', right: 'M4 12h15m-6-6 6 6-6 6', left: 'M20 12H5m6-6-6 6 6 6', down: 'M12 4v15m-6-6 6 6 6-6', up: 'M12 20V5m-6 6 6-6 6 6' };
  return <svg className={`arrow ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={paths[direction]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.5"/><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>; }

export function Button({ href, children, primary = false, className = '', onClick, ...rest }) {
  const { enabled } = useMotion();
  const ref = useRef(null);
  const move = e => {
    if (!enabled || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${(e.clientX - r.left - r.width / 2) * .075}px`);
    ref.current.style.setProperty('--my', `${(e.clientY - r.top - r.height / 2) * .12}px`);
  };
  const reset = () => { ref.current?.style.setProperty('--mx', '0px'); ref.current?.style.setProperty('--my', '0px'); };
  const Tag = href ? 'a' : 'button';
  return <Tag ref={ref} href={href} className={`button ${primary ? 'button-primary' : ''} ${className}`} onPointerMove={move} onPointerLeave={reset} onBlur={reset} onClick={onClick} {...rest}>{children}</Tag>;
}

export function DecodeText({ children }) {
  const [display, setDisplay] = useState(children);
  const timer = useRef();
  const { enabled } = useMotion();
  useEffect(() => {if(!enabled){clearInterval(timer.current);setDisplay(children);}return()=>clearInterval(timer.current);}, [enabled,children]);
  const decode = () => {
    if (!enabled) return;
    clearInterval(timer.current); let step = 0;
    timer.current = setInterval(() => {
      step++;
      setDisplay([...children].map((char, i) => i < step / 2 ? char : '01/<>_'[(i + step) % 6]).join(''));
      if (step > children.length * 2) { clearInterval(timer.current); setDisplay(children); }
    }, 30);
  };
  return <span className="decode" onPointerEnter={decode}><span className="sr-only">{children}</span><span aria-hidden="true">{display}</span></span>;
}

export function SectionLabel({ number, children }) { return <p className="section-label"><span>{number}</span><i aria-hidden="true">/</i>{children}</p>; }

export function Image({ src, alt, className = '', eager = false, ...rest }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return failed ? <span className={`image-failed ${className}`} role="img" aria-label={alt}><span>图片暂时无法加载</span><span>请刷新页面重试</span></span> : <img className={className} src={assetUrl(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} {...rest}/>;
}
