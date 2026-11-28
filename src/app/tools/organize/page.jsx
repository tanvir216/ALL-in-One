// Organize PDF — reorder pages and delete pages you do not need.
// Shows real page thumbnails (pdf.js); if thumbnails fail, falls back
// to a numbered page list with the same move/delete controls.
'use client'

import { useState } from 'react'
import { ArrowUp, ArrowDown, Trash2, Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { organizePdf, pdfThumbnails, readFileBytes, downloadBytes, getPdfPageCount } from '../../../lib/pdfTools.js'

export default function OrganizePage() {
  const [files, setFiles] = useState([])
  const [order, setOrder] = useState([]) // 0-based page indices, in display order
  const [deleted, setDeleted] = useState([])
  const [thumbs, setThumbs] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const onFiles = async (list) => {
    setFiles(list); setDone(false); setError(''); setThumbs(null); setDeleted([])
    if (!list[0]) return
    try {
      const bytes = await readFileBytes(list[0])
      const count = await getPdfPageCount(bytes)
      setOrder(Array.from({ length: count }, (_, i) => i))
      // Thumbnails are a nice-to-have; a failure must not block the tool.
      try { setThumbs(await pdfThumbnails(bytes)) } catch { setThumbs(null) }
    } catch {
      setError('That file is not a valid PDF.'); setOrder([])
    }
  }

  const move = (pos, dir) => {
    const next = [...order]
    const j = pos + dir
    if (j < 0 || j >= next.length) return
    ;[next[pos], next[j]] = [next[j], next[pos]]
    setOrder(next); setDone(false)
  }

  const toggleDelete = (pageIndex) => {
    setDeleted((d) => (d.includes(pageIndex) ? d.filter((x) => x !== pageIndex) : [...d, pageIndex]))
    setDone(false)
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    if (order.length - deleted.length < 1) return setError('Please keep at least 1 page — you cannot delete every page.')
    setBusy(true); setError(''); setDone(false)
    try {
      const out = await organizePdf(await readFileBytes(files[0]), order, deleted)
      downloadBytes(out, 'organized.pdf')
      setDone(true)
    } catch (e) {
      setError(`Could not organise the file. (${e.message})`)
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Organize PDF" description="Sort the pages of your PDF however you like. Delete pages or reorder them at your convenience."
      steps={['Add one PDF file', 'Reorder pages or mark pages to delete', 'Click Download — the reorganised PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {order.length > 0 && (
        <>
          <p className="mt-4 text-sm text-slate-600">{order.length} pages · {deleted.length} to be deleted.</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {order.map((pageIndex, pos) => {
              const isDeleted = deleted.includes(pageIndex)
              return (
                <div key={pageIndex} className={`overflow-hidden rounded-2xl border bg-white ${isDeleted ? 'border-red-300 opacity-50' : 'border-slate-200'}`}>
                  {thumbs?.[pageIndex]
                    ? <img src={thumbs[pageIndex]} alt={`Page ${pageIndex + 1}`} className="aspect-[3/4] w-full object-cover" />
                    : <div className="flex aspect-[3/4] items-center justify-center bg-slate-100 text-2xl font-bold text-slate-400">{pageIndex + 1}</div>}
                  <div className="flex items-center justify-between px-2 py-2">
                    <span className="text-xs font-semibold text-slate-700">Page {pageIndex + 1}{isDeleted ? ' (deleted)' : ''}</span>
                    <span className="flex gap-0.5">
                      <button type="button" aria-label="Move up" disabled={pos === 0} onClick={() => move(pos, -1)} className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30"><ArrowUp size={14} /></button>
                      <button type="button" aria-label="Move down" disabled={pos === order.length - 1} onClick={() => move(pos, 1)} className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30"><ArrowDown size={14} /></button>
                      <button type="button" aria-label="Delete page" onClick={() => toggleDelete(pageIndex)} className={`rounded-full p-1 hover:bg-red-50 ${isDeleted ? 'text-red-500' : 'text-slate-400 hover:text-red-500'}`}><Trash2 size={14} /></button>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
      <button type="button" onClick={run} disabled={busy || !files[0]}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Saving…' : 'Download Organized PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">✓ organized.pdf downloaded.</p>}
    </ToolLayout>
  )
}
