const username = sessionStorage.getItem('rushUsername');

if (username) {
  document.getElementById('welcome-heading').textContent = `Welcome, ${username}!`;
  document.getElementById('home-message').textContent = "You're logged in to The Rush.";
} else {
  document.getElementById('home-message').textContent = "You're logged in to The Rush.";
}

document.getElementById('logout-btn').addEventListener('click', () => {
  sessionStorage.removeItem('rushUsername');
  window.location.href = 'index.html';
});
