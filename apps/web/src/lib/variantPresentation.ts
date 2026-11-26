import {controlStrategy, controlVariantKey, type HeroStrategy, type PlanVariant} from '@perfflags/experiment-contract';

export interface VariantPresentation {
  key: string;
  label: string;
  colorVariable: string;
  strategy: HeroStrategy;
  percentageAllocation: number;
}

const seriesColorVariables = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)'];

export function presentVariants(variants: PlanVariant[]): VariantPresentation[] {
  const variantShare = variants.reduce((total, variant) => total + variant.percentageAllocation, 0);
  const controlPresentation: VariantPresentation = {
    key: controlVariantKey,
    label: 'Control',
    colorVariable: seriesColorVariables[0] ?? 'var(--series-1)',
    strategy: controlStrategy,
    percentageAllocation: 100 - variantShare,
  };

  return [
    controlPresentation,
    ...variants.map((variant, variantIndex) => ({
      key: variant.key,
      label: describeStrategy(variant.strategy),
      colorVariable: seriesColorVariables[variantIndex + 1] ?? 'var(--series-3)',
      strategy: variant.strategy,
      percentageAllocation: variant.percentageAllocation,
    })),
  ];
}

export function describeStrategy(strategy: HeroStrategy): string {
  const parts = [strategy.format === 'avif' ? 'AVIF' : 'JPEG', strategy.loading === 'eager' ? 'eager' : 'lazy'];

  if (strategy.preload) {
    parts.push('preload');
  }

  return parts.join(' · ');
}

export function describeStrategyChanges(strategy: HeroStrategy): string[] {
  const changes: string[] = [];

  if (strategy.format !== controlStrategy.format) {
    changes.push('JPEG → AVIF');
  }

  if (strategy.loading !== controlStrategy.loading) {
    changes.push('loading="eager"');
  }

  if (strategy.preload) {
    changes.push('preload + fetchpriority="high"');
  }

  return changes.length > 0 ? changes : ['current page'];
}
