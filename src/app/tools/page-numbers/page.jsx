// Page Numbers — add page numbers to every page of a PDF.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { addPageNumbers, readFileBytes, downloadBytes, getPdfPageCount } from '../../../lib/pdfTools.js'

const POSITIONS = [
  ['bottom-centre', 'Bottom centre'],
  ['bottom-right', 'Bottom right'],
  ['bottom-left', 'Bottom left'],
  ['top-centre', 'Top centre'],
  ['top-right', 'Top right'],
  ['top-left', 'Top left'],
]

export default function PageNumbersPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [position, setPosition] = useState('bottom-centre')
  const [startNumber, setStartNumber] = useState(1)
  const [fontSize, setFontSize] = useState(12)
  const [color, setColor] = useState('#334155')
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
      const out = await addPageNumbers(await readFileBytes(files[0]), { position, startNumber, fontSize, color })
      downloadBytes(out, 'numbered.pdf')
      setDone(true)
    } catch (e) {
      setError(`Could not add page numbers. (${e.message})`)
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Page Numbers" description="Add page numbers into PDFs with ease. Choose the position, size and starting number."
      steps={['Add one PDF file', 'Pick a position and starting number', 'Click Add — the numbered PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">Position</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {POSITIONS.map(([v, label]) => (
              <button key={v} type="button" onClick={() => setPosition(v)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${position === v ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>{label}</button>
            ))}
          </div>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Start from page number</span>
          <input type="number" min={0} value={startNumber} onChange={(e) => setStartNumber(parseInt(e.target.value, 10) || 0)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Font size: {fontSize}</span>
          <input type="range" min={8} max={24} value={fontSize} onChange={(e) => setFontSize(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Colour</span>
          <span className="mt-1 flex items-center gap-2">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-12 cursor-pointer rounded border border-slate-300" />
            <span className="text-sm text-slate-600">{color}</span>
          </span>
        </label>
      </div>
      <button type="button" onClick={run} disabled={busy || !files[0]}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Adding…' : 'Add Page Numbers'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">✓ numbered.pdf downloaded.</p>}
    </ToolLayout>
  )
}
