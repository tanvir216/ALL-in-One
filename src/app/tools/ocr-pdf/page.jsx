// OCR PDF — read the text of a scanned PDF page by page (OCR) and
// download it as a text file.
// HONEST LIMIT: OCR accuracy depends on scan quality. Needs internet
// once to load the OCR model.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { ocrImageText, pdfPageImage, readFileBytes, downloadBlob } from '../../../lib/convertTools.js'
import { getPdfPageCount } from '../../../lib/pdfTools.js'

export default function OcrPdfPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [progress, setProgress] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setText(''); setDone(''); setError('')
    if (list[0]) {
      try { setPageCount(await getPdfPageCount(await readFileBytes(list[0]))) }
      catch { setError('That file is not a valid PDF.'); setPageCount(0) }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    setBusy(true); setError(''); setDone(''); setText('')
    try {
      const bytes = await readFileBytes(files[0])
      const out = []
      for (let i = 1; i <= pageCount; i++) {
        setProgress(`Reading page ${i} of ${pageCount}…`)
        const img = await pdfPageImage(bytes, i, 1.5)
        const found = await ocrImageText(img, () => {})
        out.push(`--- Page ${i} ---\n${found.trim()}`)
      }
      const full = out.join('\n\n')
      setText(full)
      downloadBlob(new Blob([full], { type: 'text/plain' }), 'ocr-text.txt')
      setDone(`✓ ocr-text.txt downloaded — text from ${pageCount} pages.`)
    } catch (e) {
      setError(e.message || 'Could not read the text. Check your internet connection (the OCR model loads once).')
    } finally { setBusy(false); setProgress('') }
  }

  return (
    <ToolLayout title="OCR PDF" description="Read the text in a scanned PDF and download it as text."
      steps={['Add one scanned PDF', 'Click Read Text — OCR reads every page', 'Download the .txt file']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages.</p>}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? (progress || 'Reading…') : 'Read Text (OCR)'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      {text && (
        <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700">{text.slice(0, 3000)}</pre>
      )}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: OCR accuracy depends on scan quality — clear printed text reads well, blurry
        or handwritten text may not. Needs internet once to load the OCR model.
      </p>
    </ToolLayout>
  )
}
