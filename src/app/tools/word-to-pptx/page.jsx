// Word to PowerPoint — text from a .docx becomes slides.
// HONEST LIMIT: text is kept as slides; original Word formatting,
// tables and images are not preserved.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { docxToTextAndHtml, wordTextToPptxBlob, readFileBytes, downloadBlob } from '../../../lib/convertTools.js'

export default function WordToPptxPage() {
  const [files, setFiles] = useState([])
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setPreview(''); setDone(''); setError('')
    if (list[0]) {
      try {
        const bytes = await readFileBytes(list[0])
        const { text } = await docxToTextAndHtml(bytes)
        setPreview(text.slice(0, 600))
      } catch {
        setError('That file is not a valid Word (.docx) file.')
      }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a Word file first.')
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const { text } = await docxToTextAndHtml(bytes)
      const { blob, fileName } = await wordTextToPptxBlob(text)
      downloadBlob(blob, fileName)
      setDone(`✓ ${fileName} downloaded.`)
    } catch (e) {
      setError(e.message || 'Could not convert — please check the file is a .docx file.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Word to PowerPoint" description="Turn a Word document (.docx) into a slide deck."
      steps={['Add one .docx file', 'Check the text preview', 'Click Convert — the .pptx downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" label="Drop a Word file here (.docx)" />
      {preview && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-700">Text found in your document:</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{preview}{preview.length >= 600 ? '…' : ''}</p>
        </div>
      )}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to PowerPoint'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: this is a basic conversion — your text is kept as slides (a heading starts a new slide),
        but the original Word formatting, tables and images are not preserved.
      </p>
    </ToolLayout>
  )
}
