export const visitorCookieName = 'perfflags_visitor';

export const visitorCookieMaxAgeSeconds = 60 * 60 * 24 * 90;

export function createVisitorIdentity(): string {
  return `visitor-${crypto.randomUUID()}`;
}
