// Turn file inputs / drag-and-drop (including dropped folders) into [{ file, path }].

export function fromInput(fileList) {
  return [...fileList].map((file) => ({ file, path: file.webkitRelativePath || file.name }))
}

async function readAllEntries(reader) {
  const all = []
  for (;;) {
    const batch = await new Promise((res, rej) => reader.readEntries(res, rej))
    if (!batch.length) return all
    all.push(...batch)
  }
}

async function walk(entry, out) {
  if (entry.isFile) {
    const file = await new Promise((res, rej) => entry.file(res, rej))
    out.push({ file, path: entry.fullPath.replace(/^\//, '') })
  } else if (entry.isDirectory) {
    for (const child of await readAllEntries(entry.createReader())) await walk(child, out)
  }
}

export async function fromDrop(dataTransfer) {
  const out = []
  const entries = [...dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean)
  if (!entries.length) return fromInput(dataTransfer.files)
  for (const e of entries) await walk(e, out)
  return out
}
