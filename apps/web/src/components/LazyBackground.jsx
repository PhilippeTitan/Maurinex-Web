import React, { useEffect, useRef, useState } from 'react';

export default function LazyBackground({
  as: Tag = 'div',
  image,
  className = '',
  children,
  rootMargin = '260px',
  delay = 0,
  style,
  ...props
}) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const lazyClass = image ? (loaded ? 'mxBgLoaded' : 'mxLazyBgPending') : '';

  useEffect(() => {
    const el = ref.current;
    if (!el || !image) return;

    let cancelled = false;
    let timer = 0;
    let observer = null;

    const load = () => {
      if (cancelled || el.dataset.bgLoaded === image) return;
      el.classList.add('mxSkeleton');
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        el.style.backgroundImage = `url(${image})`;
        el.dataset.bgLoaded = image;
        el.classList.add('mxBgLoaded');
        el.classList.remove('mxSkeleton');
        setLoaded(true);
      };
      img.onerror = () => {
        if (!cancelled) el.classList.remove('mxSkeleton');
      };
      img.src = image;
    };

    const schedule = () => {
      if (delay > 0) timer = window.setTimeout(load, delay);
      else load();
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        schedule();
      }, { rootMargin });
      observer.observe(el);
    } else {
      schedule();
    }

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [image, rootMargin, delay]);

  return (
    <Tag
      ref={ref}
      className={`${className} ${lazyClass}`.trim()}
      style={style}
      {...props}
    >
      {children}
    </Tag>
  );
}
