export interface DemoArm {
  key: string;
  label: string;
  colorVariable: string;
  identities: number;
  meanLargestContentfulPaintSeconds: number;
  addToCartRate: number;
  lcpLift: number | null;
  lcpChanceToWin: number | null;
  cartChanceToWin: number | null;
  verdict: 'baseline' | 'ship' | 'reject';
}

export const demoExperimentArms: DemoArm[] = [
  {
    key: 'control',
    label: 'Current page',
    colorVariable: 'var(--series-1)',
    identities: 58,
    meanLargestContentfulPaintSeconds: 15.3,
    addToCartRate: 0.121,
    lcpLift: null,
    lcpChanceToWin: null,
    cartChanceToWin: null,
    verdict: 'baseline',
  },
  {
    key: 'jpeg_eager',
    label: 'Remove lazy-loading',
    colorVariable: 'var(--series-2)',
    identities: 70,
    meanLargestContentfulPaintSeconds: 16.0,
    addToCartRate: 0.2,
    lcpLift: 0.046,
    lcpChanceToWin: 0.147,
    cartChanceToWin: 0.821,
    verdict: 'reject',
  },
  {
    key: 'avif_eager_preload',
    label: 'AVIF + eager + preload',
    colorVariable: 'var(--series-3)',
    identities: 64,
    meanLargestContentfulPaintSeconds: 2.31,
    addToCartRate: 0.891,
    lcpLift: -0.849,
    lcpChanceToWin: 1,
    cartChanceToWin: 0.992,
    verdict: 'ship',
  },
];

export const demoExperimentFootnote =
  'Demo store, 192 identities, Flagsmith Experimentation results. Every visit is a real Chromium load on throttled 4G with a 4× slower CPU; when a shopper gives up waiting is simulated.';
