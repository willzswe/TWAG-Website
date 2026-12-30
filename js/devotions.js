// Full-length audio enclosures from https://anchor.fm/s/f0b9d7a0/podcast/rss
// Spotify ID, title, date or speaker, running time, public audio URL.
const episodes = [
  ['0NUph0HZfafFyORsue02EM', 'Isaiah 42:6–7', '22 June 2026', '3:46', 'https://anchor.fm/s/f0b9d7a0/podcast/play/121829017/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-5-22%2F426607116-44100-2-97577815f43fa.m4a'],
  ['1pftpo4VBjZ3ILspej3JyG', 'Psalm 85:12', '15 June 2026', '3:48', 'https://anchor.fm/s/f0b9d7a0/podcast/play/121502962/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-5-15%2F426173172-44100-2-622259cac06f5.m4a'],
  ['5KjMNDePXl8Nhq9TEj55TY', 'Hebrews 12:1–2', '8 June 2026', '4:39', 'https://anchor.fm/s/f0b9d7a0/podcast/play/121181498/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-5-8%2F425743388-44100-2-c5469e6642b7b.m4a'],
  ['2WkqDgfav0TnZYwXmJ0wn9', 'Psalm 143:1', '1 June 2026', '4:50', 'https://anchor.fm/s/f0b9d7a0/podcast/play/120833262/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-5-1%2F425277666-44100-2-9ed6291788a39.m4a'],
  ['2W5W2fKFXWy5jw4SerG2Zr', 'Psalm 84:10', '25 May 2026', '4:53', 'https://anchor.fm/s/f0b9d7a0/podcast/play/120505221/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-4-25%2F424839755-44100-2-eda657ef8892e.m4a'],
  ['2yt6Kqk26zTflPZfO8QOhk', 'Psalm 103:4', '18 May 2026', '4:06', 'https://anchor.fm/s/f0b9d7a0/podcast/play/120162114/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-4-18%2F424382693-44100-2-6d5f708dbdd0b.m4a'],
  ['3jNXXhnlY5oRDF4k5vnjw0', 'Romans 16:20', '11 May 2026', '4:38', 'https://anchor.fm/s/f0b9d7a0/podcast/play/119810193/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-4-11%2F423911941-44100-2-37b089930ed4c.m4a'],
  ['0VktEsQcBkPdoaC66yUF1E', 'Joel 2:19', '4 May 2026', '4:51', 'https://anchor.fm/s/f0b9d7a0/podcast/play/119451682/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-4-4%2F423422277-44100-2-89c76bec4d3f8.m4a'],
  ['6c9p8Ri0M40YkHCfWlJCHY', 'Revelation 22:21', '20 April 2026', '4:12', 'https://anchor.fm/s/f0b9d7a0/podcast/play/119256659/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-3-29%2F423157816-44100-2-f85ea25d8d7ff.m4a'],
  ['3TdnWI8KDpemubjQBNa0KB', 'Deuteronomy 8:18', '13 April 2026', '4:49', 'https://anchor.fm/s/f0b9d7a0/podcast/play/119256139/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-3-29%2F423156957-44100-2-39b6084687b12.m4a'],
  ['0SYXUR8KiHDqdKY4eKwLho', 'Hebrews 7:24–25', '6 April 2026', '4:26', 'https://anchor.fm/s/f0b9d7a0/podcast/play/119256016/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-3-29%2F423156803-44100-2-09de566fbe804.m4a'],
  ['6wB05vGgUPgHRuUynv9m5l', 'Why We Should Send the Light to Those in Darkness', 'Sermon · Rev. Moses Kwame Obeng Pinkrah', '54:27', 'https://anchor.fm/s/f0b9d7a0/podcast/play/81614179/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2024-0-22%2Fded41ac5-e79a-54cc-dd2c-265627476b49.mp3']
];

const list = document.getElementById('episode-list');
const filter = document.getElementById('episode-filter');
const more = document.getElementById('more-episodes');
const link = document.getElementById('episode-link');
const share = document.getElementById('share-modal');
const shareInput = document.getElementById('share-link-input');
let selected = episodes[0];
let expanded = false;

const audio = document.getElementById('episode-audio');
const playButton = document.getElementById('episode-play');
const playbackHint = document.getElementById('playback-hint');
const progress = document.getElementById('episode-progress');
const speed = document.getElementById('episode-speed');
const mute = document.getElementById('mute-episode');

function timeLabel(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function showTime() {
  const [minutes, seconds] = selected[3].split(':').map(Number);
  const length = Number.isFinite(audio.duration) ? audio.duration : minutes * 60 + seconds;
  progress.max = Math.ceil(length);
  progress.value = Math.floor(audio.currentTime);
  progress.setAttribute('aria-valuetext', timeLabel(audio.currentTime) + ' of ' + timeLabel(length));
  document.getElementById('elapsed').textContent = timeLabel(audio.currentTime);
  document.getElementById('duration').textContent = timeLabel(length);
}

function showPlayState() {
  const playing = !audio.paused;
  playButton.setAttribute('aria-label', playing ? 'Pause episode' : 'Play episode');
  playButton.firstElementChild.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
  for (const row of list.querySelectorAll('button')) {
    const current = row.dataset.id === selected[0];
    row.setAttribute('aria-current', String(current));
    row.querySelector('i').className = current && playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    row.setAttribute('aria-label', (current && playing ? 'Pause ' : 'Play ') + row.dataset.label);
  }
}

function playbackError() {
  playbackHint.textContent = 'Audio couldn’t load. Try again or open this episode on Spotify.';
}

function playEpisode() {
  if (audio.error) audio.load();
  audio.playbackRate = Number(speed.value);
  audio.play().catch(error => {
    if (error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') playbackHint.textContent = 'Press Play to listen.';
    else playbackError();
  });
}

function togglePlayback() {
  if (audio.paused) playEpisode();
  else audio.pause();
}

function chooseEpisode(episode) {
  if (selected === episode) {
    togglePlayback();
  } else {
    selected = episode;
    const [id, title, info, , source] = episode;
    audio.src = source;
    audio.setAttribute('aria-label', title);
    document.getElementById('episode-kind').textContent = info.startsWith('Sermon') ? 'Guest sermon' : 'Monday devotion';
    document.getElementById('episode-title').textContent = title;
    document.getElementById('episode-meta').textContent = info;
    link.href = 'https://open.spotify.com/episode/' + id;
    resetCopy();
    showTime();
    playEpisode();
  }
  if (window.innerWidth < 1024) {
    document.getElementById('selected-episode').scrollIntoView({block:'start'});
    playButton.focus({preventScroll: true});
  }
}

audio.addEventListener('timeupdate', showTime);
audio.addEventListener('loadedmetadata', showTime);
audio.addEventListener('play', showPlayState);
audio.addEventListener('pause', () => {
  showPlayState();
  if (!audio.error) playbackHint.textContent = '';
});
audio.addEventListener('waiting', () => {
  if (!audio.paused) playbackHint.textContent = 'Loading episode…';
});
audio.addEventListener('playing', () => { playbackHint.textContent = ''; });
audio.addEventListener('error', playbackError);
playButton.addEventListener('click', togglePlayback);
progress.addEventListener('input', () => { audio.currentTime = Number(progress.value); });
document.getElementById('rewind').addEventListener('click', () => {
  audio.currentTime = Math.max(0, audio.currentTime - 15);
});
document.getElementById('forward').addEventListener('click', () => {
  audio.currentTime = Math.min(Number(progress.max), audio.currentTime + 15);
});
speed.addEventListener('change', () => { audio.playbackRate = Number(speed.value); });
mute.addEventListener('click', () => {
  audio.muted = !audio.muted;
  mute.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
  mute.firstElementChild.className = audio.muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
});
document.getElementById('message-player').addEventListener('beforetoggle', event => {
  if (event.newState === 'open') audio.pause();
});
audio.controls = false;
audio.hidden = true;
document.getElementById('audio-controls').hidden = false;
showTime();

function renderEpisodes() {
  const matches = episodes.filter(episode => episode[2].includes(filter.value));
  more.hidden = matches.length <= 5;
  more.textContent = expanded ? 'Show fewer episodes' : 'Show all ' + matches.length + ' episodes';
  more.setAttribute('aria-expanded', String(expanded));
  list.replaceChildren();
  for (const episode of matches.slice(0, expanded ? matches.length : 5)) {
    const [id, title, info, duration] = episode;
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.className = 'episode-row';
    button.dataset.id = id;
    button.dataset.label = title + ', ' + info + ', ' + duration;
    button.setAttribute('aria-controls', 'selected-episode');
    button.innerHTML = `
      <span class="episode-icon" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
      <span><strong class="block text-base sm:text-lg font-semibold">${title}</strong>
      <span class="block mt-1 text-muted text-sm font-inter">${info}</span></span>
      <span class="text-sm font-medium tabular-nums">${duration}</span>`;
    button.addEventListener('click', () => chooseEpisode(episode));
    item.append(button);
    list.append(item);
  }
  showPlayState();
}

filter.addEventListener('change', () => {
  expanded = false;
  renderEpisodes();
});
more.addEventListener('click', () => {
  expanded = !expanded;
  renderEpisodes();
  if (expanded) list.children[5].firstElementChild.focus();
  else document.getElementById('episode-library').scrollIntoView({block: 'start'});
});
renderEpisodes();

function openSharing() {
  const title = selected[1];
  const url = encodeURIComponent(link.href);
  const message = encodeURIComponent('Listen to ' + title + ' from True Worshippers A/G');
  document.getElementById('share-name').textContent = title;
  document.getElementById('share-whatsapp').href = 'https://wa.me/?text=' + message + '%20' + url;
  document.getElementById('share-facebook-f').href = 'https://www.facebook.com/sharer/sharer.php?u=' + url;
  document.getElementById('share-x-twitter').href = 'https://twitter.com/intent/tweet?text=' + message + '&url=' + url;
  document.getElementById('share-envelope').href = 'mailto:?subject=' + message + '&body=' + url;
  shareInput.value = link.href;
  if (!share.open) share.showModal();
}

const copyButtons = document.querySelectorAll('[data-copy-episode]');
let copyTimer;
function resetCopy() {
  clearTimeout(copyTimer);
  copyButtons.forEach(button => { button.querySelector('span').textContent = 'Copy link'; });
}
copyButtons.forEach(button => button.addEventListener('click', async () => {
  resetCopy();
  try {
    await navigator.clipboard.writeText(link.href);
    button.querySelector('span').textContent = 'Copied!';
    copyTimer = setTimeout(resetCopy, 2000);
  } catch {
    openSharing();
    shareInput.select();
  }
}));
document.getElementById('share-episode').addEventListener('click', openSharing);
shareInput.addEventListener('click', () => shareInput.select());
share.addEventListener('click', event => { if (event.target === share) share.close(); });
