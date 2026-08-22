// ---------------------------------------------------------------------
// Login form
// ---------------------------------------------------------------------
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  setMessage(loginMessage, '', null);

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (response.ok) {
      setMessage(loginMessage, data.message || 'Logged in.', 'success');
    } else {
      setMessage(loginMessage, data.message || 'Login failed.', 'error');
    }
  } catch (err) {
    setMessage(loginMessage, 'Could not reach the server. Is it running?', 'error');
  }
});

// ---------------------------------------------------------------------
// Google sign-in
// ---------------------------------------------------------------------
async function initGoogleSignIn() {
  try {
    const response = await fetch('/api/config');
    const { googleClientId } = await response.json();

    if (!googleClientId || googleClientId.startsWith('YOUR_')) {
      return; // Not configured yet — hide the button rather than show a broken one.
    }

    google.accounts.id.initialize({
      client_id: googleClientId,
      callback: handleGoogleCredentialResponse,
    });

    google.accounts.id.renderButton(document.getElementById('google-signin-button'), {
      theme: 'outline',
      size: 'large',
      width: 320,
    });
  } catch (err) {
    // Google sign-in is optional; login by password still works if this fails.
  }
}

async function handleGoogleCredentialResponse(response) {
  setMessage(loginMessage, '', null);

  try {
    const result = await fetch('/api/login/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: response.credential }),
    });

    const data = await result.json();

    if (result.ok) {
      setMessage(loginMessage, data.message || 'Logged in.', 'success');
    } else {
      setMessage(loginMessage, data.message || 'Google login failed.', 'error');
    }
  } catch (err) {
    setMessage(loginMessage, 'Could not reach the server. Is it running?', 'error');
  }
}

initGoogleSignIn();

// ---------------------------------------------------------------------
// Forgot password dialog
// ---------------------------------------------------------------------
const forgotPasswordBtn = document.getElementById('forgot-password-btn');
const forgotPasswordDialog = document.getElementById('forgot-password-dialog');
const forgotPasswordForm = document.getElementById('forgot-password-form');
const fpMessage = document.getElementById('fp-message');

forgotPasswordBtn.addEventListener('click', () => {
  setMessage(fpMessage, '', null);
  forgotPasswordForm.reset();
  forgotPasswordDialog.showModal();
});

forgotPasswordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = document.getElementById('fp-username').value.trim();

  try {
    const response = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    const data = await response.json();
    setMessage(fpMessage, data.message, response.ok ? 'success' : 'error');
  } catch (err) {
    setMessage(fpMessage, 'Could not reach the server. Is it running?', 'error');
  }
});

// ---------------------------------------------------------------------
// Forgot username dialog
// ---------------------------------------------------------------------
const forgotUsernameBtn = document.getElementById('forgot-username-btn');
const forgotUsernameDialog = document.getElementById('forgot-username-dialog');
const forgotUsernameForm = document.getElementById('forgot-username-form');
const fuMessage = document.getElementById('fu-message');

forgotUsernameBtn.addEventListener('click', () => {
  setMessage(fuMessage, '', null);
  forgotUsernameForm.reset();
  forgotUsernameDialog.showModal();
});

forgotUsernameForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('fu-email').value.trim();

  try {
    const response = await fetch('/api/forgot-username', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setMessage(fuMessage, data.message, response.ok ? 'success' : 'error');
  } catch (err) {
    setMessage(fuMessage, 'Could not reach the server. Is it running?', 'error');
  }
});

// ---------------------------------------------------------------------
// Shared dialog close buttons + helper
// ---------------------------------------------------------------------
document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.closest('dialog').close();
  });
});

function setMessage(element, text, type) {
  element.textContent = text;
  element.classList.remove('error', 'success');
  if (type) {
    element.classList.add(type);
  }
}
