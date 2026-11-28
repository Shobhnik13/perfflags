import type {CSSProperties} from 'react';

import {demoExperimentArms} from '@/lib/demoExperiment';
import {formatPercent} from '@/lib/format';

const verdictLabels = {baseline: 'baseline', ship: 'turn on', reject: 'keep off'} as const;

export function VerdictCard() {
  const testedArms = demoExperimentArms.filter((arm) => arm.verdict !== 'baseline');

  return (
    <div className="verdict-card" aria-label="PerfFlags verdict from a Flagsmith experiment">
      <div className="verdict-card-header">
        <span className="verdict-card-title">PerfFlags verdict</span>
        <span className="verdict-card-source">Flagsmith · Bayesian</span>
      </div>
      {testedArms.map((arm, armIndex) => (
        <div
          key={arm.key}
          className="verdict-card-row"
          style={{'--row-delay': `${3600 + armIndex * 350}ms`, '--arm-color': arm.colorVariable} as CSSProperties}
        >
          <div className="verdict-card-arm">
            <span className="swatch" />
            {arm.label}
          </div>
          <div className="verdict-card-stats">
            <span className={arm.verdict === 'ship' ? 'verdict-good' : 'verdict-bad'}>
              LCP {arm.lcpLift !== null && arm.lcpLift > 0 ? '+' : ''}
              {arm.lcpLift === null ? '—' : formatPercent(arm.lcpLift, 1)}
            </span>
            <span className="verdict-card-chance">{arm.lcpChanceToWin === null ? '' : `${formatPercent(arm.lcpChanceToWin, 0)} chance to win`}</span>
          </div>
          <span className={`verdict-stamp verdict-stamp-${arm.verdict}`}>{verdictLabels[arm.verdict]}</span>
        </div>
      ))}
    </div>
  );
}
