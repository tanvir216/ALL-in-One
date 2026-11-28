// Split PDF — extract page ranges, or split into one PDF per page.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { splitPdf, splitEveryPage, parseRanges, readFileBytes, downloadBytes, getPdfPageCount, zipFiles } from '../../../lib/pdfTools.js'

export default function SplitPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [mode, setMode] = useState('ranges')
  const [ranges, setRanges] = useState('1-3')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setDone(''); setError('')
    if (list[0]) {
      try { setPageCount(await getPdfPageCount(await readFileBytes(list[0]))) }
      catch { setError('That file is not a valid PDF.'); setPageCount(0) }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      if (mode === 'every') {
        const parts = await splitEveryPage(bytes)
        if (parts.length === 1) downloadBytes(parts[0].bytes, parts[0].name)
        else {
          const zip = await zipFiles(parts.map((p) => ({ name: p.name, blob: new Blob([p.bytes], { type: 'application/pdf' }) })))
          const a = document.createElement('a')
          a.href = URL.createObjectURL(zip); a.download = 'split-pages.zip'; a.click()
        }
        setDone(`✓ ${parts.length} pages split.`)
      } else {
        const parsed = parseRanges(ranges, pageCount)
        const parts = await splitPdf(bytes, parsed)
        if (parts.length === 1) downloadBytes(parts[0].bytes, parts[0].name)
        else {
          const zip = await zipFiles(parts.map((p) => ({ name: p.name, blob: new Blob([p.bytes], { type: 'application/pdf' }) })))
          const a = document.createElement('a')
          a.href = URL.createObjectURL(zip); a.download = 'split-ranges.zip'; a.click()
        }
        setDone(`✓ ${parts.length} files downloaded.`)
      }
    } catch (e) {
      setError(e.message || 'Could not split the file.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Split PDF" description="Separate one page or a whole set of pages into independent PDF files."
      steps={['Add one PDF file', 'Choose ranges or "every page"', 'Click Split — the new PDFs download']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode('ranges')} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === 'ranges' ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>Page ranges</button>
        <button type="button" onClick={() => setMode('every')} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === 'every' ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>Every page separately</button>
      </div>
      {mode === 'ranges' && (
        <label className="mt-4 block">
          <span className="text-sm font-semibold text-slate-700">Ranges — e.g. 1-3, 5, 7-9</span>
          <input value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="1-3, 5, 7-9"
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
        </label>
      )}
      <button type="button" onClick={run} disabled={busy || !files[0]}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Splitting…' : 'Split PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
    </ToolLayout>
  )
}
