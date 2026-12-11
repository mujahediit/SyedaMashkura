/**
 * Server-side / build-time YouTube Data API v3 sync helper.
 *
 * Usage:
 *   YOUTUBE_API_KEY="your_key" node scripts/sync-youtube.mjs
 *
 * IMPORTANT: Never expose YOUTUBE_API_KEY in frontend code or prefix with VITE_.
 */

const apiKey = process.env.YOUTUBE_API_KEY;
const channelId = process.env.YOUTUBE_CHANNEL_ID || 'UCeXBYrQGLxazNsuPv_4rkMQ';

if (!apiKey) {
  console.error('Missing YOUTUBE_API_KEY environment variable.');
  console.error('Set YOUTUBE_API_KEY in your shell or .env (without VITE_ prefix) and re-run.');
  process.exit(1);
}

async function fetchAllPlaylists() {
  const items = [];
  let pageToken = '';

  do {
    const url = new URL('https://www.googleapis.com/youtube/v3/playlists');
    url.searchParams.set('part', 'snippet,contentDetails');
    url.searchParams.set('channelId', channelId);
    url.searchParams.set('maxResults', '50');
    url.searchParams.set('key', apiKey);
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`YouTube API error ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    items.push(...(data.items || []));
    pageToken = data.nextPageToken || '';
  } while (pageToken);

  console.log(`Discovered ${items.length} public playlists for channel ${channelId}:\n`);
  for (const pl of items) {
    const thumb =
      pl.snippet?.thumbnails?.high?.url ||
      pl.snippet?.thumbnails?.medium?.url ||
      pl.snippet?.thumbnails?.default?.url ||
      '';
    console.log(
      JSON.stringify({
        playlistId: pl.id,
        title: pl.snippet?.title,
        description: pl.snippet?.description,
        videoCount: pl.contentDetails?.itemCount ?? 0,
        image: thumb,
        externalUrl: `https://www.youtube.com/playlist?list=${pl.id}`,
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${pl.id}`,
      }),
    );
  }
}

fetchAllPlaylists().catch((err) => {
  console.error(err);
  process.exit(1);
});
