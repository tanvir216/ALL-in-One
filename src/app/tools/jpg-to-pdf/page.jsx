// JPG to PDF — upload images, reorder, choose page size/orientation/margin.
'use client'

import { useState } from 'react'
import { ArrowUp, ArrowDown, Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { jpgToPdf, loadImageFile, downloadBytes } from '../../../lib/pdfTools.js'

export default function JpgToPdfPage() {
  const [files, setFiles] = useState([])
  const [pageSize, setPageSize] = useState('A4')
  const [orientation, setOrientation] = useState('portrait')
  const [margin, setMargin] = useState(10)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const move = (i, dir) => {
    const next = [...files]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setFiles(next); setDone(false)
  }

  const run = async () => {
    if (!files.length) return setError('Please add at least 1 image.')
    setBusy(true); setError(''); setDone(false)
    try {
      const images = []
      for (const f of files) images.push(await loadImageFile(f))
      const out = await jpgToPdf(images, pageSize, orientation, margin)
      downloadBytes(new Uint8Array(out), 'images.pdf')
      setDone(true)
    } catch (e) {
      setError(e.message || 'Could not convert — please check the images are JPG/PNG.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="JPG to PDF" description="Convert JPG / PNG images to one PDF — easily adjust orientation and margins."
      steps={['Add your images', 'Reorder them and pick a page size', 'Click Convert — the PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={(l) => { setFiles(l); setDone(false); setError('') }} accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple label="Drop your images here (JPG / PNG)" />
      {files.length > 0 && (
        <ol className="mt-4 space-y-2">
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 font-bold text-brand-500">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{f.name}</span>
              <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-full p-1.5 hover:bg-slate-100 disabled:opacity-30"><ArrowUp size={16} /></button>
              <button type="button" aria-label="Move down" disabled={i === files.length - 1} onClick={() => move(i, 1)} className="rounded-full p-1.5 hover:bg-slate-100 disabled:opacity-30"><ArrowDown size={16} /></button>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Page size</span>
          <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm">
            {['A4', 'Letter', 'Legal', 'A5'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Orientation</span>
          <select value={orientation} onChange={(e) => setOrientation(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm">
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Margin: {margin} mm</span>
          <input type="range" min={0} max={25} value={margin} onChange={(e) => setMargin(+e.target.value)} className="mt-3 w-full" />
        </label>
      </div>
      <button type="button" onClick={run} disabled={busy || !files.length}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">✓ images.pdf downloaded.</p>}
    </ToolLayout>
  )
}
