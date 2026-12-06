// Files look like L663_27MY_VERTEX_90_F1-300x50.jpg  ->  frame F1, size 300x50
const NAME = /^(.*?)_?F(\d+)[-_](\d+)x(\d+)\.(?:jpe?g|png|webp|gif|avif)$/i

/** @param {{file: File, path: string}} entry */
export function parseEntry({ file, path }) {
  const m = NAME.exec(file.name)
  if (!m) return null
  const parts = path.split('/').filter(Boolean)
  const folder = parts.length > 1 ? parts[parts.length - 2] : ''
  return {
    campaign: folder || m[1] || 'Uploaded files',
    frame: Number(m[2]),
    w: Number(m[3]),
    h: Number(m[4]),
    bytes: file.size,
  }
}

/**
 * Group parsed files into campaigns -> sizes -> frames.
 * A second file for the same campaign/size/frame is counted as a duplicate and ignored.
 */
export function buildReport(entries) {
  const campaigns = new Map()
  const skipped = []
  let duplicates = 0

  for (const entry of entries) {
    const p = parseEntry(entry)
    if (!p) {
      skipped.push(entry.path)
      continue
    }
    if (!campaigns.has(p.campaign)) campaigns.set(p.campaign, { name: p.campaign, sizes: new Map(), frames: new Set() })
    const c = campaigns.get(p.campaign)
    const key = `${p.w}x${p.h}`
    if (!c.sizes.has(key)) c.sizes.set(key, { key, w: p.w, h: p.h, frames: {}, total: 0 })
    const s = c.sizes.get(key)
    if (s.frames[p.frame] !== undefined) {
      duplicates++
      continue
    }
    s.frames[p.frame] = p.bytes
    s.total += p.bytes
    c.frames.add(p.frame)
  }

  const list = [...campaigns.values()]
    .map((c) => ({
      name: c.name,
      frames: [...c.frames].sort((a, b) => a - b),
      sizes: [...c.sizes.values()].sort((a, b) => a.w * a.h - b.w * b.h || a.w - b.w),
    }))
    .map((c) => ({ ...c, total: c.sizes.reduce((n, s) => n + s.total, 0) }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return { campaigns: list, skipped, duplicates }
}
