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
      window.prompt('Copy the Sunday broadcast link', channel.href);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLiveLink();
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
  const event = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TWAG//Sunday Service//EN',
    'BEGIN:VEVENT',
    'UID:sunday-' + stamp(start) + '@twag-website.vercel.app',
    'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + stamp(start),
    'DTEND:' + stamp(end),
    'SUMMARY:Sunday Service at True Worshippers A/G',
    'LOCATION:Main Sanctuary\\, Old Tafo-Abono\\, Kumasi\\, Ghana',
    'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(event);
}

document.addEventListener('DOMContentLoaded', () => {
  const timer = document.getElementById('service-timer');
  if (!timer) return;

  const heading = document.getElementById('service-heading');
  const date = document.getElementById('service-date');
  const calendar = document.getElementById('service-calendar');
  const digits = timer.querySelectorAll('.service-digit span');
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
    digits.forEach((digit, i) => {
      const value = String(values[i]).padStart(2, '0');
      if (digit.textContent !== value) digit.textContent = value;
    });
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
  document.addEventListener('visibilitychange', updateCountdown);
});
