import { formatBytes, levelFor } from '../lib/format.js'

export default function CampaignTable({ campaign, warnKb, flagKb }) {
  return (
    <article className="campaign" id={campaign.name}>
      <h2>
        <span>{campaign.name}</span>
        <b>{formatBytes(campaign.total)}</b>
      </h2>
      <table>
        <thead>
          <tr>
            <th>Size</th>
            {campaign.frames.map((f) => <th key={f}>F{f}</th>)}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {campaign.sizes.map((s) => {
            const level = levelFor(s.total, warnKb, flagKb)
            return (
              <tr key={s.key}>
                <td className="size">{s.key}</td>
                {campaign.frames.map((f) => (
                  <td key={f}>{s.frames[f] === undefined ? '–' : formatBytes(s.frames[f])}</td>
                ))}
                <td className={`total ${level}`}>{(level === 'flag' || level === 'warn') && '⚑ '}{formatBytes(s.total)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </article>
  )
}
