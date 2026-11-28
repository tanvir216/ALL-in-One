// PDF to PowerPoint — every PDF page becomes a full-slide PICTURE.
// HONEST LIMIT: the slides are images, not editable text. If you need
// editable text slides, use the Word tools instead.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { pdfToPptxBlob, readFileBytes, getPdfPageCount, downloadBlob } from '../../../lib/convertTools.js'
import { getPdfPageCount as pdfPageCount } from '../../../lib/pdfTools.js'

export default function PdfToPptxPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setDone(''); setError('')
    if (list[0]) {
      try { setPageCount(await pdfPageCount(await readFileBytes(list[0]))) }
      catch { setError('That file is not a valid PDF.'); setPageCount(0) }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const { blob, fileName, pages } = await pdfToPptxBlob(bytes)
      downloadBlob(blob, fileName)
      setDone(`✓ ${fileName} downloaded — ${pages} slides.`)
    } catch (e) {
      setError(e.message || 'Could not convert.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="PDF to PowerPoint" description="Turn every PDF page into a PowerPoint slide."
      steps={['Add one PDF file', 'Click Convert', 'Download the .pptx file']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages — {pageCount} slides will be created.</p>}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to PowerPoint'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: each PDF page becomes a picture slide — the slides are images, not editable text.
        The page images are rendered in your browser (needs internet once for the pdf.js worker).
      </p>
    </ToolLayout>
  )
}
