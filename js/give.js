// The account cards are the source for both the clipboard and the preview.
const form = document.getElementById('giving-form');
const amount = document.getElementById('custom-amount');
const presets = [...form.querySelectorAll('.preset-btn')];
const dialog = document.getElementById('giving-modal');
const currency = new Intl.NumberFormat('en-GH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function selectNumber(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

document.querySelectorAll('[data-copy]').forEach(button => {
  const target = document.getElementById(button.dataset.copy);
  const icon = button.querySelector('i');
  const label = button.querySelector('span');
  const originalLabel = label.textContent;
  const status = button.closest('section, dialog').querySelector('[role="status"]');
  let timer;

  function resetCopy() {
    clearTimeout(timer);
    label.textContent = originalLabel;
    if (icon) icon.className = 'fa-regular fa-copy';
    status.textContent = '';
    status.classList.add('sr-only');
  }

  if (dialog.contains(button)) dialog.addEventListener('close', resetCopy);
  button.addEventListener('click', async () => {
    resetCopy();
    const digits = target.textContent.replace(/\s/g, '');
    try {
      await navigator.clipboard.writeText(digits);
    } catch {
      selectNumber(target);
      status.textContent = 'Copy unavailable. Copy the highlighted number manually.';
      status.classList.remove('sr-only');
      return;
    }
    label.textContent = 'Copied';
    if (icon) icon.className = 'fa-solid fa-check';
    status.textContent = 'Number copied.';
    timer = setTimeout(resetCopy, 2000);
  });
});

function syncPresets() {
  const selected = presets.find(button => Number(button.value) === amount.valueAsNumber);
  presets.forEach(button => {
    button.setAttribute('aria-pressed', String(selected ? selected === button : button.value === 'other'));
  });
}

presets.forEach(button => button.addEventListener('click', () => {
  const custom = button.value === 'other';
  amount.value = custom ? '' : button.value;
  syncPresets();
  if (custom) amount.focus();
}));
amount.addEventListener('input', syncPresets);
window.addEventListener('pageshow', syncPresets);

// Reveal an invalid optional field even when the details have been collapsed.
form.addEventListener('invalid', event => {
  const group = event.target.closest('details');
  if (group) group.open = true;
}, true);

function showField(id, value) {
  const field = document.getElementById(id);
  field.textContent = value;
  if (field.tagName === 'DD') field.parentElement.hidden = !value;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const method = form.elements.method.value;
  const card = document.getElementById(method);
  const isMomo = method === 'momo';
  showField('modal-summary-amount', 'GH₵' + currency.format(amount.valueAsNumber));
  showField('summary-method', card.querySelector('h3').textContent);
  showField('summary-recipient', card.querySelector('.recipient').textContent);
  showField('summary-detail-label', isMomo ? 'Network' : 'Branch');
  showField('summary-detail', card.querySelector('.provider-info').textContent);
  showField('summary-number-label', isMomo ? 'MoMo number' : 'Account number');
  showField('summary-number', card.querySelector('.account-number').textContent);
  showField('modal-summary-category', document.getElementById('giving-category').value);
  showField('modal-summary-name', document.getElementById('full-name').value.trim());
  showField('modal-summary-email', document.getElementById('email-address').value.trim());
  showField('summary-instructions', isMomo
    ? 'Open MTN MoMo and enter the number, amount and reference above. Check the recipient before confirming. No money has been sent yet.'
    : 'Choose Ecobank Ghana in your banking app. Enter the account number, amount and reference above. Check the recipient before confirming. No money has been sent yet.');
  dialog.showModal();
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
