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
