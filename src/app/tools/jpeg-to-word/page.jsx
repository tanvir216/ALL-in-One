// JPEG to Word — read the text in a photo with OCR, then download a .docx.
// HONEST LIMIT: OCR accuracy depends on image clarity. Clear printed text
// reads well; handwriting, blurry photos and complex layouts may not read
// correctly. Needs internet once to load the OCR model.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { ocrImageText, textToDocxBlob, downloadBlob } from '../../../lib/convertTools.js'

export default function JpegToWordPage() {
  const [files, setFiles] = useState([])
  const [text, setText] = useState('')
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const run = async () => {
    if (!files[0]) return setError('Please add an image first.')
    setBusy(true); setError(''); setDone(''); setText(''); setProgress(0)
    try {
      const found = await ocrImageText(files[0], (p) => setProgress(p))
      if (!found.trim()) throw new Error('No text could be read from this image. Try a clearer, well-lit photo of printed text.')
      setText(found)
      setDone('✓ Text read from your image — edit it below, then download the Word file.')
    } catch (e) {
      setError(e.message || 'Could not read the text. Check your internet connection (the OCR model loads once) and try a clearer image.')
    } finally { setBusy(false); setProgress(0) }
  }

  const download = async () => {
    try {
      const blob = await textToDocxBlob(text, 'OCR result')
      downloadBlob(blob, 'document.docx')
    } catch (e) {
      setError(e.message || 'Could not create the Word file.')
    }
  }

  return (
    <ToolLayout title="JPEG to Word" description="Read the text in a photo (OCR) and download it as a Word file."
      steps={['Add one JPG / PNG image', 'Click Read Text — OCR reads it', 'Edit the text, then download the .docx']}
      error={error}>
      <FileDropzone files={files} onFiles={(l) => { setFiles(l); setText(''); setDone(''); setError('') }} accept="image/jpeg,image/png,.jpg,.jpeg,.png" label="Drop an image here (JPG / PNG)" />
      <button type="button" onClick={run} disabled={busy || !files.length} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? `Reading text… ${progress}%` : 'Read Text (OCR)'}
      </button>
      {busy && progress > 0 && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      {text && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-slate-700">Text found — you can edit it before downloading:</p>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10}
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-white p-4 text-sm text-slate-800" />
          <button type="button" onClick={download} className="btn-primary mt-4">
            <Download size={16} /> Download .docx
          </button>
        </div>
      )}
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: text is read from the image with OCR — accuracy depends on image clarity.
        Handwriting and complex layouts may not read correctly. Needs internet once to load the OCR model.
      </p>
    </ToolLayout>
  )
}
