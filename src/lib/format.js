const KB = 1024
const MB = 1024 * 1024

/** KB with one decimal under 1 MB, MB with two decimals from 1 MB up. */
export function formatBytes(bytes) {
  return bytes >= MB ? `${(bytes / MB).toFixed(2)} MB` : `${(bytes / KB).toFixed(1)} KB`
}

/** Parse a threshold typed in KB. Returns null when empty or not a positive number. */
export function parseKb(value) {
  const n = Number.parseFloat(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

/** 'flag' | 'warn' | 'ok' | 'none' (none = no thresholds set) */
export function levelFor(bytes, warnKb, flagKb) {
  if (flagKb !== null && bytes >= flagKb * KB) return 'flag'
  if (warnKb !== null && bytes >= warnKb * KB) return 'warn'
  return warnKb === null && flagKb === null ? 'none' : 'ok'
}
