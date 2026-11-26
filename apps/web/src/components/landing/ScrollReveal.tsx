'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
}

export function ScrollReveal({children, className}: ScrollRevealProps) {
  const revealTarget = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = revealTarget.current;

    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {threshold: 0.18},
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={revealTarget} className={className} data-reveal="" data-visible={isVisible ? '' : undefined}>
      {children}
    </div>
  );
}
