const helpForm = document.getElementById('help-form');
const userTypeSelect = document.getElementById('help-user-type');
const businessNameRow = document.getElementById('business-name-row');
const businessNameInput = document.getElementById('help-business-name');
const reasonInput = document.getElementById('help-reason');
const wordCountEl = document.getElementById('help-word-count');
const helpMessage = document.getElementById('help-message');

const MIN_REASON_WORDS = 30;

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function updateBusinessNameVisibility() {
  const isBusiness = userTypeSelect.value === 'Business';
  businessNameRow.hidden = !isBusiness;
  businessNameInput.required = isBusiness;
  if (!isBusiness) {
    businessNameInput.value = '';
  }
}

function updateWordCount() {
  const count = countWords(reasonInput.value);
  wordCountEl.textContent = `${count} / ${MIN_REASON_WORDS} words minimum`;
  wordCountEl.classList.remove('error', 'success');
  wordCountEl.classList.add(count >= MIN_REASON_WORDS ? 'success' : 'error');
}

userTypeSelect.addEventListener('change', updateBusinessNameVisibility);
reasonInput.addEventListener('input', updateWordCount);
updateBusinessNameVisibility();
updateWordCount();

helpForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage('', null);

  const name = document.getElementById('help-name').value.trim();
  const userType = userTypeSelect.value;
  const businessName = businessNameInput.value.trim();
  const reason = reasonInput.value.trim();

  if (userType === 'Business' && !businessName) {
    setMessage('Business name is required for business accounts.', 'error');
    return;
  }

  if (countWords(reason) < MIN_REASON_WORDS) {
    setMessage(`Reason for contact must be at least ${MIN_REASON_WORDS} words.`, 'error');
    return;
  }

  try {
    const response = await fetch('/api/help-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        userType,
        businessName: userType === 'Business' ? businessName : null,
        reason,
      }),
    });
    const data = await response.json();

    if (response.ok) {
      setMessage(data.message || 'Thanks — we received your message.', 'success');
      helpForm.reset();
      updateBusinessNameVisibility();
      updateWordCount();
    } else {
      setMessage(data.message || 'Could not submit your request.', 'error');
    }
  } catch (err) {
    setMessage('Could not reach the server. Is it running?', 'error');
  }
});

function setMessage(text, type) {
  helpMessage.textContent = text;
  helpMessage.classList.remove('error', 'success');
  if (type) {
    helpMessage.classList.add(type);
  }
}
