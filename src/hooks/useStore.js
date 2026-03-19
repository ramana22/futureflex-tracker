import { useState, useCallback } from 'react'

const DEMO_DATA = {
  jobs: (() => {
    const now  = new Date().toISOString()
    const yest = new Date(Date.now() - 86400000).toISOString()
    const old  = new Date(Date.now() - 86400000 * 10).toISOString()
    return [
      { _id:'69bab6ec608f75c185990985', jobId:'22543817', clerkid:'Supriya', userID:'+19402480919', created:now,  title:'Full Stack Software Engineer', company:'Manulife' },
      { _id:'aaa111000000000000000001', jobId:'22543817', clerkid:'Supriya', userID:'+19402480919', created:now,  title:'Full Stack Software Engineer', company:'Manulife' },
      { _id:'69bab7ed6df41eb4ea35a365', jobId:'70964302', clerkid:'Supriya', userID:'+19402480919', created:now,  title:'Sr. Software Engineer',         company:'Lingraphica' },
      { _id:'69bac19f9d4e7725010ee794', jobId:'81319787', clerkid:'Supriya', userID:'+19402480919', created:yest, title:'Senior Software Engineer',      company:'Luna Innovations' },
      { _id:'69bac21f3e61331d75e5cbc2', jobId:'16688797', clerkid:'Supriya', userID:'+19402480919', created:yest, title:'Software Engineer',              company:'Lantern' },
      { _id:'aaa111000000000000000002', jobId:'99991234', clerkid:'Supriya', userID:'+19402480919', created:yest, title:'Software Engineer',              company:'Lantern' },
      { _id:'69bab8cd0000000000000001', jobId:'55661234', clerkid:'Supriya', userID:'+19402480919', created:old,  title:'Backend Engineer',               company:'Stripe' },
      { _id:'69bab8cd0000000000000002', jobId:'55661235', clerkid:'Supriya', userID:'+19402480919', created:old,  title:'Frontend Developer',             company:'Vercel' },
    ]
  })(),
  profile: {
    today: 3, week: 6, month: 8,
    name: 'Ramana', lastname: 'Gajula',
    email: 'ramana.apply@gmail.com',
    linkedin: 'https://www.linkedin.com/in/ramana-gajula-9ab875148/',
    role: 'DotNet Full Stack',
    resume: {
      jobtitle: 'Full Stack Software Engineer',
      techinicalskills: [
        { skill_title: 'Backend',            skills: 'C#, .NET 6/7, ASP.NET Core, Web API, Entity Framework Core, LINQ, Dapper, Microservices' },
        { skill_title: 'Frontend',           skills: 'Angular, React, TypeScript, JavaScript, HTML5, CSS3, Bootstrap' },
        { skill_title: 'Cloud',              skills: 'Microsoft Azure (App Services, AKS, Azure SQL, Service Bus), AWS (EC2, S3, IAM, CloudWatch)' },
        { skill_title: 'Databases & Caching',skills: 'SQL Server, PostgreSQL, MongoDB, Redis' },
        { skill_title: 'DevOps & Tools',     skills: 'Azure DevOps, GitHub Actions, CI/CD, Docker, Kubernetes, Git' },
        { skill_title: 'Security',           skills: 'OAuth2, JWT, Azure AD, RBAC' },
        { skill_title: 'AI & Emerging Tech', skills: 'LLM Integration, RAG Pipelines, Prompt Engineering, Embeddings, Vector Search' },
      ],
      certifications: [
        { certification_title: 'Microsoft Certified: Azure Developer Associate', visible: true },
        { certification_title: 'Oracle Cloud Infrastructure (OCI) Generative AI Professional (1Z0-1127-25)', visible: true },
      ],
      education: [
        { visible: true, education_title: 'Master of Science – Computer and Information Sciences', university: 'University of North Texas', start_end: 'UNKNOWN' },
        { visible: true, education_title: 'Bachelor of Technology – Computer Science', university: 'Jawaharlal Nehru Technological University Hyderabad', start_end: 'UNKNOWN' },
      ],
      experience: [
        { visible: true, position: '.NET Full Stack Developer', company: 'Humana',          start: 'Feb 2025', end: 'Present' },
        { visible: true, position: 'Software Engineer',         company: 'Bank of America', start: 'Feb 2024', end: 'Jan 2025' },
        { visible: true, position: 'Software Engineer',         company: 'EPAM Systems',    start: 'Jan 2021', end: 'Jun 2023' },
        { visible: true, position: 'Junior Developer',          company: 'Coolkaru',        start: 'Jan 2020', end: 'Dec 2020' },
      ],
      professionalsummary_points: [
        { point: 'Full Stack Software Engineer with 5+ years of experience designing scalable healthcare web applications using .NET 6, ASP.NET Core, Angular, React, SQL Server, and modern cloud-native architectural patterns.', fix: true },
        { point: 'Designed and implemented RESTful APIs using C# and ASP.NET Core with structured service-layer architecture, improving backend reliability and reducing production defects by 25% across enterprise systems.', fix: true },
        { point: 'Built containerized microservices using Docker and Kubernetes, reducing infrastructure-related downtime by 20% across distributed, high-availability enterprise production environments.', fix: true },
      ],
    },
  },
}

function loadCfg() {
  try { return JSON.parse(localStorage.getItem('ff_cfg5') || '{}') } catch { return {} }
}
function loadHist() {
  try { return JSON.parse(localStorage.getItem('ff_hist5') || '[]') } catch { return [] }
}

export function useStore() {
  const [jobs,    setJobs]    = useState([])
  const [rawBuckets, setRaw]  = useState({ today: [], week: [], month: [] })
  const [profile, setProfile] = useState(null)
  const [hist,    setHist]    = useState(loadHist)
  const [cfg,     setCfgState]= useState(() => ({
    script: '', api1: 'https://api.futureflux.ai/myapplications',
    api2: 'https://api.futureflux.ai/getStudentData',
    autoSave: true, skipDup: true, ctDup: true,
    ...loadCfg(),
  }))

  const saveCfg = useCallback((patch) => {
    setCfgState(prev => {
      const next = { ...prev, ...patch }
      localStorage.setItem('ff_cfg5', JSON.stringify(next))
      return next
    })
  }, [])

  const addHist = useCallback((entry) => {
    setHist(prev => {
      const next = [entry, ...prev].slice(0, 60)
      localStorage.setItem('ff_hist5', JSON.stringify(next))
      return next
    })
  }, [])

  const clearHist = useCallback(() => {
    setHist([])
    localStorage.removeItem('ff_hist5')
  }, [])

  const applyData = useCallback((data) => {
    const raw = data.raw?.applications || {}
    setRaw({ today: raw.today || [], week: raw.week || [], month: raw.month || [] })

    // Deduplicate by _id — the API returns the same record in multiple
    // buckets (today is also inside week, week is also inside month).
    // We keep only the first occurrence of each _id.
    const allJobs = data.jobs || []
    const seen = new Set()
    const deduped = allJobs.filter(j => {
      if (!j._id || seen.has(j._id)) return false
      seen.add(j._id)
      return true
    })

    setJobs(deduped)
    setProfile(data.profile || null)
  }, [])

  const loadDemo = useCallback(() => {
    // Deduplicate by _id — same logic as applyData
    const seen = new Set()
    const deduped = DEMO_DATA.jobs.filter(j => {
      if (!j._id || seen.has(j._id)) return false
      seen.add(j._id)
      return true
    })
    setRaw({ today: DEMO_DATA.jobs.slice(0, 3), week: DEMO_DATA.jobs.slice(0, 6), month: DEMO_DATA.jobs })
    setJobs(deduped)
    setProfile(DEMO_DATA.profile)
  }, [])

  const clearCache = useCallback(() => {
    setJobs([]); setProfile(null)
    setRaw({ today: [], week: [], month: [] })
  }, [])

  return { jobs, rawBuckets, profile, hist, cfg, saveCfg, addHist, clearHist, applyData, loadDemo, clearCache }
}

// ── SCRIPT CALLER ──
export async function callScript(scriptUrl, payload) {
  if (!scriptUrl) throw new Error('NO_SCRIPT_URL')
  const res = await fetch(scriptUrl, {
    method: 'POST', redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Script returned HTTP ${res.status}`)
  const text = await res.text()
  try { return JSON.parse(text) }
  catch { throw new Error('Non-JSON response: ' + text.slice(0, 200)) }
}

// ── DUPLICATE LOGIC ──
// A group is only a real duplicate when:
//   - 2+ records share the same jobId (or company+title)
//   - AND those records have DIFFERENT _id values
//   - AND those records have DIFFERENT created timestamps
//   (same _id or same timestamp = same record appearing in multiple API buckets, not a real dup)
export function getDups(jobs) {
  const byId = {}, byT = {}

  jobs.forEach(j => {
    const k1 = String(j.jobId || '').trim()
    if (k1) (byId[k1] = byId[k1] || []).push(j)

    const k2 = (j.company || '').trim().toLowerCase() + '||' + (j.title || '').trim().toLowerCase()
    if (j.company || j.title) (byT[k2] = byT[k2] || []).push(j)
  })

  // Filter: keep only groups where records have distinct _id AND distinct created timestamps
  function isRealDupGroup(records) {
    if (records.length < 2) return false
    const uniqueIds  = new Set(records.map(r => r._id))
    const uniqueTimes = new Set(records.map(r => r.created))
    // Real dup: multiple distinct _ids AND at least one different timestamp
    return uniqueIds.size > 1 && uniqueTimes.size > 1
  }

  const dId = Object.fromEntries(Object.entries(byId).filter(([, v]) => isRealDupGroup(v)))
  const dT  = Object.fromEntries(Object.entries(byT).filter(([, v]) => isRealDupGroup(v)))

  const sId = new Set(
    jobs.filter(j => dId[String(j.jobId || '').trim()]).map(j => j._id)
  )
  const sT = new Set(
    jobs.filter(j => dT[(j.company || '').trim().toLowerCase() + '||' + (j.title || '').trim().toLowerCase()]).map(j => j._id)
  )

  return { dId, dT, sId, sT }
}

// ── PERIOD HELPERS ──
export function getJobsForPeriod(jobs, rawBuckets, period, dateFrom, dateTo) {
  if (period === 'today' && rawBuckets.today.length) return rawBuckets.today
  if (period === 'week'  && rawBuckets.week.length)  return rawBuckets.week
  if (period === 'month' && rawBuckets.month.length) return rawBuckets.month

  const now = new Date()
  if (period === 'today') {
    const s = new Date(now); s.setHours(0,0,0,0)
    const e = new Date(now); e.setHours(23,59,59,999)
    return jobs.filter(j => { const d = new Date(j.created); return d >= s && d <= e })
  }
  if (period === 'week') {
    const s = new Date(now); s.setDate(now.getDate() - now.getDay()); s.setHours(0,0,0,0)
    return jobs.filter(j => new Date(j.created) >= s)
  }
  if (period === 'month') {
    const s = new Date(now.getFullYear(), now.getMonth(), 1)
    return jobs.filter(j => new Date(j.created) >= s)
  }
  if (period === 'range') {
    const s = dateFrom ? new Date(dateFrom + 'T00:00:00') : new Date(0)
    const e = dateTo   ? new Date(dateTo   + 'T23:59:59') : new Date(9999, 0, 1)
    return jobs.filter(j => { const d = new Date(j.created); return d >= s && d <= e })
  }
  return jobs
}
