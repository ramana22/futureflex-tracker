import { useState } from 'react'
import { getDups } from '../hooks/useStore'

// ── DUP PILL ──
export function DupPill({ job, allJobs }) {
  const { sId, sT } = getDups(allJobs)
  const bi = sId.has(job._id), bt = sT.has(job._id)
  if (bi && bt) return <span className="pill pill-red">⚠ Job ID + Title</span>
  if (bi)       return <span className="pill pill-red">⚠ Dup Job ID</span>
  if (bt)       return <span className="pill pill-amber">⚠ Dup Title</span>
  return              <span className="pill pill-teal">✓ Unique</span>
}

// ── CO CHIP ──
export function CoChip({ company }) {
  const initials = (company || '?').slice(0, 2).toUpperCase()
  return (
    <span className="co-chip">
      <span className="co-av">{initials}</span>
      {company || '—'}
    </span>
  )
}

// ── EMPTY STATE ──
export function EmptyState({ icon = '📭', title, desc }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {desc && <p>{desc}</p>}
    </div>
  )
}

// ── STAT CARD ──
export function StatCard({ icon, value, label, colorClass }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${colorClass}`}>{icon}</div>
      <div className="stat-val">{value ?? '—'}</div>
      <div className="stat-lbl">{label}</div>
    </div>
  )
}

// ── JOBS TABLE ──
export function JobsTable({ rows, allJobs, sortCol, sortDir, onSort, footer }) {
  const cols = [
    { key: 'jobId',   label: 'Job ID' },
    { key: 'title',   label: 'Title' },
    { key: 'company', label: 'Company' },
    { key: null,      label: 'Applied By' },
    { key: 'created', label: 'Date' },
    { key: null,      label: 'Status' },
  ]
  const { sId, sT } = getDups(allJobs)

  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} onClick={() => c.key && onSort(c.key)}>
                {c.label}
                {c.key && (
                  <span className={`sort-arrow${sortCol === c.key ? ' on' : ''}`}>
                    {sortCol === c.key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ⇅'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(j => {
            const bi = sId.has(j._id), bt = sT.has(j._id)
            const rc = bi ? 'row-dup-jobid' : bt ? 'row-dup-title' : ''
            const dt = j.created
              ? new Date(j.created).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
              : '—'
            return (
              <tr key={j._id} className={rc}>
                <td><code style={{ fontSize: 11, color: 'var(--muted)' }}>{j.jobId || '—'}</code></td>
                <td><strong>{j.title || '—'}</strong></td>
                <td><CoChip company={j.company} /></td>
                <td><span className="pill pill-muted">{j.clerkid || '—'}</span></td>
                <td style={{ color: 'var(--muted)', fontSize: 12 }}>{dt}</td>
                <td><DupPill job={j} allJobs={allJobs} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {footer && <div className="table-footer">{footer}</div>}
    </div>
  )
}

// ── DUP GROUP (collapsible) ──
export function DupGroup({ title, meta, records, color, allJobs }) {
  const [open, setOpen] = useState(true)
  const thStyle = { padding: '9px 13px', fontSize: 10, fontWeight: 700, color: 'var(--muted)', letterSpacing: '.8px', textTransform: 'uppercase', background: 'var(--bg2)', textAlign: 'left', borderBottom: '1px solid var(--border)' }

  return (
    <div className="dup-group">
      <div className="dup-group-header" onClick={() => setOpen(o => !o)}>
        <span className={`pill ${color === 'red' ? 'pill-red' : 'pill-amber'}`} style={{ fontSize: 12 }}>{records.length}×</span>
        <span className="dup-group-title">{title}</span>
        <span className="dup-group-meta">{meta}</span>
        <span className={`dup-expand-icon${open ? '' : ' collapsed'}`}>▾</span>
      </div>
      {open && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Record ID', 'Job ID', 'Title', 'Company', 'Date', 'Flag'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map(j => {
              const dt = j.created ? new Date(j.created).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
              return (
                <tr key={j._id}>
                  <td style={{ padding: '11px 13px', fontSize: 10, color: 'var(--muted)', wordBreak: 'break-all', borderBottom: '1px solid var(--border)' }}>
                    <code>{j._id || '—'}</code>
                  </td>
                  <td style={{ padding: '11px 13px', borderBottom: '1px solid var(--border)' }}>
                    <code style={{ fontSize: 11, color: `var(--${color})` }}>{j.jobId || '—'}</code>
                  </td>
                  <td style={{ padding: '11px 13px', borderBottom: '1px solid var(--border)' }}><strong>{j.title || '—'}</strong></td>
                  <td style={{ padding: '11px 13px', borderBottom: '1px solid var(--border)' }}><CoChip company={j.company} /></td>
                  <td style={{ padding: '11px 13px', fontSize: 12, color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>{dt}</td>
                  <td style={{ padding: '11px 13px', borderBottom: '1px solid var(--border)' }}>
                    <span className={`pill ${color === 'red' ? 'pill-red' : 'pill-amber'}`}>Duplicate</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
