// Word to PDF — the .docx is shown as a preview, then exported to PDF.
// HONEST LIMIT: basic conversion — text and simple formatting are kept;
// complex Word layouts, tables and fonts may look different.
'use client'

import { useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { docxToTextAndHtml, elementToPdf, textToPdfBytes, readFileBytes, downloadBytes } from '../../../lib/convertTools.js'

export default function WordToPdfPage() {
  const [files, setFiles] = useState([])
  const [html, setHtml] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const previewRef = useRef(null)

  const onFiles = async (list) => {
    setFiles(list); setHtml(''); setText(''); setDone(''); setError('')
    if (list[0]) {
      try {
        const bytes = await readFileBytes(list[0])
        const out = await docxToTextAndHtml(bytes)
        setHtml(out.html)
        setText(out.text)
      } catch {
        setError('That file is not a valid Word (.docx) file.')
      }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a Word file first.')
    setBusy(true); setError(''); setDone('')
    try {
      if (previewRef.current) {
        await elementToPdf(previewRef.current, 'document.pdf')
      } else {
        const out = await textToPdfBytes(text, files[0].name.replace(/\.docx$/i, ''))
        downloadBytes(new Uint8Array(out), 'document.pdf')
      }
      setDone('✓ document.pdf downloaded.')
    } catch (e) {
      // Fallback: plain-text PDF if the preview screenshot fails.
      try {
        const out = await textToPdfBytes(text, files[0].name.replace(/\.docx$/i, ''))
        downloadBytes(new Uint8Array(out), 'document.pdf')
        setDone('✓ document.pdf downloaded (plain-text layout).')
      } catch {
        setError(e.message || 'Could not convert — please check the file is a .docx file.')
      }
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Word to PDF" description="Convert a Word document (.docx) into a PDF."
      steps={['Add one .docx file', 'Check the preview below', 'Click Convert — the PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" label="Drop a Word file here (.docx)" />
      {html && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-slate-700">Preview — this is what goes into the PDF:</p>
          <div
            ref={previewRef}
            className="prose mt-2 max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-800"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      )}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: this is a basic conversion — text and simple formatting are kept; complex Word layouts,
        tables and fonts may look different. Exact conversion needs a server.
      </p>
    </ToolLayout>
  )
}
