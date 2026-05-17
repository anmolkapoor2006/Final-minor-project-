# Branch: feature/gallery

Owns the **My Photos** page — the saved photo gallery and upload history log, both scoped per user account.

## Files
| File | Source Lines | Description |
|---|---|---|
| `gallery.js` | app.js 443–599 | Gallery + history logic |
| `photos-page.html` | index.html 567–628 | My Photos page with tabs, grid, and history table |
| `styles.css` | full file | Reference copy (no edits here) |

## Functions Owned
**Session helper**
- `getSession()` — reads and parses `pf-session` from localStorage

**Tab switching**
- `switchTab(tab)` — toggles between Saved Photos / Upload History panels and re-renders

**Saved Photos**
- `savePhotoToGallery(dataUrl, name, type, size)` — prepends photo to user's gallery (max 50)
- `renderGallery(email)` — renders photo cards grid with download + delete actions
- `deletePhoto(idx)` — removes one photo by index and re-renders
- `clearAllPhotos()` — wipes entire gallery for logged-in user

**Upload History**
- `recordUpload(info)` — appends an upload event to user's history log (max 200)
- `renderHistory(email)` — renders history table rows
- `clearUploadHistory()` — wipes entire history for logged-in user

**Navigation**
- `navPhotos()` — guards Photos nav (requires login), switches page + tab
- `updatePhotosSub()` — updates the "X saved · Y uploads tracked" subtitle in Photos nav

## Storage Keys
| Key | Contents |
|---|---|
| `pf-gallery-{email}` | Array of `{ dataUrl, name, type, size, date }` (max 50) |
| `pf-history-{email}` | Array of `{ name, size, w, h, type, thumb, datetime, ts }` (max 200) |

## Dependencies
- `toast`, `nav`, `fmtB` from `feature/theme-nav`
- `openLogin` from `feature/auth` (for `navPhotos` guard)
