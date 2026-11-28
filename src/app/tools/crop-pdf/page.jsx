// Crop PDF — trim page margins (in points) on all pages or selected pages.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { cropPdfBytes, readFileBytes, downloadBytes } from '../../../lib/convertTools.js'
import { getPdfPageCount } from '../../../lib/pdfTools.js'

export default function CropPdfPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [margins, setMargins] = useState({ left: 36, right: 36, top: 36, bottom: 36 })
  const [scope, setScope] = useState('all')
  const [pagesText, setPagesText] = useState('')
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
    let indices = null
    if (scope === 'selected') {
      indices = pagesText.split(',').map((s) => parseInt(s.trim(), 10) - 1).filter((n) => !isNaN(n) && n >= 0 && n < pageCount)
      if (!indices.length) return setError('Enter page numbers between 1 and ' + pageCount + ', e.g. 1, 3, 5')
    }
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const out = await cropPdfBytes(bytes, margins, indices)
      downloadBytes(new Uint8Array(out), 'cropped.pdf')
      setDone('✓ cropped.pdf downloaded.')
    } catch (e) {
      setError(e.message || 'Could not crop the file.')
    } finally { setBusy(false) }
  }

  const marginField = (key, label) => (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">{label}: {margins[key]} pt</span>
      <input type="range" min={0} max={144} value={margins[key]} onChange={(e) => setMargins({ ...margins, [key]: +e.target.value })} className="mt-2 w-full" />
    </label>
  )

  return (
    <ToolLayout title="Crop PDF" description="Trim the margins of your PDF pages."
      steps={['Add one PDF file', 'Set how much to trim from each side', 'Click Crop — the PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages. (72 points = 1 inch.)</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {marginField('left', 'Left')}
        {marginField('right', 'Right')}
        {marginField('top', 'Top')}
        {marginField('bottom', 'Bottom')}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {['all', 'selected'].map((s) => (
          <button key={s} type="button" onClick={() => setScope(s)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${scope === s ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md' : 'border border-slate-300 bg-white'}`}>
            {s === 'all' ? 'All pages' : 'Selected pages'}
          </button>
        ))}
      </div>
      {scope === 'selected' && (
        <input value={pagesText} onChange={(e) => setPagesText(e.target.value)} placeholder="e.g. 1, 3, 5"
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm" />
      )}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Cropping…' : 'Crop PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
    </ToolLayout>
  )
}
