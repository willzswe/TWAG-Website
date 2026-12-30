import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../api/live.mjs';
import { GET as messages } from '../api/messages.mjs';

const channelId = 'UCsJ4nAgbyJ1RnhOP8MQ8vUg';
const title = 'Sunday service';

async function check(t, data, name = 'ytInitialData', handler = GET) {
  t.mock.method(globalThis, 'fetch', async () =>
    new Response('<script>var ' + name + ' = ' + JSON.stringify(data) + ';</script>'));
  const response = await handler();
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

test('messages return the newest three distinct regular uploads in channel order', async t => {
  const page = listing(['scheduled01', 'Upcoming'], ['broadcast01', 'LIVE'],
    ['recording03', '31:15'], ['recording03', '31:15'], ['bad-id', '10:05'],
    ['recording02', '2:05'], ['recording01', '1:05:56'], ['recording00', '18:00']);
  page.contents.twoColumnBrowseResultsRenderer.tabs[0].tabRenderer.title = 'Videos';
  assert.deepEqual(await check(t, page, 'ytInitialData', messages), [
    { id: 'recording03', title, duration: '31:15' },
    { id: 'recording02', title, duration: '2:05' },
    { id: 'recording01', title, duration: '1:05:56' }
  ]);
});

test('messages reject the Live tab even when it has recordings', async t => {
  assert.deepEqual(await check(t, listing(['recording01', '35:00']), 'ytInitialData', messages), []);
});

test('messages return an unavailable response on upstream failure', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 503 }));
  const response = await messages();
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), []);
});
