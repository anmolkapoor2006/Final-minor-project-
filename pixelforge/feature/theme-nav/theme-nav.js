/* ─────────────── THEME ─────────────── */
const root = document.documentElement;
let theme = localStorage.getItem('pf-theme') || 'dark';
applyTheme(theme);

function applyTheme(t) {
  theme = t;
  root.setAttribute('data-theme', t);
  document.getElementById('theme-btn').textContent = t === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('pf-theme', t);
}
function toggleTheme() { applyTheme(theme === 'dark' ? 'light' : 'dark'); }

/* ─────────────── NAV ─────────────── */
function nav(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.querySelector(`[data-p="${id}"]`).classList.add('active');
}

/* ─────────────── TOAST ─────────────── */
let _tt;
function toast(msg, type='info') {
  clearTimeout(_tt);
  const el = document.getElementById('toast');
  document.getElementById('t-icon').textContent = type==='success'?'✓':type==='error'?'✕':'ℹ';
  document.getElementById('t-msg').textContent = msg;
  el.className = 'show ' + type; el.id = 'toast';
  _tt = setTimeout(()=> el.classList.remove('show'), 3400);
}

/* ─────────────── UTILS ─────────────── */
function fmtB(b) {
  if(!b) return '—';
  if(b<1024) return b+' B';
  if(b<1048576) return (b/1024).toFixed(1)+' KB';
  return (b/1048576).toFixed(2)+' MB';
}
function pct(a,b) { if(!a||b==null) return '—'; return Math.round((1-b/a)*100)+'%'; }
function outName(n,fmt) { const d=n.lastIndexOf('.'); return (d>0?n.slice(0,d):n)+'_compressed.'+fmt; }
function readURL(f) { return new Promise(r=>{ const fr=new FileReader(); fr.onload=e=>r(e.target.result); fr.readAsDataURL(f); }); }

