function initLiveLink() {
  const copy = document.getElementById('copy-live');
  const channel = document.getElementById('live-channel');
  const label = copy.querySelector('span');
  let reset;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(channel.href);
      label.textContent = 'Copied!';
      clearTimeout(reset);
      reset = setTimeout(() => { label.textContent = 'Copy link'; }, 2500);
    } catch {
      window.prompt('Copy the broadcast link', channel.href);
    }
  });
}

function initBroadcast() {
  const card = document.getElementById('live-channel');
  const youtube = document.getElementById('watch-youtube');
  const copy = document.getElementById('copy-live');
  const image = card.querySelector('img');
  const title = document.getElementById('replay-title');
  const status = document.getElementById('broadcast-status');
  const liveUrl = youtube.href;
  const original = { id: new URL(card.href).searchParams.get('v'), title: title.textContent, live: false };
  let replay = original;
  let current = original;
  let pending = false;
  let lastSuccess = 0;

  function show(stream) {
    if (stream.id === current.id && stream.live === current.live && stream.title === current.title) return;
    const url = 'https://www.youtube.com/watch?v=' + stream.id;
    youtube.href = stream.live ? url : liveUrl;
    card.href = url;
    card.classList.toggle('broadcast-updated', stream !== original);
    status.textContent = stream.live ? 'Live now' : 'Service replay';
    title.textContent = stream.title;
    copy.setAttribute('aria-label', stream.live ? 'Copy link to the live stream' : 'Copy link to the service replay');

    if (current.id !== stream.id) {
      const base = 'https://i.ytimg.com/vi/' + stream.id + '/';
      image.onerror = () => {
        image.onerror = () => {
          image.onerror = null;
          image.src = 'images/hero/hero-worship.jpg';
        };
        image.src = base + 'hqdefault.jpg';
      };
      image.src = base + 'maxresdefault.jpg';
    }
    current = stream;
  }

  async function refresh() {
    if (pending || document.hidden) return;
    pending = true;
    try {
      const response = await fetch('/api/live', { signal: AbortSignal.timeout(18000) });
      if (!response.ok) throw new Error('Broadcast unavailable');
      const stream = await response.json();
      if (!/^[\w-]{11}$/.test(stream?.id || '') || typeof stream.live !== 'boolean' || !stream.title) {
        throw new Error('Invalid broadcast');
      }
      lastSuccess = Date.now();
      // Keep the church's custom title and speaker only on the original replay.
      if (!stream.live) replay = stream.id === original.id ? original : stream;
      show(stream.live ? stream : replay);
    } catch {
      // Keep the last replay available on static hosts and during YouTube outages.
      if (current.live && Date.now() - lastSuccess >= 120000) show(replay);
    } finally {
      pending = false;
    }
  }

  if (location.protocol !== 'file:') {
    refresh();
    setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initLiveLink();
  initBroadcast();
});

// Ghana observes GMT year-round. Keep the schedule independent of the visitor's clock zone.
function sundayService(now) {
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() + (7 - start.getUTCDay()) % 7);
  start.setUTCHours(8, 30, 0, 0);
  const duration = 3.5 * 60 * 60 * 1000;
  if (now >= start.getTime() + duration) {
    start.setUTCDate(start.getUTCDate() + 7);
  }
  return { start, end: new Date(start.getTime() + duration), inProgress: now >= start };
}

function serviceCalendarUrl(start, end) {
  const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const event = new URL('https://calendar.google.com/calendar/r/eventedit');
  event.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Sunday Service at True Worshippers A/G',
    dates: stamp(start) + '/' + stamp(end),
    stz: 'Africa/Accra',
    etz: 'Africa/Accra',
    location: 'Main Sanctuary, Old Tafo-Abono, Kumasi, Ghana',
    details: 'Watch online at https://www.youtube.com/@trueworshippersag/live'
  });
  // Keep the event intact through sign-in instead of redirecting to Google's product page.
  const google = new URL('https://accounts.google.com/AccountChooser');
  google.searchParams.set('continue', event.href);
  return google.href;
}

// Keep one readable value per time unit and animate only the digits that change.
function createFlipPair(value) {
  value.classList.add('sr-only');
  const cards = Array.from({length: 2}, () => {
    const card = document.createElement('span');
    card.className = 'flip-card';
    card.setAttribute('aria-hidden', 'true');
    value.parentElement.append(card);
    return card;
  });

  return (number, animate) => {
    const next = String(number).padStart(2, '0');
    if (value.textContent !== next) value.textContent = next;
    cards.forEach((card, i) => {
      const previous = card.dataset.digit;
      if (previous === next[i] && animate) return;
      card.replaceChildren();
      card.dataset.digit = next[i];
      if (!animate || previous === undefined || previous === next[i]) return;

      // The old lower half stays in place until the new one folds over it.
      const base = document.createElement('span');
      base.className = 'flip-half';
      base.dataset.digit = previous;
      const outgoing = base.cloneNode();
      outgoing.classList.add('flip-out');
      const incoming = base.cloneNode();
      incoming.classList.add('flip-in');
      incoming.dataset.digit = next[i];
      incoming.addEventListener('animationend', () => card.replaceChildren(), {once: true});
      card.append(base, outgoing, incoming);
    });
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const timer = document.getElementById('service-timer');
  if (!timer) return;

  const heading = document.getElementById('service-heading');
  const date = document.getElementById('service-date');
  const calendar = document.getElementById('service-calendar');
  const pairs = Array.from(timer.querySelectorAll('.service-digit > span'), createFlipPair);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previousSeconds;
  const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' });

  let wasInProgress;

  function updateCountdown() {
    const now = new Date();
    const { start, end, inProgress } = sundayService(now);
    if (date.dateTime !== start.toISOString()) {
      date.dateTime = start.toISOString();
      date.textContent = dateFormat.format(start);
      calendar.href = serviceCalendarUrl(start, end);
    }

    if (wasInProgress !== inProgress) {
      heading.textContent = inProgress ? 'Sunday Service in Progress' : 'Sunday Service Countdown';
      wasInProgress = inProgress;
      timer.hidden = inProgress;
      calendar.hidden = inProgress;
    }
    if (inProgress) return;

    const seconds = Math.ceil((start - now) / 1000);
    const values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60
    ];
    const animate = !document.hidden && !reducedMotion.matches && previousSeconds === seconds + 1;
    pairs.forEach((update, i) => update(values[i], animate));
    previousSeconds = seconds;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
  document.addEventListener('visibilitychange', updateCountdown);
});
