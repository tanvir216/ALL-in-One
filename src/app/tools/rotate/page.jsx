// Rotate PDF — rotate all pages, or only selected pages.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { rotatePdf, readFileBytes, downloadBytes, getPdfPageCount } from '../../../lib/pdfTools.js'

export default function RotatePage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [angle, setAngle] = useState(90)
  const [scope, setScope] = useState('all')
  const [pagesText, setPagesText] = useState('1')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const onFiles = async (list) => {
    setFiles(list); setDone(false); setError('')
    if (list[0]) {
      try { setPageCount(await getPdfPageCount(await readFileBytes(list[0]))) }
      catch { setError('That file is not a valid PDF.'); setPageCount(0) }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    setBusy(true); setError(''); setDone(false)
    try {
      let indices = null
      if (scope === 'selected') {
        indices = pagesText.split(',').map((s) => parseInt(s.trim(), 10) - 1)
        if (indices.some((i) => Number.isNaN(i) || i < 0 || i >= pageCount)) {
          throw new Error(`Enter page numbers between 1 and ${pageCount}, e.g. 1, 3, 5`)
        }
      }
      const out = await rotatePdf(await readFileBytes(files[0]), angle, indices)
      downloadBytes(out, 'rotated.pdf')
      setDone(true)
    } catch (e) {
      setError(e.message || 'Could not rotate the file.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Rotate PDF" description="Rotate your PDFs the way you need them — all pages, or just the ones you pick."
      steps={['Add one PDF file', 'Pick an angle and which pages', 'Click Rotate — the rotated PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <div className="mt-4">
        <p className="text-sm font-semibold text-slate-700">Angle</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[90, 180, 270].map((a) => (
            <button key={a} type="button" onClick={() => setAngle(a)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${angle === a ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>{a}°</button>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm font-semibold text-slate-700">Which pages?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => setScope('all')} className={`rounded-full px-4 py-2 text-sm font-semibold ${scope === 'all' ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>All pages</button>
          <button type="button" onClick={() => setScope('selected')} className={`rounded-full px-4 py-2 text-sm font-semibold ${scope === 'selected' ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>Selected pages</button>
        </div>
        {scope === 'selected' && (
          <input value={pagesText} onChange={(e) => setPagesText(e.target.value)} placeholder="1, 3, 5"
            className="mt-2 w-full max-w-xs rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
        )}
      </div>
      <button type="button" onClick={run} disabled={busy || !files[0]}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Rotating…' : 'Rotate PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">✓ rotated.pdf downloaded.</p>}
    </ToolLayout>
  )
}
