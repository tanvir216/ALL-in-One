// Edit PDF (basic) — add a line of text to a chosen page and re-save.
// HONEST LIMIT: this adds new text only. It cannot edit or move the
// existing text of a PDF — full editing needs a server.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { editPdfAddText, readFileBytes, downloadBytes } from '../../../lib/convertTools.js'
import { getPdfPageCount } from '../../../lib/pdfTools.js'

export default function EditPdfPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [page, setPage] = useState(1)
  const [text, setText] = useState('')
  const [x, setX] = useState(72)
  const [y, setY] = useState(72)
  const [fontSize, setFontSize] = useState(16)
  const [color, setColor] = useState('#0B1F3A')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setDone(''); setError('')
    if (list[0]) {
      try { setPageCount(await getPdfPageCount(await readFileBytes(list[0]))); setPage(1) }
      catch { setError('That file is not a valid PDF.'); setPageCount(0) }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    if (!text.trim()) return setError('Please enter the text to add.')
    if (page < 1 || page > pageCount) return setError(`Page must be between 1 and ${pageCount}.`)
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const out = await editPdfAddText(bytes, { page: page - 1, text, x, y, fontSize, color })
      downloadBytes(new Uint8Array(out), 'edited.pdf')
      setDone('✓ edited.pdf downloaded.')
    } catch (e) {
      setError(e.message || 'Could not edit the file.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Edit PDF" description="Add text to a PDF page and re-save it."
      steps={['Add one PDF file', 'Type the text and pick its position', 'Click Save — the edited PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">Text to add</span>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type the text to add…"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Page (1–{pageCount || '?'})</span>
          <input type="number" min={1} max={pageCount || 1} value={page} onChange={(e) => setPage(+e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Font size: {fontSize} pt</span>
          <input type="range" min={8} max={48} value={fontSize} onChange={(e) => setFontSize(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Position from left: {x} pt</span>
          <input type="range" min={0} max={500} value={x} onChange={(e) => setX(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Position from top: {y} pt</span>
          <input type="range" min={0} max={700} value={y} onChange={(e) => setY(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Colour</span>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white p-1" />
        </label>
      </div>
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Saving…' : 'Save Edited PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: this adds new text only — it cannot edit or move the existing text of a PDF.
        Full editing (changing existing text, images and layout) needs a server.
      </p>
    </ToolLayout>
  )
}
