const username = sessionStorage.getItem('rushUsername');

if (username) {
  document.getElementById('welcome-heading').textContent = `Welcome, ${username}!`;
}
document.getElementById('home-message').textContent = "You're logged in to The Rush.";

try {
  const avatar = username ? localStorage.getItem(`rushAvatar_${username}`) : null;
  if (avatar) {
    const avatarPreview = document.getElementById('avatar-preview');
    avatarPreview.src = avatar;
    avatarPreview.hidden = false;
  }
} catch (err) {
  // localStorage unavailable; skip the avatar.
}
