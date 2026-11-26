import {NextResponse, type NextRequest} from 'next/server';

import {createVisitorIdentity, visitorCookieMaxAgeSeconds, visitorCookieName} from './lib/visitorIdentity';

export function proxy(request: NextRequest) {
  if (request.cookies.has(visitorCookieName)) {
    return NextResponse.next();
  }

  const visitorIdentity = createVisitorIdentity();
  request.cookies.set(visitorCookieName, visitorIdentity);

  const response = NextResponse.next({request: {headers: request.headers}});
  response.cookies.set(visitorCookieName, visitorIdentity, {maxAge: visitorCookieMaxAgeSeconds, sameSite: 'lax', path: '/'});

  return response;
}

export const config = {
  matcher: ['/shop/:path*'],
};
