/* ─────────────── EDITOR ─────────────── */
const E={ img:null, src:null, rot:0, fh:false, fv:false, zoom:1 };
let _locked=true;

const PRESETS={
  none:     {br:100,co:100,sa:100,hu:0,bl:0,sh:0,op:100},
  grayscale:{br:100,co:110,sa:0,  hu:0,bl:0,sh:0,op:100},
  sepia:    {br:110,co:100,sa:50, hu:30,bl:0,sh:0,op:100},
  vivid:    {br:105,co:125,sa:185,hu:0,bl:0,sh:1,op:100},
  cool:     {br:100,co:105,sa:90, hu:-30,bl:0,sh:0,op:100},
  warm:     {br:108,co:105,sa:115,hu:20,bl:0,sh:0,op:100},
  fade:     {br:125,co:80, sa:65, hu:0,bl:0,sh:0,op:90},
  dramatic: {br:88, co:165,sa:110,hu:0,bl:0,sh:2,op:100},
  noir:     {br:78, co:160,sa:0,  hu:0,bl:.5,sh:1,op:100}
};

function edLoad(input) {
  const file=input.files[0]; if(!file) return;
  const fr=new FileReader();
  fr.onload=e=>{
    const img=new Image();
    img.onload=()=>{
      E.img=img; E.src=e.target.result; E.rot=0; E.fh=false; E.fv=false; E.zoom=1;
      document.getElementById('rw').value=img.naturalWidth;
      document.getElementById('rh').value=img.naturalHeight;
      document.getElementById('ci-fmt').textContent=file.type.split('/')[1].toUpperCase();
      document.getElementById('ci-sz').textContent=fmtB(file.size);
      document.getElementById('canvas-empty').style.display='none';
      document.getElementById('editor-canvas').style.display='block';
      document.getElementById('canvas-footer').style.display='flex';
      ['ed-save-btn','ed-save-btn2','ed-reset-btn'].forEach(id=>document.getElementById(id).disabled=false);
      document.getElementById('zoom-lbl').textContent='100%';
      resetSl(); edDraw();
      toast('Image loaded — start editing!','success');
      nav('editor');
    };
    img.src=e.target.result;
  };
  fr.readAsDataURL(file);
}

function getFilter(){
  const g=id=>parseFloat(document.getElementById('sl-'+id).value);
  return `brightness(${g('br')}%) contrast(${g('co')}%) saturate(${g('sa')}%) hue-rotate(${g('hu')}deg) blur(${g('bl')}px) opacity(${g('op')}%)`;
}

function updateLabels(){
  const g=id=>document.getElementById('sl-'+id).value;
  document.getElementById('lv-br').textContent=g('br');
  document.getElementById('lv-co').textContent=g('co');
  document.getElementById('lv-sa').textContent=g('sa');
  document.getElementById('lv-hu').textContent=g('hu')+'°';
  document.getElementById('lv-bl').textContent=g('bl')+'px';
  document.getElementById('lv-sh').textContent=g('sh');
  document.getElementById('lv-op').textContent=g('op')+'%';
}

function edDraw(){
  updateLabels(); if(!E.img) return;
  const cv=document.getElementById('editor-canvas'), img=E.img;
  const sw=E.rot===90||E.rot===270;
  cv.width=sw?img.naturalHeight:img.naturalWidth;
  cv.height=sw?img.naturalWidth:img.naturalHeight;
  const ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.save();
  ctx.translate(cv.width/2,cv.height/2);
  ctx.rotate(E.rot*Math.PI/180);
  if(E.fh) ctx.scale(-1,1);
  if(E.fv) ctx.scale(1,-1);
  ctx.filter=getFilter();
  ctx.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);
  ctx.restore();
  const sh=parseFloat(document.getElementById('sl-sh').value);
  if(sh>0) applySharpen(ctx,cv.width,cv.height,sh);
  cv.style.transform=`scale(${E.zoom})`;
  cv.style.transformOrigin='center center';
  document.getElementById('ci-w').textContent=cv.width;
  document.getElementById('ci-h').textContent=cv.height;
}

function applySharpen(ctx,w,h,amt){
  const d=ctx.getImageData(0,0,w,h), px=d.data, cp=new Uint8ClampedArray(px);
  const f=amt/5, k=[-f,-f,-f,-f,1+8*f,-f,-f,-f,-f];
  for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){
    const i=(y*w+x)*4;
    for(let c=0;c<3;c++){
      let v=0;
      for(let ky=-1;ky<=1;ky++) for(let kx=-1;kx<=1;kx++) v+=cp[((y+ky)*w+(x+kx))*4+c]*k[(ky+1)*3+(kx+1)];
      px[i+c]=Math.min(255,Math.max(0,v));
    }
  }
  ctx.putImageData(d,0,0);
}

function applyPreset(name,btn){
  const p=PRESETS[name]; if(!p) return;
  document.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  Object.entries({br:p.br,co:p.co,sa:p.sa,hu:p.hu,bl:p.bl,sh:p.sh,op:p.op}).forEach(([k,v])=>{
    document.getElementById('sl-'+k).value=v;
  });
  edDraw();
}

function edRotate(d){ E.rot=((E.rot+d)%360+360)%360; edDraw(); }
function edFlip(d){ if(d==='h') E.fh=!E.fh; else E.fv=!E.fv; edDraw(); }

function zoom(f){
  E.zoom=f==='fit'?1:Math.min(5,Math.max(.1,E.zoom*f));
  document.getElementById('editor-canvas').style.transform=`scale(${E.zoom})`;
  document.getElementById('zoom-lbl').textContent=Math.round(E.zoom*100)+'%';
}

function toggleLock(){
  _locked=!_locked;
  const b=document.getElementById('lock-btn');
  b.textContent=_locked?'🔗':'🔓';
  b.classList.toggle('on',_locked);
}
function syncResize(changed){
  if(!E.img||!_locked) return;
  const ratio=E.img.naturalWidth/E.img.naturalHeight;
  if(changed==='w'){ const w=parseInt(document.getElementById('rw').value)||0; document.getElementById('rh').value=Math.round(w/ratio)||''; }
  else { const h=parseInt(document.getElementById('rh').value)||0; document.getElementById('rw').value=Math.round(h*ratio)||''; }
}
function doResize(){
  if(!E.img){ toast('Load an image first','info'); return; }
  const nw=parseInt(document.getElementById('rw').value), nh=parseInt(document.getElementById('rh').value);
  if(!nw||!nh){ toast('Enter valid dimensions','error'); return; }
  const c=document.createElement('canvas'); c.width=nw; c.height=nh;
  c.getContext('2d').drawImage(E.img,0,0,nw,nh);
  const i=new Image();
  i.onload=()=>{ E.img=i; edDraw(); toast(`Resized to ${nw}×${nh}`,'success'); };
  i.src=c.toDataURL();
}
function resetSl(){
  const p=PRESETS.none;
  Object.entries({br:p.br,co:p.co,sa:p.sa,hu:p.hu,bl:p.bl,sh:p.sh,op:p.op}).forEach(([k,v])=>{ document.getElementById('sl-'+k).value=v; });
  document.querySelectorAll('.preset-btn').forEach((b,i)=>b.classList.toggle('active',i===0));
  updateLabels();
}
function edReset(){
  if(!E.src) return;
  E.rot=0; E.fh=false; E.fv=false; E.zoom=1;
  const i=new Image(); i.onload=()=>{ E.img=i; resetSl(); edDraw(); }; i.src=E.src;
  document.getElementById('zoom-lbl').textContent='100%';
  toast('Editor reset','info');
}
function edSave(){
  if(!E.img){ toast('No image to save','info'); return; }
  edDraw();
  document.getElementById('editor-canvas').toBlob(blob=>{
    if(!blob){ toast('Export failed','error'); return; }
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='pixelforge_edited.webp';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    // Save to gallery
    const canvas=document.getElementById('editor-canvas');
    savePhotoToGallery(canvas.toDataURL('image/webp',0.92), 'edited_image.webp', 'edited', fmtB(blob.size));
    updatePhotosSub();
    toast('Image saved!','success');
  },'image/webp',0.92);
}

