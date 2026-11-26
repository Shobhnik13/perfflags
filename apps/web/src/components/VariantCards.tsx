import type {CSSProperties} from 'react';

import {describeStrategyChanges, type VariantPresentation} from '@/lib/variantPresentation';

export function VariantCards({variants}: {variants: VariantPresentation[]}) {
  return (
    <div className="grid-three">
      {variants.map((variant, variantIndex) => (
        <div
          key={variant.key}
          className="card variant-card reveal"
          style={{'--variant-color': variant.colorVariable, '--stagger': `${variantIndex * 80}ms`} as CSSProperties}
        >
          <div className="variant-header">
            <span className="variant-name">
              <span className="swatch" />
              {variant.label}
            </span>
            <span className="variant-split">{variant.percentageAllocation}% of traffic</span>
          </div>
          <span className="mono muted">{variant.key}</span>
          <div className="chip-row">
            {describeStrategyChanges(variant.strategy).map((change) => (
              <span key={change} className="chip">
                {change}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
