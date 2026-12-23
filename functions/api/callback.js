/**
 * Cloudflare Pages Function — GitHub OAuth Callback (/api/callback)
 *
 * Exchanges the authorization code for an access token server-side and returns
 * the standard Sveltia CMS / Decap CMS postMessage handoff page.
 * Secrets are never exposed to frontend JavaScript.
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

export async function onRequestGet(context) {
  const { request, env } = context;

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
        'User-Agent': 'sveltia-cms-cloudflare-pages-oauth',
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
