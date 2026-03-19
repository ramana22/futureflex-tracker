# FutureFlux Job Tracker

A React + Vite dashboard for tracking job applications via the FutureFlux API, with Google Sheets integration and full duplicate detection.

## Features

- **Dashboard** — stats overview and recent applications
- **Applications** — filter by Today / This Week / This Month / All / Date Range · search · sort · dup filter
- **Student Profile** — full resume data from `getStudentData` API
- **Duplicates** — grouped by Job ID and by Company + Title
- **Sync History** — every fetch event logged
- **Settings** — Apps Script URL, API config, preferences, export

## Local Development

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

### Step 1 — Update the base URL

In `vite.config.js`, change `futureflux-tracker` to your actual GitHub **repo name**:

```js
base: '/YOUR-REPO-NAME/',
```

### Step 2 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages

Go to your repo → **Settings → Pages → Source → GitHub Actions**

Every push to `main` will auto-build and deploy. Your site will be live at:
```
https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/
```

## Google Apps Script Setup

1. Create a Google Sheet — copy the **Spreadsheet ID** from the URL
2. Open [script.google.com](https://script.google.com) → New Project
3. Paste the contents of `apps-script.gs`
4. Replace `YOUR_SPREADSHEET_ID_HERE` with your Sheet ID
5. **Deploy → New Deployment → Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the Web App URL
7. In the dashboard → **Settings** → paste the URL → **Save**

> ⚠️ Always use **New Deployment** when you change the script code. Editing an existing deployment does not update the live version.

## File Structure

```
futureflux-tracker/
├── src/
│   ├── App.jsx                  # Root component, sync logic, routing
│   ├── main.jsx                 # React entry point
│   ├── styles.css               # All styles (CSS variables, components)
│   ├── hooks/
│   │   ├── useStore.js          # State, callScript, getDups, period helpers
│   │   └── useToast.jsx         # Toast notification context
│   ├── components/
│   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   └── UI.jsx               # Shared: Table, Pills, EmptyState, DupGroup
│   └── pages/
│       ├── Dashboard.jsx
│       ├── Applications.jsx     # Period tabs + date range filter
│       ├── Profile.jsx          # Student profile from getStudentData
│       ├── Duplicates.jsx       # Dup by Job ID + Company+Title
│       ├── SyncHistory.jsx
│       └── Settings.jsx
├── apps-script.gs               # Google Apps Script backend
├── vite.config.js               # Vite config (update base for your repo)
├── index.html
├── package.json
└── .github/
    └── workflows/
        └── deploy.yml           # Auto-deploy to GitHub Pages on push
```
