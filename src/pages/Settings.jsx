import { useState } from 'react'
import { useToast } from '../hooks/useToast'
import { callScript } from '../hooks/useStore'

export default function Settings({ cfg, saveCfg, clearCache, jobs, profile }) {
  const toast = useToast()
  const [testMsg, setTestMsg] = useState('')

  function save() {
    const script  = document.getElementById('cfg-script')?.value?.trim() || ''
    const api1    = document.getElementById('cfg-api1')?.value?.trim()   || 'https://api.futureflux.ai/myapplications'
    const api2    = document.getElementById('cfg-api2')?.value?.trim()   || 'https://api.futureflux.ai/getStudentData'
    saveCfg({ script, api1, api2 })
    toast('Settings saved ✓', 'success')
  }

  async function testConn() {
    const url = (document.getElementById('cfg-script')?.value || cfg.script || '').trim()
    if (!url) { toast('Enter script URL first', 'error'); return }
    setTestMsg('⏳ Testing…')
    try {
      const data = await callScript(url, { action: 'health' })
      setTestMsg('✅ Connected — ' + (data.message || JSON.stringify(data)))
      saveCfg({ script: url })
      toast('Connected!', 'success')
    } catch (e) {
      setTestMsg('❌ ' + e.message)
      toast('Connection failed', 'error')
    }
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify({ jobs, profile }, null, 2)], { type: 'application/json' })
    dl(blob, 'ff-data.json')
    toast('JSON exported', 'success')
  }

  function exportCSV() {
    const cols = ['jobId', 'title', 'company', 'clerkid', 'created', '_id']
    const rows = jobs.map(j => cols.map(c => `"${String(j[c] || '').replace(/"/g, '""')}"`).join(','))
    dl(new Blob([[cols.join(','), ...rows].join('\n')], { type: 'text/csv' }), 'ff-apps.csv')
    toast('CSV exported', 'success')
  }

  function dl(blob, name) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = name; a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Settings</div>
        <div className="page-desc">Configure Apps Script URL and preferences</div>
      </div>

      <div className="settings-grid">

        {/* Apps Script URL */}
        <div className="settings-section">
          <div className="ss-title">📜 Apps Script Web App URL</div>
          <div className="ss-desc">All API calls route through Apps Script — zero CORS issues</div>
          <div className="form-group">
            <label>Web App URL</label>
            <input id="cfg-script" type="url" defaultValue={cfg.script} placeholder="https://script.google.com/macros/s/…/exec" />
            <span className="hint">Deploy → New Deployment → Web App → paste URL here</span>
          </div>
          {testMsg && (
            <div style={{ fontSize: 12, marginBottom: 10, color: testMsg.startsWith('✅') ? 'var(--teal)' : testMsg.startsWith('❌') ? 'var(--red)' : 'var(--amber)' }}>
              {testMsg}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-teal btn-sm" onClick={save}>💾 Save</button>
            <button className="btn btn-outline btn-sm" onClick={testConn}>🔍 Test Connection</button>
          </div>
        </div>

        {/* API endpoints */}
        <div className="settings-section">
          <div className="ss-title">🔌 API Endpoints</div>
          <div className="ss-desc">Pre-configured — override if needed</div>
          <div className="form-group">
            <label>Applications API</label>
            <input id="cfg-api1" type="text" defaultValue={cfg.api1} />
          </div>
          <div className="form-group">
            <label>Student Data API</label>
            <input id="cfg-api2" type="text" defaultValue={cfg.api2} />
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => {
            document.getElementById('cfg-api1').value = 'https://api.futureflux.ai/myapplications'
            document.getElementById('cfg-api2').value = 'https://api.futureflux.ai/getStudentData'
            toast('Reset to defaults')
          }}>Reset Defaults</button>
        </div>

        {/* Preferences */}
        <div className="settings-section">
          <div className="ss-title">⚙️ Preferences</div>
          <div className="ss-desc">Sync and duplicate behavior</div>
          {[
            { key: 'autoSave', label: 'Auto-save to Sheets on sync', desc: 'Push data after each fetch' },
            { key: 'skipDup',  label: 'Skip duplicate Job IDs',      desc: "Don't re-save same Job ID" },
            { key: 'ctDup',    label: 'Highlight Company+Title dups', desc: 'Flag same company AND title' },
          ].map(item => (
            <div key={item.key} className="toggle-row">
              <div>
                <div className="toggle-label">{item.label}</div>
                <div className="toggle-desc">{item.desc}</div>
              </div>
              <button
                className={`toggle${cfg[item.key] ? ' on' : ''}`}
                onClick={() => saveCfg({ [item.key]: !cfg[item.key] })}
              />
            </div>
          ))}
        </div>

        {/* Setup guide */}
        <div className="settings-section">
          <div className="ss-title">🚀 Setup Guide</div>
          <div className="ss-desc">One-time 5-minute setup</div>
          <ol style={{ fontSize: 13, color: 'var(--ink2)', lineHeight: 2.3, paddingLeft: 18 }}>
            <li>Open <a href="https://script.google.com" target="_blank" rel="noreferrer" style={{ color: 'var(--teal)' }}>script.google.com</a> → <strong>New Project</strong></li>
            <li>Paste full contents of <code style={{ background: 'var(--bg2)', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>apps-script.gs</code></li>
            <li>Replace <code style={{ background: 'var(--bg2)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>YOUR_SPREADSHEET_ID_HERE</code></li>
            <li><strong>Deploy → New Deployment → Web App</strong><br />
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>Execute as: Me · Who has access: Anyone</span>
            </li>
            <li>Copy the Web App URL → paste above → Save</li>
          </ol>
          <div className="alert alert-blue" style={{ marginTop: 14, marginBottom: 0, fontSize: 12 }}>
            <span>⚠️</span>
            <span><strong>Always use New Deployment</strong> — never edit existing. Each code change needs a fresh deploy.</span>
          </div>
        </div>

        {/* Data management */}
        <div className="settings-section full">
          <div className="ss-title">🗄 Data Management</div>
          <div className="ss-desc">Export or clear locally cached data</div>
          <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
            <button className="btn btn-outline btn-sm" onClick={exportJSON}>⬇ Export JSON</button>
            <button className="btn btn-outline btn-sm" onClick={exportCSV}>⬇ Export CSV</button>
            <button
              className="btn btn-outline btn-sm"
              style={{ color: 'var(--red)', borderColor: 'rgba(192,57,43,.3)' }}
              onClick={() => { if (confirm('Clear cached data?')) { clearCache(); toast('Cache cleared') } }}
            >
              🗑 Clear Cache
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
