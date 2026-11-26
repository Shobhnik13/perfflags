export const imageFormats = ['jpeg', 'avif'] as const;
export const loadingModes = ['lazy', 'eager'] as const;

export type ImageFormat = (typeof imageFormats)[number];
export type LoadingMode = (typeof loadingModes)[number];

export interface HeroStrategy {
  format: ImageFormat;
  loading: LoadingMode;
  preload: boolean;
}

export const controlVariantKey = 'control';

export const controlStrategy: HeroStrategy = {format: 'jpeg', loading: 'lazy', preload: false};

const preloadSuffix = '-preload';

export function toVariantValue(strategy: HeroStrategy): string {
  return `${strategy.format}-${strategy.loading}${strategy.preload ? preloadSuffix : ''}`;
}

export function parseVariantValue(variantValue: string | null | undefined): HeroStrategy {
  if (!variantValue || variantValue === controlVariantKey) {
    return controlStrategy;
  }

  const preload = variantValue.endsWith(preloadSuffix);
  const [format, loading] = (preload ? variantValue.slice(0, -preloadSuffix.length) : variantValue).split('-');

  if (!isImageFormat(format) || !isLoadingMode(loading)) {
    return controlStrategy;
  }

  return {format, loading, preload};
}

export function isSameStrategy(left: HeroStrategy, right: HeroStrategy): boolean {
  return left.format === right.format && left.loading === right.loading && left.preload === right.preload;
}

export function heroImagePath(format: ImageFormat): string {
  return format === 'avif' ? '/images/hero.avif' : '/images/hero.jpg';
}

function isImageFormat(candidate: string | undefined): candidate is ImageFormat {
  return imageFormats.some((format) => format === candidate);
}

function isLoadingMode(candidate: string | undefined): candidate is LoadingMode {
  return loadingModes.some((mode) => mode === candidate);
}
