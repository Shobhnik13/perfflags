export const shopEventNames = {
  largestContentfulPaint: 'lcp',
  addToCart: 'add_to_cart',
} as const;

export type ShopEventName = (typeof shopEventNames)[keyof typeof shopEventNames];

export const defaultHeroFlagName = 'hero_image';
