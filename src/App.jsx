import { useState } from 'react'
import { ToastProvider, useToast } from './hooks/useToast'
import { useStore, callScript, getDups } from './hooks/useStore'
import Sidebar     from './components/Sidebar'
import Dashboard   from './pages/Dashboard'
import Applications from './pages/Applications'
import Profile     from './pages/Profile'
import Duplicates  from './pages/Duplicates'
import SyncHistory from './pages/SyncHistory'
import Settings    from './pages/Settings'

const PAGE_META = {
  dashboard:    { title: 'Dashboard',       sub: 'Overview of your job applications' },
  applications: { title: 'Applications',    sub: 'Filter by time period, search, and sort' },
  profile:      { title: 'Student Profile', sub: 'Details from getStudentData API' },
  duplicates:   { title: 'Duplicates',      sub: 'Records flagged by Job ID or Company + Title' },
  sync:         { title: 'Sync History',    sub: 'Every fetch and Sheets save event' },
  settings:     { title: 'Settings',        sub: 'Configure Apps Script, APIs, and preferences' },
}

function Inner() {
  const toast = useToast()
  const { jobs, rawBuckets, profile, hist, cfg, saveCfg, addHist, clearHist, applyData, loadDemo, clearCache } = useStore()

  const [page,    setPage]    = useState('dashboard')
  const [userId,  setUserId]  = useState('+19402480919')
  const [syncing, setSyncing] = useState(false)
  const [syncState, setSyncState] = useState('') // ok | err | go
  const [syncLabel, setSyncLabel] = useState('Not synced')
  const [bannerUrl, setBannerUrl] = useState(cfg.script || '')
  const [showBanner, setShowBanner] = useState(!cfg.script)

  const meta = PAGE_META[page] || {}
  const d = getDups(jobs)
  const dupCount = Object.keys(d.dId).length + Object.keys(d.dT).length

  function handleBannerUrl(v) {
    setBannerUrl(v)
    saveCfg({ script: v })
    if (v) setShowBanner(false)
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
      setSyncState('ok'); setSyncLabel(`Last synced ${new Date().toLocaleTimeString()}`)
      toast(`✅ Synced ${log.jobCount} jobs · ${log.saved} saved to Sheets`, 'success')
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

  return (
    <div className="shell">
      <Sidebar
        page={page}
        setPage={setPage}
        dupCount={dupCount}
        syncState={syncState}
        syncLabel={syncLabel}
      />

      <div className="content">
        {/* TOPBAR */}
        <div className="topbar">
          <div className="topbar-info">
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">{meta.sub}</div>
          </div>
          <div className="uid-wrap">
            <label>User ID</label>
            <input
              type="text"
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="+1…"
            />
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => { loadDemo(); toast('⚡ Demo loaded — includes intentional duplicates', '', 5000) }}>
            ⚡ Demo
          </button>
          <button className="btn btn-teal btn-sm" disabled={syncing} onClick={doSync}>
            {syncing ? <span className="spinner" /> : SyncIcon}
            {syncing ? 'Syncing…' : 'Sync Now'}
          </button>
        </div>

        {/* SETUP BANNER */}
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
              <button className="btn btn-teal btn-sm" onClick={doSync}>Sync Now</button>
              <button className="btn btn-outline btn-sm" onClick={() => setPage('settings')}>Guide</button>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--amber)', flexShrink: 0 }}
            >✕</button>
          </div>
        )}

        {/* PAGE CONTENT */}
        <div className="page-scroll">
          {page === 'dashboard'    && <Dashboard    jobs={jobs} profile={profile} rawBuckets={rawBuckets} setPage={setPage} />}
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
