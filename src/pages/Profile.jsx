import { EmptyState } from '../components/UI'

export default function Profile({ profile, userId }) {
  if (!profile) return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Student Profile</div>
        <div className="page-desc">Details from getStudentData API</div>
      </div>
      <EmptyState icon="👤" title="No profile loaded" desc='Click "Sync Now" to fetch student data' />
    </div>
  )

  const p = profile
  const r = p.resume || {}
  const name = [p.name || '', p.lastname || ''].join(' ').trim() || 'Unknown'
  const initials = name.split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2)

  const skills   = r.techinicalskills || r.technicalskills || []
  const exp      = (r.experience || []).filter(e => e.visible !== false)
  const certs    = (r.certifications || []).filter(c => c.visible !== false)
  const edu      = (r.education || []).filter(e => e.visible !== false)
  const summary  = (r.professionalsummary_points || []).filter(p => p.fix !== false)

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Student Profile</div>
        <div className="page-desc">Details from getStudentData API</div>
      </div>

      <div className="profile-layout">
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Identity */}
          <div className="profile-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
              <div className="profile-avatar">{initials}</div>
              <div>
                <div className="profile-name">{name}</div>
                <div className="profile-role">{r.jobtitle || p.role || '—'}</div>
              </div>
            </div>
            <div className="profile-row"><span className="pr-key">📧 Email</span><span className="pr-val">{p.email || '—'}</span></div>
            <div className="profile-row">
              <span className="pr-key">🔗 LinkedIn</span>
              <span className="pr-val" style={{ fontSize: 12 }}>
                {p.linkedin ? <a href={p.linkedin} target="_blank" rel="noreferrer">{p.linkedin.replace('https://', '')}</a> : '—'}
              </span>
            </div>
            <div className="profile-row"><span className="pr-key">💼 Role</span><span className="pr-val">{p.role || '—'}</span></div>
            <div className="profile-row">
              <span className="pr-key">📱 User ID</span>
              <span className="pr-val" style={{ fontFamily: 'monospace', fontSize: 12 }}>{userId}</span>
            </div>

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--muted)', marginBottom: 10 }}>
                Application Stats
              </div>
              <div className="profile-row"><span className="pr-key">Today</span>    <span className="pr-val" style={{ color: 'var(--teal)' }}>{p.today ?? '—'}</span></div>
              <div className="profile-row"><span className="pr-key">This Week</span> <span className="pr-val" style={{ color: 'var(--blue)' }}>{p.week  ?? '—'}</span></div>
              <div className="profile-row"><span className="pr-key">This Month</span><span className="pr-val" style={{ color: 'var(--purple)' }}>{p.month ?? '—'}</span></div>
            </div>
          </div>

          {/* Certifications */}
          {certs.length > 0 && (
            <div className="info-card">
              <h3>🏆 Certifications</h3>
              {certs.map((c, i) => (
                <div key={i} className="cert-item">
                  <span style={{ fontSize: 16, flexShrink: 0 }}>🏅</span>
                  <span>{c.certification_title || '—'}</span>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {edu.length > 0 && (
            <div className="info-card">
              <h3>📚 Education</h3>
              {edu.map((e, i) => (
                <div key={i} className="cert-item" style={{ alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 16, flexShrink: 0, marginTop: 2 }}>🎓</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{e.education_title || '—'}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {e.university}{e.start_end && e.start_end !== 'UNKNOWN' ? ` · ${e.start_end}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="profile-right">

          {/* Technical Skills */}
          {skills.length > 0 && (
            <div className="info-card">
              <h3>🛠 Technical Skills</h3>
              {skills.map((s, i) => (
                <div key={i} className="sk-row">
                  <div className="sk-label">{s.skill_title}</div>
                  <div className="sk-tags">
                    {(s.skills || '').split(',').map((sk, j) => (
                      <span key={j} className="sk-tag">{sk.trim()}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Experience */}
          {exp.length > 0 && (
            <div className="info-card">
              <h3>💼 Experience</h3>
              {exp.map((e, i) => (
                <div key={i} className="exp-item">
                  <div className="exp-top">
                    <div>
                      <div className="exp-pos">{e.position || '—'}</div>
                      <div className="exp-co">{e.company || '—'}</div>
                    </div>
                    <div className="exp-dates">{e.start || ''} – {e.end || ''}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Professional Summary */}
          {summary.length > 0 && (
            <div className="info-card">
              <h3>📝 Professional Summary</h3>
              <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {summary.map((s, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--ink2)', lineHeight: 1.6 }}>{s.point}</li>
                ))}
              </ul>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
