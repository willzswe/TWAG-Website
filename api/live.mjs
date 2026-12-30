// YouTube serves an active player at /live, or the channel's Streams tab when offline.
const channelId = 'UCsJ4nAgbyJ1RnhOP8MQ8vUg';
const channelUrl = 'https://www.youtube.com/@trueworshippersag/live';

function publicData(html, name) {
  const marker = 'var ' + name + ' = ';
  const index = html.indexOf(marker);
  if (index === -1) return null;
  const start = index + marker.length;
  const end = html.indexOf(';</script>', start);
  return end === -1 ? null : JSON.parse(html.slice(start, end));
}

function broadcast(html) {
  const player = publicData(html, 'ytInitialPlayerResponse');
  const video = player?.videoDetails;
  const details = player?.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
  if (video?.channelId === channelId && (details?.isLiveNow ?? video.isLive) === true) {
    return { id: video.videoId, title: video.title, live: true };
  }

  const data = publicData(html, 'ytInitialData');
  if (data?.metadata?.channelMetadataRenderer?.externalId !== channelId) return null;
  const tab = data.contents?.twoColumnBrowseResultsRenderer?.tabs
    ?.find(item => item.tabRenderer?.selected)?.tabRenderer;
  if (tab?.title !== 'Live') return null;

  let replay;
  for (const item of tab.content?.richGridRenderer?.contents || []) {
    const model = item.richItemRenderer?.content?.lockupViewModel;
    if (!model) continue;
    const id = model.contentId;
    const title = model.metadata?.lockupMetadataViewModel?.title?.content;
    const overlays = model.contentImage?.thumbnailViewModel?.overlays || [];
    for (const overlay of overlays) {
      for (const badge of overlay.thumbnailBottomOverlayViewModel?.badges || []) {
        const status = badge.thumbnailBadgeViewModel;
        if (status?.badgeStyle === 'THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE') {
          return { id, title, live: true };
        }
        // Only completed broadcasts have a duration. Skip scheduled streams.
        if (!replay && /^\d+(:\d{2}){1,2}$/.test(status?.text)) replay = { id, title, live: false };
      }
    }
  }
  return replay;
}

export async function GET() {
  try {
    const response = await fetch(channelUrl, {
      headers: { 'Accept-Language': 'en-US' },
      signal: AbortSignal.timeout(7500)
    });
    if (!response.ok) throw new Error('Channel returned ' + response.status);
    const stream = broadcast(await response.text());
    if (!/^[\w-]{11}$/.test(stream?.id || '') || !stream.title) {
      throw new Error('No verified broadcast found');
    }
    return Response.json(stream, { headers: { 'Cache-Control': 'public, max-age=10, s-maxage=45' } });
  } catch (error) {
    console.warn('YouTube status unavailable:', error.message);
    return Response.json(null, { status: 503, headers: { 'Cache-Control': 'public, max-age=10' } });
  }
}
