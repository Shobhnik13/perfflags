import type {CSSProperties, ReactNode} from 'react';

interface StatTileProps {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  revealDelayMs?: number;
}

export function StatTile({label, value, caption, revealDelayMs = 0}: StatTileProps) {
  return (
    <div className="card stat-tile reveal" style={{'--stagger': `${revealDelayMs}ms`} as CSSProperties}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {caption ? <span className="stat-caption">{caption}</span> : null}
    </div>
  );
}
