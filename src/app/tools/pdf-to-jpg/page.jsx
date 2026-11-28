// PDF to JPG — render every page as a JPG image.
// Needs internet once, to load the pdf.js worker from a CDN.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { pdfToJpg, zipFiles, downloadBlob, readFileBytes, getPdfPageCount } from '../../../lib/pdfTools.js'

export default function PdfToJpgPage() {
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
      const jpgs = await pdfToJpg(bytes, 2)
      if (jpgs.length === 1) {
        downloadBlob(jpgs[0].blob, jpgs[0].name)
        setDone('✓ page-1.jpg downloaded.')
      } else {
        const zip = await zipFiles(jpgs)
        downloadBlob(zip, 'pdf-pages.zip')
        setDone(`✓ ${jpgs.length} pages downloaded together as a ZIP.`)
      }
    } catch (e) {
      setError(`Could not convert. (${e.message})`)
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="PDF to JPG" description="Convert each PDF page into a JPG image."
      steps={['Add one PDF file', 'Click Convert', 'Download the JPGs (a ZIP if there are several pages)']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages — {pageCount} JPGs will be created.</p>}
      <button type="button" onClick={run} disabled={busy || !files[0]}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to JPG'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 text-xs text-slate-500">Note: the pdf.js worker loads once from the internet to render page images — your PDF file is never uploaded anywhere.</p>
    </ToolLayout>
  )
}
