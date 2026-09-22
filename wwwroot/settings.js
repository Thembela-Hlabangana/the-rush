// ---------------------------------------------------------------------
// Theme toggle
// ---------------------------------------------------------------------
const themeToggle = document.getElementById('theme-toggle');

try {
  themeToggle.checked = localStorage.getItem('rushTheme') === 'dark';
} catch (err) {
  // localStorage unavailable; default to light.
}

themeToggle.addEventListener('change', () => {
  const theme = themeToggle.checked ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('rushTheme', theme);
  } catch (err) {
    // Theme still applies for this page load even if it can't persist.
  }
});

// ---------------------------------------------------------------------
// Profile picture
// ---------------------------------------------------------------------
const sessionUsername = sessionStorage.getItem('rushUsername');
const avatarInput = document.getElementById('avatar-input');
const avatarPreview = document.getElementById('avatar-preview');
const avatarSaveBtn = document.getElementById('avatar-save-btn');
const avatarMessage = document.getElementById('avatar-message');

function avatarKey() {
  return sessionUsername ? `rushAvatar_${sessionUsername}` : null;
}

(function loadStoredAvatar() {
  const key = avatarKey();
  if (!key) return;
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      avatarPreview.src = stored;
    }
  } catch (err) {
    // localStorage unavailable; keep the default preview image.
  }
})();

let pendingAvatarDataUrl = null;

avatarInput.addEventListener('change', () => {
  const file = avatarInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    pendingAvatarDataUrl = reader.result;
    avatarPreview.src = pendingAvatarDataUrl;
  };
  reader.readAsDataURL(file);
});

avatarSaveBtn.addEventListener('click', () => {
  const key = avatarKey();
  if (!key) {
    setAvatarMessage('Log in first to save a profile picture.', 'error');
    return;
  }
  if (!pendingAvatarDataUrl) {
    setAvatarMessage('Choose an image first.', 'error');
    return;
  }
  try {
    localStorage.setItem(key, pendingAvatarDataUrl);
    setAvatarMessage('Profile picture saved.', 'success');
  } catch (err) {
    setAvatarMessage('Could not save picture (storage full or unavailable).', 'error');
  }
});

function setAvatarMessage(text, type) {
  avatarMessage.textContent = text;
  avatarMessage.classList.remove('error', 'success');
  if (type) {
    avatarMessage.classList.add(type);
  }
}

// ---------------------------------------------------------------------
// Change login details
// ---------------------------------------------------------------------
const credentialsForm = document.getElementById('credentials-form');
const credentialsMessage = document.getElementById('credentials-message');

credentialsForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const currentUsername = document.getElementById('current-username').value.trim();
  const currentPassword = document.getElementById('current-password').value;
  const newUsername = document.getElementById('new-username').value.trim();
  const newPassword = document.getElementById('new-password').value;
  const confirmNewPassword = document.getElementById('confirm-new-password').value;

  setCredentialsMessage('', null);

  if (newPassword && newPassword !== confirmNewPassword) {
    setCredentialsMessage('New passwords do not match.', 'error');
    return;
  }

  try {
    const response = await fetch('/api/change-credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentUsername,
        currentPassword,
        newUsername: newUsername || null,
        newPassword: newPassword || null,
      }),
    });
    const data = await response.json();

    if (response.ok) {
      setCredentialsMessage(data.message || 'Login details updated.', 'success');
      try {
        if (data.username) {
          sessionStorage.setItem('rushUsername', data.username);
        }
      } catch (err) {
        // sessionStorage unavailable; update still succeeded server-side.
      }
      credentialsForm.reset();
    } else {
      setCredentialsMessage(data.message || 'Could not update login details.', 'error');
    }
  } catch (err) {
    setCredentialsMessage('Could not reach the server. Is it running?', 'error');
  }
});

function setCredentialsMessage(text, type) {
  credentialsMessage.textContent = text;
  credentialsMessage.classList.remove('error', 'success');
  if (type) {
    credentialsMessage.classList.add(type);
  }
}
