/* ─────────────── COMPRESS ─────────────── */
const Q = [];

function syncCtrl() {
  document.getElementById('q-lbl').textContent  = document.getElementById('q-sl').value+'%';
  document.getElementById('w-lbl').textContent  = document.getElementById('w-sl').value+'px';
}

const dz = document.getElementById('drop-zone');
document.getElementById('file-input').addEventListener('change', e => addFiles(e.target.files));
dz.addEventListener('dragover',  e => { e.preventDefault(); dz.classList.add('over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('over'));
dz.addEventListener('drop',      e => { e.preventDefault(); dz.classList.remove('over'); addFiles(e.dataTransfer.files); });

async function addFiles(flist) {
  const valid = [...flist].filter(f => f.type.startsWith('image/'));
  if(!valid.length) { toast('No valid image files','error'); return; }
  const keys = new Set(Q.map(q => q.file.name+q.file.size));
  const fresh = valid.filter(f => !keys.has(f.name+f.size));
  if(!fresh.length) { toast('Already in queue','info'); return; }
  for(const f of fresh) {
    const url = await readURL(f);
    const img = new Image();
    await new Promise(r=>{ img.onload=r; img.src=url; });
    Q.push({ file:f, status:'wait', origSize:f.size, compSize:null, url:null, blob:null, thumb:url, w:img.naturalWidth, h:img.naturalHeight });
    // Record upload in user history
    recordUpload({ name:f.name, size:f.size, w:img.naturalWidth, h:img.naturalHeight, type:f.type, thumb:url });
    updatePhotosSub();
  }
  renderQ();
  document.getElementById('compress-btn').disabled = false;
  document.getElementById('table-section').style.display = 'block';
  document.getElementById('summary-section').style.display = 'none';
  document.getElementById('zip-btn').style.display = 'none';
  toast(`Added ${fresh.length} file${fresh.length>1?'s':''}`, 'success');
}

function renderQ() {
  document.getElementById('queue-sub').textContent = Q.length+` file${Q.length!==1?'s':''} in queue`;
  const c = document.getElementById('file-rows');
  if(!Q.length) { c.innerHTML='<div style="padding:32px;text-align:center;color:var(--txt3);font-size:13px">Queue is empty</div>'; return; }
  c.innerHTML = Q.map((f,i) => `
    <div class="file-row ${f.status}" id="fr${i}">
      <div class="fi-cell">
        <img class="fi-thumb" src="${f.thumb}" alt=""/>
        <div>
          <div class="fi-name" title="${f.file.name}">${f.file.name}</div>
          <div class="fi-dims">${f.w}×${f.h}px</div>
          ${f.status==='processing'?`<div class="prog-wrap"><div class="prog-bar" id="pb${i}" style="width:65%"></div></div>`:''}
        </div>
      </div>
      <div class="tcell">${fmtB(f.origSize)}</div>
      <div class="tcell ${f.compSize!=null?(f.compSize<f.origSize?'g':'r'):''}">${fmtB(f.compSize)}</div>
      <div class="tcell ${f.compSize!=null?(f.compSize<f.origSize?'g':'r'):''}">${pct(f.origSize,f.compSize)}</div>
      <div style="text-align:right">
        ${f.status==='done'
          ?`<a class="dl-link" href="${f.url}" download="${outName(f.file.name,document.getElementById('fmt-sel').value)}">↓ Save</a>`
          :f.status==='error'  ?'<span class="status-tag tag-err">Error</span>'
          :f.status==='processing'?'<span class="status-tag tag-proc">Working…</span>'
          :'<span class="status-tag tag-wait">Waiting</span>'}
      </div>
    </div>`).join('');
}

async function compressOne(f, quality, maxW, mime) {
  return new Promise((res,rej)=>{
    const img = new Image();
    img.onerror = ()=>rej(new Error('decode fail'));
    img.onload  = ()=>{
      let w=img.naturalWidth, h=img.naturalHeight;
      if(w>maxW){ h=Math.round(h*maxW/w); w=maxW; }
      const c=document.createElement('canvas');
      c.width=w; c.height=h;
      const ctx=c.getContext('2d');
      if(mime!=='image/png'){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,w,h); }
      ctx.drawImage(img,0,0,w,h);
      c.toBlob(blob=>blob?res(blob):rej(new Error('encode fail')),mime,quality);
    };
    img.src=f.thumb;
  });
}

async function runCompress() {
  const btn=document.getElementById('compress-btn');
  btn.disabled=true; btn.textContent='⏳ Compressing…';
  document.getElementById('summary-section').style.display='none';
  document.getElementById('zip-btn').style.display='none';

  const quality=parseInt(document.getElementById('q-sl').value)/100;
  const maxW=parseInt(document.getElementById('w-sl').value);
  const fmt=document.getElementById('fmt-sel').value;
  const mime={webp:'image/webp',jpeg:'image/jpeg',png:'image/png'}[fmt];

  for(let i=0;i<Q.length;i++){
    const f=Q[i]; f.status='processing'; f.compSize=null;
    if(f.url) URL.revokeObjectURL(f.url);
    renderQ();
    try {
      const blob=await compressOne(f,quality,maxW,mime);
      f.blob=blob; f.compSize=blob.size; f.url=URL.createObjectURL(blob); f.status='done';
    } catch { f.status='error'; }
    renderQ();
  }

  const done=Q.filter(f=>f.status==='done');
  if(done.length){
    const orig=done.reduce((s,f)=>s+f.origSize,0);
    const comp=done.reduce((s,f)=>s+f.compSize,0);
    document.getElementById('s-cnt').textContent   = done.length;
    document.getElementById('s-saved').textContent = fmtB(Math.max(0,orig-comp));
    document.getElementById('s-ratio').textContent = orig>0?Math.round((1-comp/orig)*100)+'%':'0%';
    document.getElementById('s-fmt').textContent   = fmt.toUpperCase();
    document.getElementById('summary-section').style.display='block';
    if(done.length>1) document.getElementById('zip-btn').style.display='inline-flex';
    // Save to user gallery
    done.forEach(f => savePhotoToGallery(f.thumb, f.file.name, 'compressed', fmtB(f.compSize)));
    updatePhotosSub();
    toast(`✓ ${done.length} image${done.length>1?'s':''} compressed!`,'success');
  } else { toast('Compression failed','error'); }

  btn.disabled=false;
  btn.innerHTML='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Compress All';
}

async function downloadZip() {
  const done=Q.filter(f=>f.status==='done'&&f.blob);
  if(!done.length){ toast('Nothing to download','info'); return; }
  if(!window.JSZip){ toast('ZIP library not ready','error'); return; }
  toast('Preparing ZIP…','info');
  try {
    const zip=new JSZip();
    const fmt=document.getElementById('fmt-sel').value;
    done.forEach(f=>zip.file(outName(f.file.name,fmt),f.blob));
    const blob=await zip.generateAsync({type:'blob'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='pixelforge_compressed.zip';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    toast('ZIP downloaded!','success');
  } catch(e){ toast('ZIP error: '+e.message,'error'); }
}

function clearAll() {
  Q.forEach(f=>{ if(f.url) URL.revokeObjectURL(f.url); }); Q.length=0;
  renderQ();
  document.getElementById('table-section').style.display='none';
  document.getElementById('compress-btn').disabled=true;
  document.getElementById('zip-btn').style.display='none';
}

