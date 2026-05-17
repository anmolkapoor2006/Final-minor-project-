/* ─────────────── AUTH ─────────────── */
function openLogin() {
  switchForm('login');
  document.getElementById('login-modal').style.display = 'flex';
}
function closeLogin() {
  document.getElementById('login-modal').style.display = 'none';
  ['l-email','l-pass','s-name','s-email','s-pass'].forEach(id => document.getElementById(id).value = '');
  ['l-err','s-err'].forEach(id => { const el = document.getElementById(id); el.style.display='none'; el.textContent=''; });
}
function switchForm(type) {
  const isLogin = type === 'login';
  document.getElementById('form-login').style.display  = isLogin ? 'block' : 'none';
  document.getElementById('form-signup').style.display = isLogin ? 'none'  : 'block';
  document.getElementById('modal-title').textContent   = isLogin ? 'Welcome back'              : 'Create account';
  document.getElementById('modal-sub').textContent     = isLogin ? 'Sign in to your PixelForge account' : 'Join PixelForge today — it\'s free';
}

function getUsers() { try { return JSON.parse(localStorage.getItem('pf-users') || '{}'); } catch { return {}; } }
function saveUsers(u) { localStorage.setItem('pf-users', JSON.stringify(u)); }

function doLogin() {
  const email = document.getElementById('l-email').value.trim();
  const pass  = document.getElementById('l-pass').value;
  const err   = document.getElementById('l-err');
  err.style.display = 'none';
  if (!email || !pass) { err.textContent = 'Please fill in all fields.'; err.style.display='block'; return; }
  const users = getUsers();
  if (!users[email]) { err.textContent = 'No account found with this email.'; err.style.display='block'; return; }
  if (users[email].pass !== btoa(pass)) { err.textContent = 'Incorrect password.'; err.style.display='block'; return; }
  setLoggedIn(users[email].name, email);
  closeLogin();
  toast(`Welcome back, ${users[email].name}!`, 'success');
}

function doSignup() {
  const name  = document.getElementById('s-name').value.trim();
  const email = document.getElementById('s-email').value.trim();
  const pass  = document.getElementById('s-pass').value;
  const err   = document.getElementById('s-err');
  err.style.display = 'none';
  if (!name || !email || !pass) { err.textContent = 'Please fill in all fields.'; err.style.display='block'; return; }
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) { err.textContent = 'Enter a valid email address.'; err.style.display='block'; return; }
  if (pass.length < 6) { err.textContent = 'Password must be at least 6 characters.'; err.style.display='block'; return; }
  const users = getUsers();
  if (users[email]) { err.textContent = 'An account with this email already exists.'; err.style.display='block'; return; }
  users[email] = { name, pass: btoa(pass) };
  saveUsers(users);
  setLoggedIn(name, email);
  closeLogin();
  toast(`Account created! Welcome, ${name}!`, 'success');
}

function setLoggedIn(name, email) {
  localStorage.setItem('pf-session', JSON.stringify({ name, email }));
  document.getElementById('login-btn').style.display = 'none';
  const chip = document.getElementById('user-chip');
  chip.style.display = 'flex';
  document.getElementById('user-name-lbl').textContent = '👤 ' + name;
  document.getElementById('nav-photos-btn').style.display = 'inline-flex';
  updatePhotosSub();
}

function logout() {
  localStorage.removeItem('pf-session');
  document.getElementById('login-btn').style.display = 'inline-flex';
  document.getElementById('user-chip').style.display = 'none';
  document.getElementById('nav-photos-btn').style.display = 'none';
  nav('compress');
  toast('Logged out successfully', 'info');
}

// Restore session on load
(function() {
  try {
    const s = JSON.parse(localStorage.getItem('pf-session'));
    if (s && s.name) setLoggedIn(s.name, s.email);
  } catch {}
})();

// Close modal on backdrop click
document.getElementById('login-modal').addEventListener('click', function(e) {
  if (e.target === this) closeLogin();
});

