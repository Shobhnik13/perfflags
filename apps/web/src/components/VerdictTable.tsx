import type {BayesianInference, MetricResult} from '@perfflags/experiment-contract';
import type {CSSProperties} from 'react';

import {formatMilliseconds, formatPercent} from '@/lib/format';
import type {VariantPresentation} from '@/lib/variantPresentation';

interface VerdictTableProps {
  metric: MetricResult;
  variants: VariantPresentation[];
}

export function VerdictTable({metric, variants}: VerdictTableProps) {
  const presentationByKey = new Map(variants.map((variant) => [variant.key, variant]));
  const isRateMetric = metric.aggregation === 'occurrence';
  const formatMean = (mean: number | null) => (mean === null ? '—' : isRateMetric ? formatPercent(mean, 1) : formatMilliseconds(mean));

  return (
    <div className="verdict-metric">
      <div className="section-header">
        <h4 className="card-title">{metric.name}</h4>
        <span className="section-note">{metric.direction === 'down' ? 'lower is better' : 'higher is better'}</span>
      </div>
      <table className="verdict-table">
        <thead>
          <tr>
            <th scope="col">Arm</th>
            <th scope="col">Identities</th>
            <th scope="col">{isRateMetric ? 'Converted' : 'Mean'}</th>
            <th scope="col">Bayesian inference</th>
          </tr>
        </thead>
        <tbody>
          {variants
            .map((variant) => metric.variants.find((variantResult) => variantResult.variantKey === variant.key))
            .filter((variantResult) => variantResult !== undefined)
            .map((variantResult) => {
              const presentation = presentationByKey.get(variantResult.variantKey);

              return (
                <tr key={variantResult.variantKey} style={{'--variant-color': presentation?.colorVariable ?? 'var(--ink-faint)'} as CSSProperties}>
                  <td>
                    <span className="bar-label">
                      <span className="swatch" />
                      {presentation?.label ?? variantResult.variantKey}
                    </span>
                  </td>
                  <td className="mono">{variantResult.sampleSize}</td>
                  <td className="mono">{formatMean(variantResult.mean)}</td>
                  <td>
                    {variantResult.inference ? (
                      <InferenceSummary inference={variantResult.inference} direction={metric.direction} />
                    ) : (
                      <span className="muted">{variantResult.variantKey === 'control' ? 'baseline' : 'needs more data'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}

function InferenceSummary({inference, direction}: {inference: BayesianInference; direction: string}) {
  const isImprovement = direction === 'down' ? inference.lift < 0 : inference.lift > 0;

  return (
    <span className="inference">
      <span className={`lift ${isImprovement ? 'lift-better' : 'lift-worse'}`}>{formatSignedPercent(inference.lift)}</span>
      <span className="muted mono">
        95% CI {formatSignedPercent(inference.credibleIntervalLow)} to {formatSignedPercent(inference.credibleIntervalHigh)}
      </span>
      <span className="chance">
        <span className="chance-track">
          <span className="chance-fill" style={{width: `${inference.chanceToWin * 100}%`}} />
        </span>
        {formatPercent(inference.chanceToWin, 1)} to win
      </span>
    </span>
  );
}

function formatSignedPercent(ratio: number): string {
  return `${ratio > 0 ? '+' : ''}${formatPercent(ratio, 1)}`;
}
