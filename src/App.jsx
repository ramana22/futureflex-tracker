import { useState } from 'react'
import { ToastProvider, useToast } from './hooks/useToast'
import { useStore, callScript, getDups } from './hooks/useStore'
import Sidebar      from './components/Sidebar'
import Dashboard    from './pages/Dashboard'
import Applications from './pages/Applications'
import Profile      from './pages/Profile'
import Duplicates   from './pages/Duplicates'
import SyncHistory  from './pages/SyncHistory'
import Settings     from './pages/Settings'

const PAGE_META = {
  dashboard:    { title: 'Dashboard',       sub: 'Overview of your job applications' },
  applications: { title: 'Applications',    sub: 'Filter by period, search and sort' },
  profile:      { title: 'Student Profile', sub: 'Details from getStudentData API' },
  duplicates:   { title: 'Duplicates',      sub: 'Records flagged by Job ID or Company + Title' },
  sync:         { title: 'Sync History',    sub: 'Every fetch and Sheets save event' },
  settings:     { title: 'Settings',        sub: 'Configure Apps Script, APIs, and preferences' },
}

// Bottom nav items (subset — most important 5)
const BOTTOM_NAV = [
  { id: 'dashboard',    label: 'Home',    icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="11" y="2" width="7" height="7" rx="1.5"/><rect x="2" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/></svg> },
  { id: 'applications', label: 'Jobs',    icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 8h6M7 11h4"/></svg> },
  { id: 'profile',      label: 'Profile', icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="7" r="3.5"/><path d="M3 17c0-3.3 3.1-6 7-6s7 2.7 7 6"/></svg> },
  { id: 'duplicates',   label: 'Dups',    icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="7" y="3" width="10" height="12" rx="1.5"/><rect x="3" y="5" width="10" height="12" rx="1.5"/></svg>, badge: true },
  { id: 'settings',     label: 'Settings',icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="10" r="2.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.9 4.9l1.4 1.4M13.7 13.7l1.4 1.4M4.9 15.1l1.4-1.4M13.7 6.3l1.4-1.4"/></svg> },
]

function Inner() {
  const toast = useToast()
  const { jobs, rawBuckets, profile, hist, cfg, saveCfg, addHist, clearHist, applyData, loadDemo, clearCache } = useStore()

  const [page,        setPage]        = useState('dashboard')
  const [userId,      setUserId]      = useState('+19402480919')
  const [syncing,     setSyncing]     = useState(false)
  const [syncState,   setSyncState]   = useState('')
  const [syncLabel,   setSyncLabel]   = useState('Not synced')
  const [bannerUrl,   setBannerUrl]   = useState(cfg.script || '')
  const [showBanner,  setShowBanner]  = useState(!cfg.script)
  const [mobileOpen,  setMobileOpen]  = useState(false)

  const meta     = PAGE_META[page] || {}
  const d        = getDups(jobs)
  const dupCount = Object.keys(d.dId).length + Object.keys(d.dT).length

  function handleBannerUrl(v) {
    setBannerUrl(v)
    saveCfg({ script: v })
    if (v) setShowBanner(false)
  }

  function navigateTo(id) {
    setPage(id)
    setMobileOpen(false)
  }

  async function doSync() {
    if (!userId.trim()) { toast('Enter a User ID first', 'error'); return }
    const scriptUrl = cfg.script || bannerUrl
    if (!scriptUrl) {
      toast('⚠ Paste your Apps Script URL first', 'warning', 5000)
      setShowBanner(true); return
    }
    setSyncing(true)
    setSyncState('go'); setSyncLabel('Syncing…')
    const t0  = Date.now()
    const log = { ts: new Date().toISOString(), userId: userId.trim(), status: 'ok', jobCount: 0, saved: 0, skipped: 0, note: '' }
    try {
      const data = await callScript(scriptUrl, { action: 'fetchAndSave', userId: userId.trim() })
      if (!data.success) throw new Error(data.error || 'success: false')
      applyData(data)
      log.jobCount = (data.jobs || []).length
      log.saved    = data.newJobsSaved   || 0
      log.skipped  = data.dupJobsSkipped || 0
      log.note     = `Done in ${Date.now() - t0}ms · ${log.saved} saved · ${log.skipped} dups skipped`
      setSyncState('ok'); setSyncLabel(`Synced ${new Date().toLocaleTimeString()}`)
      toast(`✅ Synced ${log.jobCount} jobs · ${log.saved} saved`, 'success')
    } catch (err) {
      log.status = 'error'; log.note = err.message
      setSyncState('err'); setSyncLabel('Sync failed')
      if (err.message === 'NO_SCRIPT_URL') toast('Paste your Apps Script URL first', 'warning')
      else if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError'))
        toast('❌ Network error — check script is deployed as Anyone', 'error', 8000)
      else toast('❌ ' + err.message, 'error', 7000)
      loadDemo()
    }
    addHist(log)
    setSyncing(false)
  }

  const SyncIcon = (
    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M4 10a6 6 0 0112 0"/><path d="M4 7v3h3"/><path d="M16 13v-3h-3"/>
    </svg>
  )

  const HamburgerIcon = (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 5h14M3 10h14M3 15h14"/>
    </svg>
  )

  return (
    <div className="shell">
      {/* SIDEBAR (desktop + tablet + mobile drawer) */}
      <Sidebar
        page={page}
        setPage={navigateTo}
        dupCount={dupCount}
        syncState={syncState}
        syncLabel={syncLabel}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="content">
        {/* ── TOPBAR ── */}
        <div className="topbar">
          {/* Hamburger — mobile only */}
          <button className="menu-btn" onClick={() => setMobileOpen(o => !o)} aria-label="Menu">
            {HamburgerIcon}
          </button>

          <div className="topbar-info">
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">{meta.sub}</div>
          </div>

          <div className="uid-wrap">
            <label>User ID</label>
            <input
              type="tel"
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="+1…"
            />
          </div>

          <button
            className="btn btn-outline btn-sm"
            onClick={() => { loadDemo(); toast('⚡ Demo loaded', '', 4000) }}
          >
            ⚡ Demo
          </button>

          <button className="btn btn-teal btn-sm" disabled={syncing} onClick={doSync}>
            {syncing ? <span className="spinner" /> : SyncIcon}
            {syncing ? 'Syncing…' : 'Sync Now'}
          </button>
        </div>

        {/* ── SETUP BANNER ── */}
        {showBanner && (
          <div className="setup-banner">
            <div>
              <strong>⚙️ Paste your Apps Script URL to begin</strong>
              <p>All API calls go through Google — no CORS issues</p>
            </div>
            <div className="banner-input-row">
              <input
                type="url"
                value={bannerUrl}
                onChange={e => handleBannerUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/…/exec"
              />
              <button className="btn btn-teal btn-sm" onClick={doSync}>Sync</button>
              <button className="btn btn-outline btn-sm" onClick={() => navigateTo('settings')}>Guide</button>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--amber)', flexShrink: 0, lineHeight: 1 }}
            >✕</button>
          </div>
        )}

        {/* ── PAGE CONTENT ── */}
        <div className="page-scroll">
          {page === 'dashboard'    && <Dashboard    jobs={jobs} profile={profile} rawBuckets={rawBuckets} setPage={navigateTo} />}
          {page === 'applications' && <Applications jobs={jobs} rawBuckets={rawBuckets} />}
          {page === 'profile'      && <Profile      profile={profile} userId={userId} />}
          {page === 'duplicates'   && <Duplicates   jobs={jobs} />}
          {page === 'sync'         && <SyncHistory  hist={hist} clearHist={clearHist} />}
          {page === 'settings'     && (
            <Settings
              cfg={cfg}
              saveCfg={saveCfg}
              clearCache={clearCache}
              jobs={jobs}
              profile={profile}
            />
          )}
        </div>
      </div>

      {/* ── BOTTOM NAV — mobile only ── */}
      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          {BOTTOM_NAV.map(n => (
            <button
              key={n.id}
              className={`bottom-nav-item${page === n.id ? ' active' : ''}`}
              onClick={() => navigateTo(n.id)}
            >
              {n.badge && dupCount > 0 && (
                <span className="bottom-nav-badge">{dupCount > 9 ? '9+' : dupCount}</span>
              )}
              {n.icon}
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Inner />
    </ToastProvider>
  )
}
