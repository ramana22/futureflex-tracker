import { useState } from 'react'
import { getDups } from '../hooks/useStore'
import { DupGroup, EmptyState } from '../components/UI'

const TABS = [
  { key: 'jobid', label: '🔴 Dup — Job ID' },
  { key: 'title', label: '🟡 Dup — Company + Title' },
  { key: 'all',   label: '📋 All Flagged' },
]

export default function Duplicates({ jobs }) {
  const [tab, setTab] = useState('jobid')
  const d = getDups(jobs)
  const jg = Object.entries(d.dId)
  const tg = Object.entries(d.dT)

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Duplicate Detection</div>
        <div className="page-desc">Records flagged by Job ID or Company + Title</div>
      </div>

      {/* Summary banner */}
      {!jobs.length ? (
        <div className="alert alert-teal"><span>ℹ</span> No data — click Sync Now or Demo.</div>
      ) : (!jg.length && !tg.length) ? (
        <div className="alert alert-teal"><span>✅</span> No duplicates across all {jobs.length} records — everything is clean!</div>
      ) : (
        <div className="alert alert-amber">
          <span>⚠️</span>
          <span>
            <strong>{jg.length}</strong> duplicate Job ID group(s) affecting <strong>{d.sId.size}</strong> records ·{' '}
            <strong>{tg.length}</strong> duplicate Company+Title group(s) affecting <strong>{d.sT.size}</strong> records
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="dup-tabs">
        {TABS.map(t => (
          <button key={t.key} className={`dup-tab${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {(tab === 'jobid' || tab === 'all') && (
        <>
          {tab === 'all' && jg.length > 0 && (
            <div style={{ fontFamily: 'var(--fd)', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--red)' }}>
              🔴 Duplicates by Job ID
            </div>
          )}
          {jg.length === 0 && tab === 'jobid' ? (
            <EmptyState icon="✅" title="No Job ID duplicates" desc="All Job IDs are unique." />
          ) : (
            jg.map(([k, recs]) => (
              <DupGroup key={k} title={`Job ID: ${k}`} meta={`${recs.length} records share this Job ID`} records={recs} color="red" allJobs={jobs} />
            ))
          )}
        </>
      )}

      {(tab === 'title' || tab === 'all') && (
        <>
          {tab === 'all' && tg.length > 0 && (
            <div style={{ fontFamily: 'var(--fd)', fontWeight: 700, fontSize: 15, margin: '20px 0 12px', color: 'var(--amber)' }}>
              🟡 Duplicates by Company + Title
            </div>
          )}
          {tg.length === 0 && tab === 'title' ? (
            <EmptyState icon="✅" title="No Company+Title duplicates" desc="All combinations are unique." />
          ) : (
            tg.map(([k, recs]) => (
              <DupGroup
                key={k}
                title={`${recs[0].company || ''} — "${recs[0].title || ''}"`}
                meta={`${recs.length} records share this company + title`}
                records={recs} color="amber" allJobs={jobs}
              />
            ))
          )}
        </>
      )}
    </div>
  )
}
