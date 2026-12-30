import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../api/live.mjs';

const channelId = 'UCsJ4nAgbyJ1RnhOP8MQ8vUg';
const title = 'Sunday service';

async function check(t, data, name = 'ytInitialData') {
  t.mock.method(globalThis, 'fetch', async () =>
    new Response('<script>var ' + name + ' = ' + JSON.stringify(data) + ';</script>'));
  const response = await GET();
  return response.json();
}

function listing(...items) {
  const contents = items.map(([contentId, text]) => {
    const badgeStyle = 'THUMBNAIL_OVERLAY_BADGE_STYLE_' + (text === 'LIVE' ? 'LIVE' : 'DEFAULT');
    const badges = [{ thumbnailBadgeViewModel: { text, badgeStyle } }];
    const overlays = [{ thumbnailBottomOverlayViewModel: { badges } }];
    const lockupViewModel = {
      contentId, contentImage: { thumbnailViewModel: { overlays } },
      metadata: { lockupMetadataViewModel: { title: { content: title } } }
    };
    return { richItemRenderer: { content: { lockupViewModel } } };
  });
  const tabRenderer = { title: 'Live', selected: true, content: { richGridRenderer: { contents } } };
  return {
    metadata: { channelMetadataRenderer: { externalId: channelId } },
    contents: { twoColumnBrowseResultsRenderer: { tabs: [{ tabRenderer }] } }
  };
}

test('returns the active channel player', async t => {
  const videoDetails = { channelId, title, videoId: 'broadcast01', isLive: true };
  assert.deepEqual(await check(t, { videoDetails }, 'ytInitialPlayerResponse'),
    { id: 'broadcast01', title, live: true });
});

test('ignores scheduled videos and prefers live over completed streams', async t => {
  const page = listing(['scheduled01', 'Upcoming'], ['recording01', '1:20:34'], ['broadcast01', 'LIVE']);
  assert.deepEqual(await check(t, page), { id: 'broadcast01', title, live: true });
});

test('returns the newest completed service when offline', async t => {
  const page = listing(['scheduled01', 'Upcoming'], ['recording01', '59:52'], ['recording02', '1:10:25']);
  assert.deepEqual(await check(t, page), { id: 'recording01', title, live: false });
});

test('rejects another channel even when it is broadcasting', async t => {
  const videoDetails = { channelId: 'other', title, videoId: 'broadcast01', isLive: true };
  assert.equal(await check(t, { videoDetails }, 'ytInitialPlayerResponse'), null);
});
