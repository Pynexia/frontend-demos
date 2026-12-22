import { NextResponse } from 'next/server';

function normalizeBase(value) {
  return value.trim().replace(/\/+$/, '');
}

const SERVICE_BASES = {
  todo: normalizeBase(process.env.TODO_API_URL || 'http://localhost:3000'),
  auth: normalizeBase(process.env.AUTH_API_URL || 'http://localhost:3001'),
  crud: normalizeBase(process.env.CRUD_API_URL || 'http://localhost:3002'),
};

const isVercel = Boolean(
  process.env.VERCEL || process.env.VERCEL_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL,
);

const secureCookies =
  process.env.COOKIE_SECURE === 'true' ||
  isVercel ||
  (process.env.NODE_ENV === 'production' && (process.env.APP_ORIGIN || '').startsWith('https://'));

const COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  sameSite: 'strict',
  secure: secureCookies,
  path: '/',
});

const COOKIES = Object.freeze({
  access: 'access_token',
  refresh: 'refresh_token',
  csrf: 'csrf_token',
});

const SEVEN_DAYS = 7 * 24 * 60 * 60;

function jsonError(status, message) {
  return NextResponse.json(
    { success: false, message },
    { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } },
  );
}

function resolveTarget(service, segments) {
  const path = segments.join('/');

  if (
    !path ||
    path.includes('\\') ||
    segments.some((segment) => !segment || segment === '.' || segment === '..')
  ) {
    return null;
  }

  if (service === 'todo') {
    if (!/^api\/v1\/tasks(?:\/[a-f0-9]{24}(?:\/(?:status|complete))?)?$/i.test(path)) return null;
  } else if (service === 'crud') {
    if (
      !/^api\/v1\/products(?:\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?$/i.test(
        path,
      )
    ) {
      return null;
    }
  } else if (service === 'auth') {
    if (
      !/^(?:api\/auth\/(?:register|login|refresh|logout|logout-all)|api\/users\/me)$/.test(path)
    ) {
      return null;
    }
  } else {
    return null;
  }

  return `${SERVICE_BASES[service]}/${path}`;
}

function getRequestOrigin(request) {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost ? forwardedHost.split(',')[0].trim() : request.headers.get('host');
  const forwardedProto = request.headers.get('x-forwarded-proto');
  const protocol = forwardedProto
    ? `${forwardedProto.split(',')[0].trim().replace(/:$/, '')}:`
    : request.nextUrl.protocol;

  if (host) return `${protocol}//${host}`;
  return request.nextUrl.origin;
}

function getAllowedOrigins(request) {
  const allowed = new Set();
  const requestOrigin = getRequestOrigin(request);

  if (requestOrigin) allowed.add(requestOrigin);

  if (process.env.APP_ORIGIN) {
    allowed.add(process.env.APP_ORIGIN.replace(/\/$/, ''));
  }

  const vercelUrls = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];

  for (const url of vercelUrls) {
    if (url) {
      allowed.add(`https://${url.replace(/^https?:\/\//, '').replace(/\/$/, '')}`);
    }
  }

  return allowed;
}

function assertSameOrigin(request) {
  const method = request.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return null;

  const origin = request.headers.get('origin');

  if (origin && !getAllowedOrigins(request).has(origin)) {
    return 'Cross-site request blocked';
  }

  if (request.headers.get('x-requested-with') !== 'XMLHttpRequest') {
    return 'Missing required request header';
  }

  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && !['same-origin', 'same-site', 'none'].includes(fetchSite)) {
    return 'Cross-site request blocked';
  }

  return null;
}

function readRefreshCookie(headers) {
  const setCookies =
    typeof headers.getSetCookie === 'function'
      ? headers.getSetCookie()
      : headers.get('set-cookie')
        ? [headers.get('set-cookie')]
        : [];

  for (const cookie of setCookies) {
    const firstPart = cookie.split(';')[0];
    const separator = firstPart.indexOf('=');
    if (separator === -1) continue;

    const name = firstPart.slice(0, separator).trim();
    const value = firstPart.slice(separator + 1).trim();
    if (name === COOKIES.refresh) return value;
  }

  return undefined;
}

function applyAuthCookies(response, { accessToken, csrfToken, refreshToken, expiresIn, clear } = {}) {
  if (clear) {
    for (const name of Object.values(COOKIES)) {
      response.cookies.set(name, '', { ...COOKIE_OPTIONS, maxAge: 0 });
    }
    return;
  }

  if (accessToken) {
    response.cookies.set(COOKIES.access, accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: Number.isFinite(expiresIn) ? expiresIn : 900,
    });
  }

  if (csrfToken) {
    response.cookies.set(COOKIES.csrf, csrfToken, { ...COOKIE_OPTIONS, maxAge: SEVEN_DAYS });
  }

  if (refreshToken === null) {
    response.cookies.set(COOKIES.refresh, '', { ...COOKIE_OPTIONS, maxAge: 0 });
  } else if (typeof refreshToken === 'string' && refreshToken) {
    response.cookies.set(COOKIES.refresh, refreshToken, { ...COOKIE_OPTIONS, maxAge: SEVEN_DAYS });
  }
}

export async function handleProxy(request, context) {
  const resolvedParams = await context.params;
  const segments = resolvedParams?.path;

  if (!Array.isArray(segments) || segments.length < 2) {
    return jsonError(404, 'Not found');
  }

  const [service, ...rest] = segments;
  const target = resolveTarget(service, rest);

  if (!target) {
    return jsonError(404, 'Not found');
  }

  const method = request.method.toUpperCase();
  if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return jsonError(405, 'Method not allowed');
  }

  const originError = assertSameOrigin(request);
  if (originError) {
    return jsonError(403, originError);
  }

  const path = rest.join('/');
  const headers = new Headers();
  const accept = request.headers.get('accept');
  const contentType = request.headers.get('content-type');

  if (accept) headers.set('accept', accept);
  if (contentType) headers.set('content-type', contentType);

  let body;
  if (!['GET', 'HEAD'].includes(method)) {
    const rawBody = await request.text();
    if (rawBody) body = rawBody;
  }

  const accessToken = request.cookies.get(COOKIES.access)?.value;
  const refreshToken = request.cookies.get(COOKIES.refresh)?.value;
  const csrfToken = request.cookies.get(COOKIES.csrf)?.value;

  const isRefresh = path === 'api/auth/refresh';
  const isLogout = path === 'api/auth/logout';
  const isLogoutAll = path === 'api/auth/logout-all';
  const isMe = path === 'api/users/me';

  if (service === 'auth') {
    if (isRefresh || isLogout) {
      if (!refreshToken || !csrfToken) {
        if (isLogout) {
          const response = new NextResponse(null, { status: 204 });
          applyAuthCookies(response, { clear: true });
          return response;
        }
        return jsonError(401, 'No active session');
      }

      headers.set('cookie', `${COOKIES.refresh}=${refreshToken}`);
      headers.set('x-csrf-token', csrfToken);
    }

    if ((isMe || isLogoutAll) && accessToken) {
      headers.set('authorization', `Bearer ${accessToken}`);
    }

    if (isLogoutAll && !accessToken) {
      return jsonError(401, 'Not authenticated');
    }
  }

  let backendResponse;
  try {
    backendResponse = await fetch(`${target}${request.nextUrl.search}`, {
      method,
      headers,
      body,
      cache: 'no-store',
      redirect: 'manual',
    });
  } catch {
    return jsonError(502, 'Backend service unavailable');
  }

  const responseHeaders = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });

  const location = backendResponse.headers.get('location');
  if (location) responseHeaders.set('location', location);

  let nextRefreshToken;
  let clearAuth = false;

  if (service === 'auth') {
    nextRefreshToken = readRefreshCookie(backendResponse.headers);

    if (isLogout || isLogoutAll) {
      clearAuth = backendResponse.ok || backendResponse.status === 401 || backendResponse.status === 403;
    } else if (isRefresh && [401, 403].includes(backendResponse.status)) {
      clearAuth = true;
    }
  }

  if (backendResponse.status === 204) {
    const response = new NextResponse(null, { status: 204, headers: responseHeaders });

    if (service === 'auth') {
      if (clearAuth) applyAuthCookies(response, { clear: true });
      else applyAuthCookies(response, { refreshToken: nextRefreshToken });
    }

    return response;
  }

  const responseText = await backendResponse.text();
  let responseData = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }
  }

  if (
    service === 'auth' &&
    responseData &&
    typeof responseData === 'object' &&
    responseData.data &&
    typeof responseData.data === 'object' &&
    (responseData.data.accessToken || responseData.data.csrfToken)
  ) {
    const nextAccessToken = responseData.data.accessToken;
    const nextCsrfToken = responseData.data.csrfToken;
    const expiresIn = Number(responseData.data.expiresIn);

    const sanitized = {
      ...responseData,
      data: { ...responseData.data },
    };
    delete sanitized.data.accessToken;
    delete sanitized.data.csrfToken;

    const response = NextResponse.json(sanitized, {
      status: backendResponse.status,
      headers: responseHeaders,
    });

    applyAuthCookies(response, {
      accessToken: nextAccessToken,
      csrfToken: nextCsrfToken,
      refreshToken: nextRefreshToken,
      expiresIn,
    });

    return response;
  }

  const response =
    typeof responseData === 'string'
      ? new NextResponse(responseData, {
          status: backendResponse.status,
          headers: {
            ...Object.fromEntries(responseHeaders.entries()),
            'content-type': backendResponse.headers.get('content-type') || 'text/plain',
          },
        })
      : NextResponse.json(responseData, {
          status: backendResponse.status,
          headers: responseHeaders,
        });

  if (service === 'auth') {
    if (clearAuth) applyAuthCookies(response, { clear: true });
    else applyAuthCookies(response, { refreshToken: nextRefreshToken });
  }

  return response;
}
