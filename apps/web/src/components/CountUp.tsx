'use client';

import {useEffect, useRef, useState} from 'react';

import {formatMilliseconds, formatPercent} from '@/lib/format';

export type CountUpUnit = 'milliseconds' | 'percent' | 'integer';

interface CountUpProps {
  value: number;
  unit: CountUpUnit;
  durationMs?: number;
}

const unitFormatters: Record<CountUpUnit, (value: number) => string> = {
  milliseconds: (value) => formatMilliseconds(value),
  percent: (value) => formatPercent(value, 1),
  integer: (value) => Math.round(value).toLocaleString('en'),
};

export function CountUp({value, unit, durationMs = 900}: CountUpProps) {
  const [displayedValue, setDisplayedValue] = useState(0);
  const previousValue = useRef(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startValue = previousValue.current;
    previousValue.current = value;

    if (prefersReducedMotion) {
      setDisplayedValue(value);
      return;
    }

    const startTime = performance.now();
    let animationFrame = 0;

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayedValue(startValue + (value - startValue) * easedProgress);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(animationFrame);
  }, [value, durationMs]);

  return <>{unitFormatters[unit](displayedValue)}</>;
}
