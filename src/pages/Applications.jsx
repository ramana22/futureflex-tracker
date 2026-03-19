import { useState, useMemo } from 'react'
import { JobsTable, EmptyState } from '../components/UI'
import { getDups, getJobsForPeriod } from '../hooks/useStore'

const PERIODS = [
  { key: 'today', label: 'Today',      cls: 't-today' },
  { key: 'week',  label: 'This Week',  cls: 't-week' },
  { key: 'month', label: 'This Month', cls: 't-month' },
  { key: 'all',   label: 'All',        cls: 't-all' },
  { key: 'range', label: '📅 Date Range', cls: 't-range' },
]

export default function Applications({ jobs, rawBuckets }) {
  const [period,   setPeriod]   = useState('all')
  const [search,   setSearch]   = useState('')
  const [sortCol,  setSortCol]  = useState('created')
  const [sortDir,  setSortDir]  = useState('desc')
  const [dupFilt,  setDupFilt]  = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo,   setDateTo]   = useState('')

  function handleSort(col) {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  // Period counts
  const counts = useMemo(() => ({
    today: rawBuckets.today.length || getJobsForPeriod(jobs, rawBuckets, 'today', '', '').length,
    week:  rawBuckets.week.length  || getJobsForPeriod(jobs, rawBuckets, 'week',  '', '').length,
    month: rawBuckets.month.length || getJobsForPeriod(jobs, rawBuckets, 'month', '', '').length,
    all:   jobs.length,
  }), [jobs, rawBuckets])

  const d = getDups(jobs)

  const filteredRows = useMemo(() => {
    let rows = getJobsForPeriod(jobs, rawBuckets, period, dateFrom, dateTo)
    const q = search.toLowerCase()
    if (q) rows = rows.filter(j =>
      [j.title, j.company, j.jobId, j._id, j.clerkid].some(v => String(v || '').toLowerCase().includes(q))
    )
    if (dupFilt === 'unique') rows = rows.filter(j => !d.sId.has(j._id) && !d.sT.has(j._id))
    if (dupFilt === 'dup')    rows = rows.filter(j => d.sId.has(j._id) || d.sT.has(j._id))
    rows = [...rows].sort((a, b) => {
      let va = a[sortCol] || '', vb = b[sortCol] || ''
      if (sortCol === 'created') { va = new Date(va); vb = new Date(vb) }
      return va < vb ? (sortDir === 'asc' ? -1 : 1) : va > vb ? (sortDir === 'asc' ? 1 : -1) : 0
    })
    return rows
  }, [jobs, rawBuckets, period, search, dupFilt, sortCol, sortDir, dateFrom, dateTo, d])

  const periodLabel = { today: 'today', week: 'this week', month: 'this month', range: 'in this date range' }[period] || ''
  const jgLen = Object.keys(d.dId).length
  const tgLen = Object.keys(d.dT).length

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Applications</div>
        <div className="page-desc">Filter by time period, search, and sort</div>
      </div>

      {/* PERIOD TABS */}
      <div className="period-tabs">
        {PERIODS.map(p => (
          <button
            key={p.key}
            className={`ptab ${p.cls}${period === p.key ? ' active' : ''}`}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
            {counts[p.key] !== undefined && (
              <span className="period-count"> ({counts[p.key]})</span>
            )}
          </button>
        ))}
      </div>

      {/* DATE RANGE PICKER */}
      {period === 'range' && (
        <div className="date-range-row">
          <label>From</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <label>To</label>
          <input type="date" value={dateTo}   onChange={e => setDateTo(e.target.value)} />
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{filteredRows.length} record{filteredRows.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      {/* TOOLBAR */}
      <div className="toolbar">
        <div className="search-wrap">
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="9" r="6"/><path d="M17 17l-4-4"/>
          </svg>
          <input
            type="text"
            placeholder="Search title, company, job ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={`${sortCol}-${sortDir}`} onChange={e => {
          const [c, d] = e.target.value.split('-')
          setSortCol(c); setSortDir(d)
        }}>
          <option value="created-desc">Newest First</option>
          <option value="created-asc">Oldest First</option>
          <option value="title-asc">Title A → Z</option>
          <option value="company-asc">Company A → Z</option>
          <option value="jobId-asc">Job ID ↑</option>
        </select>
        <select className="filter-select" value={dupFilt} onChange={e => setDupFilt(e.target.value)}>
          <option value="all">All Records</option>
          <option value="unique">Unique Only</option>
          <option value="dup">Duplicates Only</option>
        </select>
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          icon={period === 'all' ? '🔍' : '📭'}
          title={`No applications ${periodLabel}`}
          desc={period !== 'all' ? 'Try a different period or widen your range' : 'Adjust search or filters'}
        />
      ) : (
        <JobsTable
          rows={filteredRows}
          allJobs={jobs}
          sortCol={sortCol}
          sortDir={sortDir}
          onSort={handleSort}
          footer={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 6 }}>
              <span>
                Showing <strong>{filteredRows.length}</strong>
                {period !== 'all' && <> of <strong>{jobs.length}</strong> total</>}
                {period !== 'all' && (
                  <span className={`pill ${period === 'today' ? 'pill-teal' : period === 'week' ? 'pill-blue' : period === 'month' ? 'pill-purple' : 'pill-muted'}`} style={{ marginLeft: 8, fontSize: 11 }}>
                    {{ today:'Today', week:'This Week', month:'This Month', range:'Date Range' }[period]}
                  </span>
                )}
              </span>
              <span>
                {jgLen > 0 && <span style={{ color: 'var(--red)' }}>⚠ {jgLen} Job ID dup(s)</span>}
                {tgLen > 0 && <span style={{ color: 'var(--amber)', marginLeft: 10 }}>⚠ {tgLen} Title dup(s)</span>}
              </span>
            </div>
          }
        />
      )}
    </div>
  )
}
