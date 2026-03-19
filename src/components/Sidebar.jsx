import React from 'react'

const NAV = [
  { id: 'dashboard',    label: 'Dashboard',       icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="11" y="2" width="7" height="7" rx="1.5"/><rect x="2" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/></svg> },
  { id: 'applications', label: 'Applications',    icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 8h6M7 11h4"/></svg> },
  { id: 'profile',      label: 'Student Profile', icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="7" r="3.5"/><path d="M3 17c0-3.3 3.1-6 7-6s7 2.7 7 6"/></svg> },
  { id: 'duplicates',   label: 'Duplicates',      icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="7" y="3" width="10" height="12" rx="1.5"/><rect x="3" y="5" width="10" height="12" rx="1.5"/></svg>, badge: true },
  { id: 'sync',         label: 'Sync History',    icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 10a6 6 0 0112 0"/><path d="M4 7v3h3"/><path d="M16 13v-3h-3"/></svg> },
  { id: 'settings',     label: 'Settings',        icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10" cy="10" r="2.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.9 4.9l1.4 1.4M13.7 13.7l1.4 1.4M4.9 15.1l1.4-1.4M13.7 6.3l1.4-1.4"/></svg>, sep: true },
]

export default function Sidebar({ page, setPage, dupCount, syncState, syncLabel, mobileOpen, onClose }) {
  function handleNav(id) {
    setPage(id)
    if (onClose) onClose()
  }

  return (
    <>
      {/* Overlay for mobile drawer */}
      <div
        className={`drawer-overlay${mobileOpen ? ' open' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar${mobileOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-mark">Future<em>Flux</em></div>
          <div className="logo-sub">Job Tracker</div>
        </div>

        <nav className="nav-list">
          {NAV.map(n => (
            <React.Fragment key={n.id}>
              {n.sep && <div className="nav-label" style={{ marginTop: 8 }}>Account</div>}
              <button
                className={`nav-item${page === n.id ? ' active' : ''}`}
                onClick={() => handleNav(n.id)}
              >
                {n.icon}
                <span>{n.label}</span>
                {n.badge && dupCount > 0 && (
                  <span className="nav-badge">{dupCount}</span>
                )}
              </button>
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sync-status">
            <div className={`sync-dot ${syncState}`} />
            <span>{syncLabel}</span>
          </div>
        </div>
      </aside>
    </>
  )
}
