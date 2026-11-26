import type {CSSProperties} from 'react';

import {formatScore} from '@/lib/format';

interface ScoreRingProps {
  score: number | null;
  size?: number;
}

const strokeWidth = 6;

export function ScoreRing({score, size = 56}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const filledRatio = score ?? 0;
  const ringColor = filledRatio >= 0.9 ? 'var(--verdict-good)' : filledRatio >= 0.5 ? 'var(--verdict-pending)' : 'var(--verdict-bad)';

  return (
    <div className="score-ring" style={{width: size, height: size}} role="img" aria-label={`Performance score ${formatScore(score)} out of 100`}>
      <svg width={size} height={size}>
        <circle className="score-ring-track" cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={strokeWidth} />
        <circle
          className="score-ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - filledRatio)}
          style={{'--ring-circumference': `${circumference}px`} as CSSProperties}
        />
      </svg>
      <span className="score-ring-label" style={{fontSize: size * 0.3}}>
        {formatScore(score)}
      </span>
    </div>
  );
}
