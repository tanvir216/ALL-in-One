// PDF to Markdown — extract the text of a PDF into a clean .md file.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { pdfToMarkdownText, readFileBytes, downloadBlob } from '../../../lib/convertTools.js'
import { getPdfPageCount } from '../../../lib/pdfTools.js'

export default function PdfToMarkdownPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setPreview(''); setDone(''); setError('')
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
      const md = await pdfToMarkdownText(bytes)
      setPreview(md.slice(0, 1200))
      downloadBlob(new Blob([md], { type: 'text/markdown' }), 'document.md')
      setDone('✓ document.md downloaded.')
    } catch (e) {
      setError(e.message || 'Could not convert.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="PDF to Markdown" description="Turn a PDF into a clean Markdown (.md) file — great for notes and docs."
      steps={['Add one PDF file', 'Click Convert', 'Download the .md file']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to Markdown'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      {preview && (
        <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700">{preview}</pre>
      )}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: text is extracted page by page; short title-like lines become headings.
        Tables, images and exact layout are not preserved.
      </p>
    </ToolLayout>
  )
}
