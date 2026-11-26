'use client';

import type {PointerEvent, ReactNode} from 'react';

interface SpotlightGridProps {
  children: ReactNode;
  className: string;
  itemSelector: string;
}

export function SpotlightGrid({children, className, itemSelector}: SpotlightGridProps) {
  const moveSpotlight = (event: PointerEvent<HTMLDivElement>) => {
    const hoveredItem = (event.target as HTMLElement).closest<HTMLElement>(itemSelector);

    if (!hoveredItem) {
      return;
    }

    const bounds = hoveredItem.getBoundingClientRect();
    hoveredItem.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    hoveredItem.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
  };

  return (
    <div className={className} onPointerMove={moveSpotlight}>
      {children}
    </div>
  );
}
