import { channelPage, channelVideos } from '../lib/youtube.mjs';

export async function GET() {
  try {
    const page = await channelPage('videos');
    const uploads = [];
    for (const { id, title, duration, live } of channelVideos(page, 'Videos')) {
      if (live) continue;
      uploads.push({ id, title, duration });
      if (uploads.length === 3) break;
    }
    if (!uploads.length) throw new Error('No verified public uploads');
    return Response.json(uploads, { headers: { 'Cache-Control': 'public, max-age=15, s-maxage=60' } });
  } catch (error) {
    console.warn('YouTube uploads unavailable:', error.message);
    return Response.json([], { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
