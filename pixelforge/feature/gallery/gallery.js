/* ─────────────── GALLERY & HISTORY ─────────────── */
function getSession() { try { return JSON.parse(localStorage.getItem('pf-session')); } catch { return null; } }

let _activeTab = 'saved';

function switchTab(tab) {
  _activeTab = tab;
  const isSaved = tab === 'saved';
  document.getElementById('panel-saved').style.display   = isSaved ? 'block' : 'none';
  document.getElementById('panel-history').style.display = isSaved ? 'none'  : 'block';
  const ts = document.getElementById('tab-saved');
  const th = document.getElementById('tab-history');
  ts.style.background = isSaved ? 'var(--accent)' : 'transparent';
  ts.style.color      = isSaved ? '#fff' : 'var(--txt2)';
  th.style.background = isSaved ? 'transparent' : 'var(--accent)';
  th.style.color      = isSaved ? 'var(--txt2)' : '#fff';
  const s = getSession(); if (!s) return;
  if (isSaved) renderGallery(s.email); else renderHistory(s.email);
}

/* ── Saved Photos ── */
function savePhotoToGallery(dataUrl, name, type, size) {
  const s = getSession(); if (!s) return;
  const key = 'pf-gallery-' + s.email;
  let gallery = [];
  try { gallery = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  gallery.unshift({ dataUrl, name, type, size, date: new Date().toLocaleString() });
  if (gallery.length > 50) gallery = gallery.slice(0, 50);
  try { localStorage.setItem(key, JSON.stringify(gallery)); } catch {
    toast('Storage full — oldest photo removed', 'info');
    gallery.pop();
    try { localStorage.setItem(key, JSON.stringify(gallery)); } catch {}
  }
}

function renderGallery(email) {
  const key = 'pf-gallery-' + email;
  let gallery = [];
  try { gallery = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  const grid = document.getElementById('photos-grid');
  const empty = document.getElementById('photos-empty');
  document.getElementById('clear-photos-btn').style.display = gallery.length ? 'inline-flex' : 'none';
  if (!gallery.length) { grid.style.display='none'; empty.style.display='block'; return; }
  empty.style.display = 'none'; grid.style.display = 'grid';
  grid.innerHTML = gallery.map((p, i) => `
    <div style="background:var(--bg1);border:1px solid var(--line);border-radius:14px;overflow:hidden;transition:transform .18s,border .18s;" onmouseover="this.style.transform='translateY(-3px)';this.style.borderColor='var(--line2)'" onmouseout="this.style.transform='';this.style.borderColor='var(--line)'">
      <div style="position:relative;aspect-ratio:1;background:repeating-conic-gradient(var(--checker1) 0% 25%,var(--checker2) 0% 50%) 0 0/20px 20px;overflow:hidden;">
        <img src="${p.dataUrl}" style="width:100%;height:100%;object-fit:cover;" alt="${p.name}"/>
        <span style="position:absolute;top:8px;left:8px;padding:3px 9px;border-radius:50px;font-size:10px;font-weight:700;letter-spacing:.3px;background:${p.type==='edited'?'var(--violet)':'var(--green)'};color:#fff;">${p.type==='edited'?'✦ Edited':'⚡ Compressed'}</span>
        <button onclick="deletePhoto(${i})" style="position:absolute;top:8px;right:8px;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.55);border:none;color:#fff;cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;" title="Delete">✕</button>
      </div>
      <div style="padding:12px 14px;">
        <div style="font-size:12px;font-weight:700;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px;" title="${p.name}">${p.name}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-family:'DM Mono',monospace;font-size:10px;color:var(--txt3);">${p.size}</span>
          <span style="font-size:10px;color:var(--txt3);">${p.date}</span>
        </div>
        <a href="${p.dataUrl}" download="${p.name}" style="display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;padding:7px;border-radius:8px;background:var(--accent-bg);border:1px solid var(--accent-bd);color:var(--accent);font-size:11px;font-weight:700;text-decoration:none;transition:all .15s;" onmouseover="this.style.background='var(--accent)';this.style.color='#fff'" onmouseout="this.style.background='var(--accent-bg)';this.style.color='var(--accent)'">↓ Download</a>
      </div>
    </div>`).join('');
}

function deletePhoto(idx) {
  const s = getSession(); if (!s) return;
  const key = 'pf-gallery-' + s.email;
  let gallery = [];
  try { gallery = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  gallery.splice(idx, 1);
  localStorage.setItem(key, JSON.stringify(gallery));
  renderGallery(s.email);
  toast('Photo deleted', 'info');
}

function clearAllPhotos() {
  const s = getSession(); if (!s) return;
  if (!confirm('Delete all saved photos? This cannot be undone.')) return;
  localStorage.removeItem('pf-gallery-' + s.email);
  renderGallery(s.email);
  toast('All photos cleared', 'info');
}

/* ── Upload History ── */
function recordUpload(info) {
  const s = getSession(); if (!s) return;
  const key = 'pf-history-' + s.email;
  let history = [];
  try { history = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  history.unshift({
    name: info.name,
    size: fmtB(info.size),
    rawSize: info.size,
    w: info.w,
    h: info.h,
    type: info.type,
    thumb: info.thumb,
    datetime: new Date().toLocaleString(),
    ts: Date.now()
  });
  if (history.length > 200) history = history.slice(0, 200);
  try { localStorage.setItem(key, JSON.stringify(history)); } catch {
    history.pop();
    try { localStorage.setItem(key, JSON.stringify(history)); } catch {}
  }
}

function renderHistory(email) {
  const key = 'pf-history-' + email;
  let history = [];
  try { history = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  const table = document.getElementById('history-table');
  const empty = document.getElementById('history-empty');
  const clearBtn = document.getElementById('clear-history-btn');
  clearBtn.style.display = history.length ? 'inline-flex' : 'none';
  if (!history.length) { table.style.display='none'; empty.style.display='block'; return; }
  empty.style.display = 'none'; table.style.display = 'block';
  const ext = t => t.split('/')[1]?.toUpperCase() || '—';
  document.getElementById('history-rows').innerHTML = history.map((h, i) => `
    <div style="display:grid;grid-template-columns:minmax(0,2fr) 90px 100px 110px 120px;gap:8px;align-items:center;padding:12px 22px;border-bottom:1px solid var(--line);transition:background .15s;" onmouseover="this.style.background='var(--bg2)'" onmouseout="this.style.background=''">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
        <img src="${h.thumb}" style="width:36px;height:36px;border-radius:7px;object-fit:cover;border:1px solid var(--line2);flex-shrink:0;" alt=""/>
        <div style="min-width:0;">
          <div style="font-size:12px;font-weight:600;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${h.name}">${h.name}</div>
          <div style="font-size:10px;color:var(--txt3);font-family:'DM Mono',monospace;">#${history.length - i}</div>
        </div>
      </div>
      <div style="text-align:right;font-family:'DM Mono',monospace;font-size:12px;color:var(--txt2);">${h.size}</div>
      <div style="text-align:right;font-family:'DM Mono',monospace;font-size:11px;color:var(--txt3);">${h.w}×${h.h}</div>
      <div style="text-align:right;">
        <span style="padding:3px 9px;border-radius:50px;font-size:10px;font-weight:700;background:var(--accent-bg);border:1px solid var(--accent-bd);color:var(--accent);">${ext(h.type)}</span>
      </div>
      <div style="text-align:right;font-size:10px;color:var(--txt3);">${h.datetime}</div>
    </div>`).join('');
}

function clearUploadHistory() {
  const s = getSession(); if (!s) return;
  if (!confirm('Clear all upload history? This cannot be undone.')) return;
  localStorage.removeItem('pf-history-' + s.email);
  renderHistory(s.email);
  toast('Upload history cleared', 'info');
}

function navPhotos() {
  const s = getSession();
  if (!s) { openLogin(); toast('Please log in to view your photos', 'info'); return; }
  nav('photos');
  switchTab(_activeTab);
}

function updatePhotosSub() {
  const s = getSession(); if (!s) return;
  let g = 0, h = 0;
  try { g = JSON.parse(localStorage.getItem('pf-gallery-' + s.email) || '[]').length; } catch {}
  try { h = JSON.parse(localStorage.getItem('pf-history-' + s.email) || '[]').length; } catch {}
  document.getElementById('photos-sub').textContent = `${g} saved · ${h} uploads tracked`;
}
