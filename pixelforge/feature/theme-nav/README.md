# Branch: feature/theme-nav

Owns the **global shell** of PixelForge — theming, navigation, toast notifications, and shared utility helpers used by every other component.

## Files
| File | Source Lines | Description |
|---|---|---|
| `theme-nav.js` | app.js 1–43 | Theme, nav, toast, utils |
| `header.html` | index.html 21–72 | `<header>` with logo + nav buttons + user chip |
| `styles.css` | full file | Reference copy (no edits here) |

## Functions Owned
- `applyTheme(t)` / `toggleTheme()` — light/dark switching, persisted via localStorage
- `nav(id)` — switches active `.page` section and highlights nav button
- `toast(msg, type)` — shows/hides the global toast notification
- `fmtB(bytes)` — formats byte count → human-readable (B / KB / MB)
- `pct(original, compressed)` — calculates reduction percentage
- `outName(filename, fmt)` — generates output filename with format suffix
- `readURL(file)` — FileReader → data URL Promise wrapper

## Dependencies
None — this is the foundation layer. All other branches depend on `toast`, `nav`, and the utility helpers from this branch.
