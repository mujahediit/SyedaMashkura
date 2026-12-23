/**
 * Cloudflare Pages Function — GitHub OAuth Initiation (/api/auth)
 *
 * Required Cloudflare Pages Environment Variables (Encrypted):
 *   GITHUB_CLIENT_ID
 *   GITHUB_CLIENT_SECRET
 */

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return new Response('Missing GITHUB_CLIENT_ID environment variable on Cloudflare Pages.', {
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
