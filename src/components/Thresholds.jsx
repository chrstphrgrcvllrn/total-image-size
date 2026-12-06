export default function Thresholds({ warn, flag, onWarn, onFlag, error }) {
  return (
    <section className="panel thresholds" aria-label="Size limits">
      <label>
        <span className="dot warn" /> Warning from
        <input type="number" min="0" step="any" inputMode="decimal" value={warn} onChange={(e) => onWarn(e.target.value)} />
        <span className="unit">KB</span>
      </label>
      <label>
        <span className="dot flag" /> Flag from
        <input type="number" min="0" step="any" inputMode="decimal" value={flag} onChange={(e) => onFlag(e.target.value)} />
        <span className="unit">KB</span>
      </label>
      <p className="legend">
        <span className="dot ok" /> under warning &nbsp; Limits apply to each size&rsquo;s combined total.
      </p>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  )
}
