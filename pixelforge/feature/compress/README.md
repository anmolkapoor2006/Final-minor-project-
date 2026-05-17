# Branch: feature/compress

Owns the **Image Compression** feature — file ingestion, the processing queue, per-file Canvas compression, and ZIP download.

## Files
| File | Source Lines | Description |
|---|---|---|
| `compress.js` | app.js 44–192 | Full compression engine |
| `compress-page.html` | index.html 162–321 | Hero, upload zone, settings bar, file table, summary |
| `styles.css` | full file | Reference copy (no edits here) |

## Functions Owned
- `syncCtrl()` — syncs quality/width slider labels
- `addFiles(flist)` — validates & ingests dropped/selected files into queue `Q[]`
- `renderQ()` — renders the file processing table rows
- `compressOne(f, quality, maxW, mime)` — Canvas compress a single file → Blob
- `runCompress()` — loops queue, calls `compressOne`, updates UI, shows summary
- `downloadZip()` — bundles all done blobs into a JSZip and triggers download
- `clearAll()` — resets queue and UI

## Dependencies
- `toast`, `fmtB`, `pct`, `outName`, `readURL` from `feature/theme-nav`
- `savePhotoToGallery`, `recordUpload`, `updatePhotosSub` from `feature/gallery`
- JSZip CDN script (loaded in index.html)
