export interface VisitProbe {
  variantKey: string;
  largestContentfulPaintMs: number | null;
  finish: () => Promise<void>;
}

declare global {
  interface Window {
    perfflagsVisit?: VisitProbe;
  }
}
