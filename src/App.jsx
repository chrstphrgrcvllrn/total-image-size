import { useMemo, useState } from 'react'
import Dropzone from './components/Dropzone.jsx'
import Thresholds from './components/Thresholds.jsx'
import CampaignTable from './components/CampaignTable.jsx'
import { buildReport } from './lib/parse.js'
import { parseKb } from './lib/format.js'

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? initial)
  const set = (v) => { setValue(v); localStorage.setItem(key, v) }
  return [value, set]
}

export default function App() {
  const [entries, setEntries] = useState([])
  const [busy, setBusy] = useState(false)
  const [warn, setWarn] = usePersisted('warnKb', '350')
  const [flag, setFlag] = usePersisted('flagKb', '400')

  const warnKb = parseKb(warn)
  const flagKb = parseKb(flag)
  const error = warnKb !== null && flagKb !== null && warnKb > flagKb ? 'Warning limit should not be higher than the flag limit.' : ''

  const report = useMemo(() => buildReport(entries), [entries])

  const addFiles = (list) => {
    setBusy(true)
    setEntries((prev) => [...prev, ...list])
    setBusy(false)
  }

  return (
    <>
      <header>
        <h1>Banner size preview</h1>
        <nav aria-label="Campaigns">
          {report.campaigns.map((c) => <a key={c.name} href={`#${c.name}`}>{c.name}</a>)}
        </nav>
        {entries.length > 0 && <button type="button" className="ghost clear" onClick={() => setEntries([])}>Clear</button>}
      </header>
      <main>
        <Thresholds warn={warn} flag={flag} onWarn={setWarn} onFlag={setFlag} error={error} />
        <Dropzone onFiles={addFiles} busy={busy} />
        {report.duplicates > 0 && <p className="note">{report.duplicates} duplicate file(s) ignored (same campaign, size and frame).</p>}
        {report.skipped.length > 0 && (
          <details className="note">
            <summary>{report.skipped.length} file(s) skipped: name has no frame/size (e.g. _F1-300x50.jpg)</summary>
            <ul>{report.skipped.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </details>
        )}
        <div className="campaigns">
          {report.campaigns.map((c) => <CampaignTable key={c.name} campaign={c} warnKb={warnKb} flagKb={flagKb} />)}
        </div>
      </main>
    </>
  )
}
