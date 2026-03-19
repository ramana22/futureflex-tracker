import { StatCard, JobsTable, EmptyState, DupPill } from '../components/UI'
import { getDups } from '../hooks/useStore'

export default function Dashboard({ jobs, profile, rawBuckets, setPage }) {
  const d = getDups(jobs)
  const dupGroups = Object.keys(d.dId).length + Object.keys(d.dT).length
  const recent = [...jobs].sort((a, b) => new Date(b.created) - new Date(a.created)).slice(0, 5)

  const todayCount = profile?.today ?? rawBuckets.today.length
  const weekCount  = profile?.week  ?? rawBuckets.week.length

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Overview</div>
        <div className="page-desc">All job application activity at a glance</div>
      </div>

      <div className="stat-grid">
        <StatCard icon="📋" value={jobs.length} label="Total Applications" colorClass="si-teal" />
        <StatCard icon="📅" value={todayCount}  label="Applied Today"       colorClass="si-blue" />
        <StatCard icon="📆" value={weekCount}   label="This Week"           colorClass="si-amber" />
        <StatCard icon="⚠️" value={dupGroups}   label="Duplicate Groups"    colorClass="si-red" />
      </div>

      <div className="page-header" style={{ marginTop: 4 }}>
        <div className="page-title" style={{ fontSize: 16 }}>Recent Applications</div>
      </div>

      {recent.length === 0 ? (
        <EmptyState icon="🔄" title="No data yet" desc='Click "Sync Now" or "⚡ Demo" to get started' />
      ) : (
        <JobsTable
          rows={recent}
          allJobs={jobs}
          sortCol="created"
          sortDir="desc"
          onSort={() => {}}
          footer={
            <span>5 most recent ·{' '}
              <a href="#" onClick={e => { e.preventDefault(); setPage('applications') }} style={{ color: 'var(--teal)' }}>
                View all →
              </a>
            </span>
          }
        />
      )}
    </div>
  )
}
