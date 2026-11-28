// PDF to Word — extract the text of each page into an editable .docx.
// HONEST LIMIT: text only — the original PDF layout, fonts, images and
// tables are NOT preserved.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { pdfToDocxBlob, readFileBytes, downloadBlob } from '../../../lib/convertTools.js'
import { getPdfPageCount } from '../../../lib/pdfTools.js'

export default function PdfToWordPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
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
      const { blob, fileName, pages } = await pdfToDocxBlob(bytes)
      downloadBlob(blob, fileName)
      setDone(`✓ ${fileName} downloaded — text from ${pages} pages.`)
    } catch (e) {
      setError(e.message || 'Could not convert.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="PDF to Word" description="Extract the text of a PDF into an editable Word file."
      steps={['Add one PDF file', 'Click Convert', 'Download the .docx file']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to Word'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: this extracts the text only — the original PDF layout, fonts, images and tables
        are not preserved. For a layout-perfect conversion a server is needed.
      </p>
    </ToolLayout>
  )
}
