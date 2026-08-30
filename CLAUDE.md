# Colony Complaints System - Context

## Project Overview
- Built with: Node.js + Express + SQLite
- Frontend: HTML/CSS/JS (no frameworks)
- Location: C:\Users\CityServices\OneDrive\colony-complaints
- Database: complaints.db (SQLite file)

## How to Start
```bash
cd C:\Users\CityServices\OneDrive\colony-complaints
npm start
```
Then open http://localhost:3001

### Electron Desktop App
```bash
# Server already running hone ke baad:
npm run electron
# Ya server + Electron ek sath:
npm run electron-start
```

**Note:** Default port 3001 hai (port 3000 pe doosra project chalta hai)

## Current Features
- User authentication system (Admin/Staff roles) — bcrypt passwords, session-based
- Dashboard with charts and analytics (Pie, Bar, Doughnut, Line)
- Add/edit/delete complaints with **resident name** field
- Filter complaints by date/trade/status/**priority**
- Daily, monthly, custom date range reports
- Export to CSV and **Excel (.xlsx)**
- Print reports and individual complaint slips
- **Priority levels** (High/Medium/Low) with color-coded badges
- **Push notifications** for new complaints and status updates
- **PWA support** (installable as desktop/mobile app)
- **Firebase sync** for cloud backup
- **Offline mode** with service worker
- **Electron desktop app**
- **Complaint history/audit trail** — tracks every change with who changed what and when
- Dark mode + Urdu/English language toggle
- **Pagination** (50/page, server-side limit/offset on GET /api/complaints — response `{complaints, total}` only when limit param diya ho, warna plain array)
- **Bulk status update** (multi-select + PUT /api/complaints/bulk-status — route /:id se PEHLE defined hai, order matter karta hai)
- **Login rate limiting** (5 failed attempts → 15 min lockout, in-memory per IP+username)
- **WhatsApp link** on contact numbers (PK format: 0300... → 92300...)
- **Copy complaint ID** button on cards
- XSS-escaped PDF generation (esc() helper in server.js)
- **Resident name is optional** (schema `DEFAULT ''`, no required attribute/validation)
- Search box (`realTimeSearch()`) is debounced (300ms) and uses server-side search via `applyFilters()` — searches the FULL dataset, not just the current page

## UI Design System ("Site Register / Work Order" theme)
Frontend ki visual identity maintenance-register / work-order style hai — saara
theming CSS custom properties mein hai, koi framework nahi.
- **Fonts:** Space Grotesk (display/headings), Inter (body), IBM Plex Mono
  (complaint IDs, dates, stat figures). index.html mein Google Fonts se load.
- **Palette (light):** Signal Amber `--primary #C97F1B`, ink navy
  `--ink #1B2A38`, blueprint-paper bg `--bg #EDF1F2`, Safety Red
  `--danger #C3402E`, Circuit Teal `--success #2F8F7A`.
- **Ahem token:** `--sidebar-bg` = hamesha dark sidebar/login surface.
  **`--ink` ko surface ke liye istemal na karein** — dark mode mein `--ink`
  light ho jata hai (wo text/heading color hai), is liye surfaces `--sidebar-bg`
  hi use karein.
- **Signature elements:** complaint cards perforated ticket-stub jaise mono
  stamped IDs ke sath; stat cards par folder-tab colored left edge (CSS
  `:has()` se); priority/status soft pills nahi, bordered stamps.
- **Constraint:** styling sirf CSS-only. Restyle karte waqt IDs, onclick
  handlers, `data-key` i18n attributes, ya `body.rtl` structure na badlein.

## Trade Types
Plumber, Electrician, Carpenter, Painter, Sweeper, Mason, Gardener, Sewerage

## Database Schema
- users (id, username, password_hash, full_name, role, is_active, created_at)
- complaints (id, date, resident_name, flat_number, contact_number, trade_type, complaint_description, status, priority, assigned_to, completed_date, remarks, created_by, created_at)
- trades (id, name, is_active)
- complaint_history (id, complaint_id, changed_by, changed_by_name, field_changed, old_value, new_value, notes, changed_at)

## Known Issues
- **`public/icons.css` hi tamam icons ka wahid zariya hai** — Font Awesome
  kahin se load nahi hoti, ye chhoti offline emoji file hi sab icons deti hai.
  Markup mein koi naya `fa-*` class istemal karein to **pehle icons.css mein
  uska `::before { content: "..." }` add karna zaroori hai**, warna icon
  bilkul khali (invisible) rahega — aur agar us par background ho to sirf
  rangeen khali murabba nazar aata hai.
- **`initializeDatabase()` mein `db.serialize()` lazmi hai** — `node-sqlite3` statements PARALLEL chalata hai. Bina serialize ke `CREATE INDEX ... ON complaints(...)` (server.js ~line 172) `CREATE TABLE complaints` (~line 124) se pehle chal jati hai aur **khali database par** crash: `SQLITE_ERROR: no such table: main.complaints`. Purani database par masla nazar nahi aata kyunke table pehle se mojood hota hai — is liye ye bug sirf fresh install / db delete karne par phatta hai. 04-08-2026 ko fix kiya (+ har CREATE par error callback laga diya, warna ghalti chup-chaap guzar jati thi).
- Browser cache aggressively caches app.js — use Ctrl+Shift+R or incognito for testing
- **PWA service worker (`public/service-worker.js`) caches index.html cache-first** — jab bhi index.html/CSS/koi non-JS file badle, `CACHE_NAME` bhi bump karna zaroori hai, warna purana cached HTML serve hota rehta hai chahe file disk pe fix ho chuki ho (JS files khud network-first hain, is liye unko sirf ?v= bump kaafi hai)
- Port 3001 (port 3000 pe doosra project chalta hai)
- Electron app bhi port 3001 pe connect karti hai

## Security Notes
- Default credentials NOT shown on login page (remove from code if added back)
- No auto-login — server session verify hoti hai har baar
- Backup path uses os.homedir() — no hardcoded user path

## Future Ideas
- SMS notifications
- Photo attachments (Firebase Storage ready)
- Deploy online (Heroku/DigitalOcean)
- Excel import for bulk complaints

## Recent Changes (2026-08-04)
- **"Site Register / Work Order" theme merge kiya** — ye theme pehle sirf
  `D:\colony-complaints` copy mein thi (07-07-2026 ka reskin) jabke
  functionality is OneDrive copy mein thi. Ab dono yahan hain aur **aage ka
  saara kaam sirf isi OneDrive copy par hoga; D wali copy purani samjhein.**
  - `public/styles.css` — D ki themed file (2759 lines) base banayi, uske
    aakhir mein is copy ka apna 147-line tail (`.history-*` timeline,
    priority-filter option colors, `.btn-excel`) jor diya. Total 2907 lines.
  - `public/index.html` — Space Grotesk + IBM Plex Mono fonts link,
    `styles.css?v=1.4.0`, `theme-color` → `#C97F1B`.
  - `public/manifest.json` — theme/background colors amber + ink navy.
  - `public/app.js`, `public/clear-cache.html` — print slip / receipt window
    ke inline indigo colors (`#4f46e5`/`#4338ca`) amber (`#C97F1B`/`#A8690F`)
    kar diye taake printed slips bhi app se match karein.
  - `public/service-worker.js` — `CACHE_NAME` v6 → **v7** (cache-first HTML
    ki wajah se lazmi tha).
- Audit kiya ke merge mein koi CSS rule zaya to nahi hui — markup ki har class
  merged stylesheet ke khilaf check ki. Sirf `.btn-copy-id` ka koi rule nahi
  (app.js:927), magar us button par poore inline styles hain to farq nahi parta.
- **Fresh-database crash fix** — `initializeDatabase()` mein `db.serialize()`
  add kiya (details Known Issues mein) aur har `CREATE TABLE`/`CREATE INDEX`
  par error callback laga diya. Purani corrupt db `complaints-broken.db` ke
  naam se rakhi hui hai; nayi db chal rahi hai (sirf sample data tha).
- **Browser verification ke doran mile 4 aur bugs — sab fix ho gaye:**
  1. `public/icons.css` mein **24 icons define hi nahi thay** (Font Awesome
     load nahi hoti, ye chhoti offline emoji file hi sab kuch hai). Sab se
     numayan: hamburger button naranji **khali murabba** dikhta tha kyunke
     `fa-bars` missing thi. Sab add kar diye (`fa-bars ☰`, `fa-times`,
     `fa-search`, `fa-moon`, `fa-sun`, `fa-history`, `fa-sync`, `fa-key`,
     `fa-flag`, `fa-file-excel` waghera). `icons.css?v=1.1.0` kar diya.
  2. `loadRecentComplaints()` (app.js ~line 528) — dashboard ki "Recent
     Complaints" table hamesha khali thi. Wajah: `limit` param dene par server
     `{complaints, total, limit, offset}` deta hai, array nahi. Ab dono
     shakleein handle hoti hain. **Ye purana bug tha, theme merge se ta'alluq
     nahi.**
  3. **Dark mode ke form inputs safed thay** — `.form-input/.form-select/
     .form-textarea` mein `background`/`color` set hi nahi thay, browser ka
     default safed box aata tha. Ab `var(--card-bg)` / `var(--text)`, sath
     placeholder aur date-picker icon ka dark fix bhi.
  4. **Overdue Complaints card ka header dark mode mein safed patti** —
     index.html mein inline `#fef2f2` tha. Ab `.card-header-alert` +
     `.badge-alert-count` classes (styles.css ke aakhir mein), theme-aware.
     Sath hi `.overdue-card`, `.history-old/.history-new`, `.highlight`,
     dropdown danger hover ke dark-mode variants bhi add kiye.
  - Version bumps: `styles.css?v=1.4.2`, `icons.css?v=1.1.0`,
    `app.js?v=1.4.3`, service worker `CACHE_NAME` → **v10**.

## Kal ke liye pending (05-08-2026)
- **Urdu/RTL toggle:** function `toggleLanguage()` khud theek chalta hai
  (console se call karne par `body.rtl` lagti hai, `dir=rtl`, texts Urdu ho
  jate hain) magar **header ke button par click karne se kuch nahi hota** —
  Playwright ne click to kiya, koi console error nahi aaya. Abhi verify nahi
  ho saka; kal button ka click handler dekhna hai.
- **Language button ka icon ghalat hai** — `index.html:120` par
  `<i class="fas fa-moon" id="lang-icon">` hai (chaand — theme button jaisa).
  `fa-globe` 🌐 hona chahiye. `applyLanguage()` (app.js:368,371) bhi dono
  branches mein `fa-moon` hi set karta hai.
- **Admin ka password badla hua hai** — `admin/admin123` ab kaam nahi karta
  (401). `staff/staff123` chalta hai. Testing `staff` se ki gayi. Agar admin
  ka password yaad na ho to reset karna parega.
- Abhi tak browser mein test nahi hua: complaint history timeline, bulk-select
  checkbox, Excel export, print slip.

## Last Modified
Date: 2026-08-04
