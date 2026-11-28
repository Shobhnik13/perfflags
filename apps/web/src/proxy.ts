import {NextResponse, type NextRequest} from 'next/server';

import {isLocalHost} from './lib/localHost';
import {createVisitorIdentity, visitorCookieMaxAgeSeconds, visitorCookieName} from './lib/visitorIdentity';

const localOnlyPathPrefixes = ['/dashboard', '/api/perfflags'];

export function proxy(request: NextRequest) {
  const isLocalOnlyPath = localOnlyPathPrefixes.some((pathPrefix) => request.nextUrl.pathname.startsWith(pathPrefix));

  if (isLocalOnlyPath) {
    return isLocalHost(request.headers.get('host')) ? NextResponse.next() : NextResponse.redirect(new URL('/', request.url));
  }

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
  matcher: ['/shop/:path*', '/dashboard/:path*', '/dashboard', '/api/perfflags/:path*'],
};
