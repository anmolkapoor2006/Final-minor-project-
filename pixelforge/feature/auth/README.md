# Branch: feature/auth

Owns **Authentication** — the login/signup modal, localStorage-based user store, session management, and UI state for the logged-in user chip.

## Files
| File | Source Lines | Description |
|---|---|---|
| `auth.js` | app.js 358–442 | Auth logic + session restore |
| `login-modal.html` | index.html 77–152 | Login & signup modal with both forms |
| `styles.css` | full file | Reference copy (no edits here) |

## Functions Owned
- `openLogin()` / `closeLogin()` — show/hide modal, clear form fields
- `switchForm(type)` — toggles between login and signup form views
- `getUsers()` / `saveUsers(u)` — localStorage CRUD for user store (`pf-users`)
- `doLogin()` — validates credentials against stored users, calls `setLoggedIn`
- `doSignup()` — validates new account fields, stores user, calls `setLoggedIn`
- `setLoggedIn(name, email)` — persists session, updates header chip + nav visibility
- `logout()` — clears session, resets header, redirects to Compress page
- IIFE on load — restores session from `pf-session` if present

## Storage Keys
| Key | Contents |
|---|---|
| `pf-users` | `{ [email]: { name, pass: btoa(password) } }` |
| `pf-session` | `{ name, email }` |

## Dependencies
- `toast`, `nav` from `feature/theme-nav`
- `updatePhotosSub` from `feature/gallery`
