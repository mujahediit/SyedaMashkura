/**
 * Cloudflare Worker — Static Assets + GitHub OAuth Proxy for Sveltia CMS
 *
 * Routes:
 *   GET /api/auth      -> Initiates GitHub OAuth flow
 *   GET /api/callback  -> Exchanges OAuth code for token server-side
 *   *                  -> Serves static website from ./dist via env.ASSETS
 *
 * Required Cloudflare Worker Secrets / Environment Variables:
 *   GITHUB_CLIENT_ID
 *   GITHUB_CLIENT_SECRET
 */

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function renderHandoffHtml(status, content) {
  const payload = JSON.stringify(content).replace(/</g, '\\u003c');
  const message = `authorization:github:${status}:${payload}`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Authenticating…</title>
  </head>
  <body>
    <p style="font-family: system-ui, sans-serif; padding: 1.5rem; color: #202522;">
      Completing sign-in… You may close this window if it does not close automatically.
    </p>
    <script>
      (function () {
        function receiveMessage(e) {
          window.opener.postMessage(${JSON.stringify(message)}, e.origin);
          window.removeEventListener('message', receiveMessage, false);
          window.close();
        }
        window.addEventListener('message', receiveMessage, false);
        if (window.opener) {
          window.opener.postMessage('authorizing:github', '*');
        }
      })();
    </script>
  </body>
</html>`;
}

function handleAuth(request, env) {
  if (!env.GITHUB_CLIENT_ID) {
    return new Response('Missing GITHUB_CLIENT_ID environment variable on Cloudflare Worker.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const url = new URL(request.url);
  const scope = url.searchParams.get('scope') || 'repo,user';
  const state = crypto.randomUUID();
  const redirectUri = `${url.origin}/api/callback`;

  const githubAuthUrl = new URL('https://github.com/login/oauth/authorize');
  githubAuthUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  githubAuthUrl.searchParams.set('redirect_uri', redirectUri);
  githubAuthUrl.searchParams.set('scope', scope);
  githubAuthUrl.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: githubAuthUrl.toString(),
      'Set-Cookie': `cms_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/callback; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  });
}

async function handleCallback(request, env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return new Response(
      renderHandoffHtml('error', { message: 'GitHub OAuth environment variables are not configured.' }),
      { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const oauthError = url.searchParams.get('error');

  if (oauthError) {
    return new Response(
      renderHandoffHtml('error', { message: url.searchParams.get('error_description') || oauthError }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
    );
  }

  const cookies = parseCookies(request.headers.get('Cookie'));
  if (!code || !state || cookies.cms_oauth_state !== state) {
    return new Response(
      renderHandoffHtml('error', { message: 'Invalid OAuth state or missing authorization code.' }),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'sveltia-cms-cloudflare-worker-oauth',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || tokenData.error || !tokenData.access_token) {
      return new Response(
        renderHandoffHtml('error', {
          message: tokenData.error_description || tokenData.error || 'Failed to exchange OAuth token.',
        }),
        { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
      );
    }

    return new Response(
      renderHandoffHtml('success', { token: tokenData.access_token, provider: 'github' }),
      {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Set-Cookie': 'cms_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/callback; Max-Age=0',
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    return new Response(
      renderHandoffHtml('error', { message: err instanceof Error ? err.message : 'OAuth exchange failed.' }),
      { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/auth' && request.method === 'GET') {
      return handleAuth(request, env);
    }

    if (url.pathname === '/api/callback' && request.method === 'GET') {
      return handleCallback(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
