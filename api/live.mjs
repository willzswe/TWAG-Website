import { channelId, channelPage, channelVideos, publicData } from '../lib/youtube.mjs';

function broadcast(html) {
  const player = publicData(html, 'ytInitialPlayerResponse');
  const video = player?.videoDetails;
  const details = player?.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
  if (video?.channelId === channelId && (details?.isLiveNow ?? video.isLive) === true) {
    return { id: video.videoId, title: video.title, live: true };
  }

  let replay;
  for (const { id, title, live } of channelVideos(html, 'Live')) {
    if (live) return { id, title, live };
    replay ??= { id, title, live };
  }
  return replay;
}

export async function GET() {
  try {
    const stream = broadcast(await channelPage('live'));
    if (!/^[\w-]{11}$/.test(stream?.id || '') || !stream.title) {
      throw new Error('No verified broadcast found');
    }
    return Response.json(stream, { headers: { 'Cache-Control': 'public, max-age=10, s-maxage=45' } });
  } catch (error) {
    console.warn('YouTube status unavailable:', error.message);
    return Response.json(null, { status: 503, headers: { 'Cache-Control': 'public, max-age=10' } });
  }
}
