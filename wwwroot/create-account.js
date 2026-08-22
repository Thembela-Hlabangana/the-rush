const createAccountForm = document.getElementById('create-account-form');
const caMessage = document.getElementById('ca-message');

createAccountForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.getElementById('ca-username').value.trim();
  const name = document.getElementById('ca-name').value.trim();
  const surname = document.getElementById('ca-surname').value.trim();
  const dateOfBirth = document.getElementById('ca-dob').value;
  const password = document.getElementById('ca-password').value;
  const confirmPassword = document.getElementById('ca-confirm-password').value;

  setMessage('', null);

  if (password !== confirmPassword) {
    setMessage('Passwords do not match.', 'error');
    return;
  }

  try {
    const response = await fetch('/api/create-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, name, surname, dateOfBirth, password }),
    });
    const data = await response.json();

    if (response.ok) {
      setMessage(`${data.message} Redirecting to login…`, 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } else {
      setMessage(data.message || 'Could not create account.', 'error');
    }
  } catch (err) {
    setMessage('Could not reach the server. Is it running?', 'error');
  }
});

function setMessage(text, type) {
  caMessage.textContent = text;
  caMessage.classList.remove('error', 'success');
  if (type) {
    caMessage.classList.add(type);
  }
}
