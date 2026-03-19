import { EmptyState } from '../components/UI'

export default function SyncHistory({ hist, clearHist }) {
  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Sync History</div>
        <div className="page-desc">Every fetch and Sheets save event</div>
      </div>

      <div className="toolbar" style={{ marginBottom: 16 }}>
        <button className="btn btn-outline btn-sm" onClick={clearHist}>🗑 Clear History</button>
      </div>

      {hist.length === 0 ? (
        <EmptyState icon="📡" title="No history" desc="Events appear after syncing" />
      ) : (
        <div className="timeline">
          {hist.map(h => {
            const icon = h.status === 'ok' ? '✅' : h.status === 'error' ? '❌' : '⚠️'
            const cls  = h.status === 'ok' ? 'tl-ok' : h.status === 'error' ? 'tl-err' : 'tl-wn'
            const time = new Date(h.ts).toLocaleString('en-US', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
            })
            return (
              <div key={h.ts + h.note} className="timeline-item">
                <div className={`tl-icon ${cls}`}>{icon}</div>
                <div>
                  <div className="tl-title">
                    {h.status === 'ok' ? 'Sync successful' : h.status === 'error' ? 'Sync failed' : 'Warning'} — {h.userId}
                  </div>
                  <div className="tl-meta">
                    {h.jobCount || 0} jobs · {h.saved || 0} saved · {h.skipped || 0} skipped · {h.note || ''}
                  </div>
                </div>
                <div className="tl-time">{time}</div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
