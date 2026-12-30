const channelUrl = 'https://www.youtube.com/@trueworshippersag';
export const channelId = 'UCsJ4nAgbyJ1RnhOP8MQ8vUg';

export async function channelPage(tab) {
  const response = await fetch(channelUrl + '/' + tab, {
    headers: { 'Accept-Language': 'en-US' },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error('Channel returned ' + response.status);
  return response.text();
}

export function publicData(html, name) {
  const marker = 'var ' + name + ' = ';
  const index = html.indexOf(marker);
  if (index === -1) return null;
  const start = index + marker.length;
  const end = html.indexOf(';</script>', start);
  return end === -1 ? null : JSON.parse(html.slice(start, end));
}

// Read only the requested tab on the church's channel, excluding recommendations.
export function* channelVideos(html, tabName) {
  const data = publicData(html, 'ytInitialData');
  if (data?.metadata?.channelMetadataRenderer?.externalId !== channelId) return;
  const tab = data.contents?.twoColumnBrowseResultsRenderer?.tabs
    ?.find(item => item.tabRenderer?.selected)?.tabRenderer;
  if (tab?.title !== tabName) return;

  const seen = new Set();
  for (const item of tab.content?.richGridRenderer?.contents || []) {
    const model = item.richItemRenderer?.content?.lockupViewModel;
    const id = model?.contentId;
    const title = model?.metadata?.lockupMetadataViewModel?.title?.content?.trim();
    if (!/^[\w-]{11}$/.test(id || '') || seen.has(id) || !title) continue;
    seen.add(id);

    const badges = (model.contentImage?.thumbnailViewModel?.overlays || [])
      .flatMap(overlay => overlay.thumbnailBottomOverlayViewModel?.badges || [])
      .map(badge => badge.thumbnailBadgeViewModel);
    const live = badges.some(badge => badge?.badgeStyle === 'THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE');
    const duration = badges.find(badge => /^\d+(:\d{2}){1,2}$/.test(badge?.text))?.text;
    // Upcoming broadcasts and premieres lack a playable duration.
    if (live || duration) yield { id, title, live, duration };
  }
}
