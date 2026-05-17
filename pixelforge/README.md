# PixelForge — Branch Structure

> **No code was changed.** Every file is an exact extraction of the original source.
> This document maps the project into Git-style feature branches for clean, component-level development.

---

## Branch Map

```
main/                          ← Full production source (untouched originals)
│   index.html
│   app.js
│   styles.css
│
feature/
├── theme-nav/                 ← Theme toggle + Navigation + Toast + Utilities
│   ├── theme-nav.js           (app.js lines 1–43)
│   ├── header.html            (index.html lines 21–72)
│   └── styles.css             (reference copy)
│
├── compress/                  ← Image Compression engine + File queue UI
│   ├── compress.js            (app.js lines 44–192)
│   ├── compress-page.html     (index.html lines 162–321)
│   └── styles.css             (reference copy)
│
├── editor/                    ← Canvas Image Editor + Filters + Transform
│   ├── editor.js              (app.js lines 193–357)
│   ├── editor-page.html       (index.html lines 326–482)
│   └── styles.css             (reference copy)
│
├── auth/                      ← Login / Signup modal + Session management
│   ├── auth.js                (app.js lines 358–442)
│   ├── login-modal.html       (index.html lines 77–152)
│   └── styles.css             (reference copy)
│
└── gallery/                   ← My Photos gallery + Upload History
    ├── gallery.js             (app.js lines 443–599)
    ├── photos-page.html       (index.html lines 567–628)
    └── styles.css             (reference copy)
```

---

## Component Responsibilities

| Branch | JS Functions | HTML Section |
|---|---|---|
| `feature/theme-nav` | `applyTheme`, `toggleTheme`, `nav`, `toast`, `fmtB`, `pct`, `outName`, `readURL` | `<header>`, nav buttons |
| `feature/compress` | `syncCtrl`, `addFiles`, `renderQ`, `compressOne`, `runCompress`, `downloadZip`, `clearAll` | Compress page, upload zone, settings bar, file table |
| `feature/editor` | `edLoad`, `getFilter`, `updateLabels`, `edDraw`, `applySharpen`, `applyPreset`, `edRotate`, `edFlip`, `zoom`, `toggleLock`, `syncResize`, `doResize`, `resetSl`, `edReset`, `edSave` | Editor page, canvas, sliders, presets, transform panel |
| `feature/auth` | `openLogin`, `closeLogin`, `switchForm`, `getUsers`, `saveUsers`, `doLogin`, `doSignup`, `setLoggedIn`, `logout` | Login/Signup modal |
| `feature/gallery` | `getSession`, `switchTab`, `savePhotoToGallery`, `renderGallery`, `deletePhoto`, `clearAllPhotos`, `recordUpload`, `renderHistory`, `clearUploadHistory`, `navPhotos`, `updatePhotosSub` | My Photos page, saved grid, upload history table |

---

## How to Use These Branches

Each `feature/*` folder represents a **self-contained Git branch**. To use as actual Git branches:

```bash
git init
git add main/
git commit -m "chore: initial full source"

git checkout -b feature/compress
# work only inside feature/compress/

git checkout -b feature/editor
# work only inside feature/editor/
```

The `main/` folder is always the merge target — it contains the full working app.
