const form = document.getElementById('contact-form');
const statusLine = document.getElementById('contact-status');
const recipient = document.getElementById('office-email').href;
const message = form.elements.message;

function readDraft() {
  const data = new FormData(form);
  const phone = data.get('phone-number').trim();
  const body = [
    data.get('message').trim(),
    '',
    data.get('full-name').trim(),
    data.get('email-address').trim()
  ];
  if (phone) body.push(phone);
  return { subject: data.get('enquiry-type'), body: body.join('\r\n') };
}

message.addEventListener('input', () => {
  message.setCustomValidity(message.value.trim() ? '' : 'Please enter your message.');
});
form.addEventListener('input', () => { statusLine.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const { subject, body } = readDraft();
  statusLine.textContent = 'If your email app didn’t open, contact us at ' + recipient.slice(7) + '.';
  window.location.href = recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});

form.querySelector('[type="submit"]').disabled = false;
