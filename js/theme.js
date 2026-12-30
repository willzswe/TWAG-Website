// Load the large church film only when someone chooses to watch it.
const filmDialog = document.getElementById('theme-film');
const filmLink = document.getElementById('theme-play');
const film = document.getElementById('church-video-player');

if (filmDialog.showModal) {
  filmLink.setAttribute('aria-haspopup', 'dialog');
  filmLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    filmDialog.showModal();
    if (!film.src) film.src = filmLink.href;
    film.play().catch(() => { /* Native controls remain available. */ });
  });
  filmDialog.addEventListener('click', event => {
    if (event.target === filmDialog) filmDialog.close();
  });
  filmDialog.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
  });
}

// Open the 2026 theme poster in a modal dialog instead of a new tab.
const posterDialog = document.getElementById('theme-poster-dialog');
const posterImage = document.getElementById('theme-poster-image');
const posterTriggers = document.querySelectorAll('[data-poster-trigger]');

if (posterDialog?.showModal && posterImage) {
  posterTriggers.forEach(trigger => {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!posterImage.src) posterImage.src = trigger.href;
      posterDialog.showModal();
    });
  });
  posterDialog.addEventListener('click', event => {
    if (event.target === posterDialog) posterDialog.close();
  });
}
