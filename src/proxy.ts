import { NextResponse, type NextRequest } from 'next/server';

/**
 * Access control for the app and its generation API.
 * Set PROPOSAL_ACCESS_PASSWORD to require HTTP Basic auth. In production a paid model key
 * without a password is refused, so anonymous visitors can never spend provider credit.
 */
export function proxy(request: NextRequest) {
  const password = process.env.PROPOSAL_ACCESS_PASSWORD;

  if (!password) {
    const paid = process.env.NODE_ENV === 'production' && Boolean(process.env.OPENAI_API_KEY || process.env.RAEBURNAI_ROUTER_KEY);
    if (paid && request.nextUrl.pathname.startsWith('/api/proposals')) {
      return NextResponse.json({ error: 'Access control is not configured.' }, { status: 503 });
    }
    return NextResponse.next();
  }

  const header = request.headers.get('authorization') ?? '';
  if (header.startsWith('Basic ')) {
    const decoded = atob(header.slice(6));
    if (safeEqual(decoded.slice(decoded.indexOf(':') + 1), password)) return NextResponse.next();
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Proposal Generator", charset="UTF-8"' }
  });
}

function safeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < b.length; i += 1) diff |= (a.charCodeAt(i) || 0) ^ b.charCodeAt(i);
  return diff === 0;
}

export const config = { matcher: ['/((?!_next/|favicon.ico|api/health).*)'] };
