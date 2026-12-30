// Only mount a player after a visitor chooses a recording.
function initMessagePlayer() {
  const dialog = document.getElementById('message-player');
  const covers = document.querySelectorAll('.message-cover');

  // A local file cannot send the web referrer required by YouTube embeds.
  if (!dialog?.showModal || !['http:', 'https:'].includes(location.protocol)) {
    covers.forEach(link => {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
    return;
  }

  const video = document.getElementById('message-video');
  const title = document.getElementById('message-title');
  const youtube = document.getElementById('message-youtube');
  const status = document.getElementById('player-status');
  let timeout;
  let player;

  function clearPlayer() {
    clearTimeout(timeout);
    player?.destroy();
    player = null;
    video.replaceChildren();
  }

  function play(link) {
    clearPlayer();
    title.textContent = link.querySelector('h3').textContent;
    youtube.href = link.href;
    status.textContent = 'Loading video...';
    dialog.showModal();

    const frame = document.createElement('iframe');
    frame.title = title.textContent;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.className = 'absolute inset-0 w-full h-full border-0';
    const id = new URL(link.href).searchParams.get('v');
    const params = new URLSearchParams({
      autoplay: '1', playsinline: '1', enablejsapi: '1', origin: location.origin
    });
    frame.src = 'https://www.youtube.com/embed/' + id + '?' + params;
    video.append(frame);

    // Keep the native iframe usable even if the optional API script is blocked.
    function report(message) {
      if (frame.parentNode !== video) return;
      clearTimeout(timeout);
      status.textContent = message;
    }
    timeout = setTimeout(() => report('Taking too long? Try the YouTube link.'), 15000);

    function connect() {
      if (frame.parentNode !== video) return;
      player = new YT.Player(frame, {
        events: {
          onReady: () => report(''),
          onStateChange: event => {
            if (event.data === YT.PlayerState.PLAYING) report('');
          },
          onAutoplayBlocked: () => report('Press play in the video to start.'),
          onError: () => report('This video could not play here. Open it on YouTube.')
        }
      });
    }
    if (window.YT?.Player) {
      connect();
    } else {
      window.onYouTubeIframeAPIReady = connect;
      if (!document.getElementById('youtube-api')) {
        const script = document.createElement('script');
        script.id = 'youtube-api';
        script.src = 'https://www.youtube.com/iframe_api';
        document.head.append(script);
      }
    }
  }

  covers.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      play(link);
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', clearPlayer);
}

const churchVideos = [
  { id: '72LOVfPybHs', title: 'Faithful in the Little Things', detail: 'Deacon Kingsley Sarfo’s story', duration: '1:05:56', fallback: 'leadership/board/deacon-kingsley-sarfo.webp' },
  { id: 'zQU6UgnQzb0', thumbnail: 'hq3', title: 'There Is Hope for You', detail: 'Rev. Elvis Kwadwo Sarpong', duration: '25:57', fallback: 'hero/hero-preaching' },
  { id: '9HcWqn_cwYM', thumbnail: 'hq2', title: 'Ways to Send the Light', detail: 'Rev. Elvis Kwadwo Sarpong', duration: '32:09', fallback: 'hero/hero-congregation' }
];

function renderChurchVideos() {
  const gallery = document.querySelector('[data-church-videos]');
  for (const video of churchVideos) {
    const card = document.createElement('a');
    card.className = 'group flex flex-col min-w-0 focus-visible:outline-offset-4 message-cover';
    card.innerHTML = `
      <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-navy">
        <img alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105">
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        <span class="absolute left-3 bottom-3 w-10 h-10 grid place-items-center bg-gold text-navy rounded-full group-hover:bg-white transition-colors">
          <i class="fa-solid fa-play text-sm" aria-hidden="true"></i>
        </span>
        <span class="absolute bottom-3 right-3 bg-black/85 text-white text-xs px-2 py-1 rounded font-inter font-semibold" data-duration></span>
      </div>
      <h3 class="font-bold text-lg leading-snug mt-4"></h3>
      <span class="block mt-1.5 mb-3 font-inter text-sm opacity-80" data-detail></span>
      <span class="mt-auto text-sm font-semibold group-hover:underline underline-offset-4">Play video</span>`;
    updateMessageCard(card, video);
    gallery.append(card);
  }
}

function updateMessageCard(card, video) {
  const { id, title, duration, detail = 'True Worshippers A/G', thumbnail = 'maxresdefault' } = video;
  card.querySelector('h3').textContent = title;
  card.querySelector('[data-duration]').textContent = duration;
  card.querySelector('[data-detail]').textContent = detail;
  const url = 'https://www.youtube.com/watch?v=' + id;
  if (card.href === url) return;
  card.href = url;
  const image = card.querySelector('img');
  const base = 'https://i.ytimg.com/vi/' + id + '/';
  const fallback = video.fallback || 'hero/hero-worship';
  const alternatives = [base + 'hqdefault.jpg', 'images/' + fallback + (fallback.endsWith('.webp') ? '' : '.jpg')];
  image.onerror = () => {
    image.src = alternatives.shift();
    if (!alternatives.length) image.onerror = null;
  };
  image.src = base + thumbnail + '.jpg';
}

function syncChurchVideos() {
  if (location.protocol === 'file:') return;
  const cards = document.querySelectorAll('[data-church-videos] .message-cover');
  // Stop at the existing catalogue so previously removed videos stay out of the gallery.
  const existing = new Set(['PVX0V37u11s', '6-nT6eo5vvA', 'AyH18x_Lf5k', ...churchVideos.map(video => video.id)]);
  let pending = false;

  async function refresh() {
    if (pending || document.hidden) return;
    pending = true;
    try {
      const response = await fetch('/api/messages', { signal: AbortSignal.timeout(18000) });
      if (!response.ok) return;
      const uploads = await response.json();
      if (!Array.isArray(uploads) || !uploads.length) return;
      const recent = [];
      for (const video of uploads) {
        if (!/^[\w-]{11}$/.test(video?.id || '') || typeof video.title !== 'string' ||
            !video.title.trim() || !/^\d+(:\d{2}){1,2}$/.test(video.duration)) return;
        if (existing.has(video.id)) break;
        recent.push(video);
      }
      // Keep Deacon Kingsley Sarfo first. Reuse the links so player events and focus survive refreshes.
      const rotation = [...recent, ...churchVideos.slice(1)];
      updateMessageCard(cards[1], rotation[0]);
      updateMessageCard(cards[2], rotation[1]);
    } catch {
      // Retain the last good selection if YouTube or the site endpoint is unavailable.
    } finally {
      pending = false;
    }
  }

  refresh();
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
}

renderChurchVideos();
initMessagePlayer();
syncChurchVideos();
