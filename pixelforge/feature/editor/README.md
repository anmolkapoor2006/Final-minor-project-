# Branch: feature/editor

Owns the **Canvas Image Editor** — non-destructive adjustments, filter presets, transform/resize, and WebP export.

## Files
| File | Source Lines | Description |
|---|---|---|
| `editor.js` | app.js 193–357 | Full editor engine |
| `editor-page.html` | index.html 326–482 | Editor layout: panels, canvas stage, toolbar |
| `styles.css` | full file | Reference copy (no edits here) |

## State
```js
const E = { img, src, rot, fh, fv, zoom }  // editor state object
let _locked = true                           // aspect-ratio lock flag
const PRESETS = { none, grayscale, sepia, vivid, cool, warm, fade, dramatic, noir }
```

## Functions Owned
- `edLoad(input)` — loads an image file into the editor state + canvas
- `getFilter()` — builds CSS filter string from slider values
- `updateLabels()` — refreshes all slider value labels in the UI
- `edDraw()` — redraws canvas applying rotation, flip, filter, and sharpen
- `applySharpen(ctx, w, h, amt)` — convolution kernel sharpening on ImageData
- `applyPreset(name, btn)` — sets sliders to a named preset and redraws
- `edRotate(deg)` / `edFlip(dir)` — mutates `E.rot` / `E.fh` / `E.fv`, redraws
- `zoom(factor)` — CSS scale transform on canvas element
- `toggleLock()` — toggles aspect-ratio lock button state
- `syncResize(changed)` — keeps W/H inputs in ratio when locked
- `doResize()` — resamples image to new dimensions via off-screen Canvas
- `resetSl()` / `edReset()` — resets sliders and editor state to defaults
- `edSave()` — exports canvas as WebP blob, triggers download, saves to gallery

## Dependencies
- `toast`, `fmtB`, `nav` from `feature/theme-nav`
- `savePhotoToGallery`, `updatePhotosSub` from `feature/gallery`
