import { useRef, useState } from 'react'
import { fromDrop, fromInput } from '../lib/collect.js'

export default function Dropzone({ onFiles, busy }) {
  const [over, setOver] = useState(false)
  const filesRef = useRef(null)
  const folderRef = useRef(null)

  const handle = (list) => list.length && onFiles(list)

  return (
    <section
      className={`panel dropzone${over ? ' over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={async (e) => {
        e.preventDefault()
        setOver(false)
        handle(await fromDrop(e.dataTransfer))
      }}
    >
      <p className="big">{busy ? 'Reading files…' : 'Drop banner images or folders here'}</p>
      <p className="muted">One folder per campaign. Files named like <code>name_F1-300x50.jpg</code>.</p>
      <div className="actions">
        <button type="button" onClick={() => folderRef.current.click()}>Choose folders</button>
        <button type="button" className="ghost" onClick={() => filesRef.current.click()}>Choose files</button>
      </div>
      <input ref={filesRef} type="file" hidden multiple accept="image/*" onChange={(e) => { handle(fromInput(e.target.files)); e.target.value = '' }} />
      <input ref={folderRef} type="file" hidden multiple webkitdirectory="" onChange={(e) => { handle(fromInput(e.target.files)); e.target.value = '' }} />
    </section>
  )
}
