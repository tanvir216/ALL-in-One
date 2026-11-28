// PowerPoint to PDF — best-effort: slide TEXT is kept as PDF pages.
// HONEST LIMIT: the original slide design, images, animations and exact
// layout are NOT preserved. Exact conversion needs a server (LibreOffice)
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { pptxSlidesText, pptxToPdfBytes, readFileBytes, downloadBytes } from '../../../lib/convertTools.js'

export default function PptToPdfPage() {
  const [files, setFiles] = useState([])
  const [slides, setSlides] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setSlides(null); setDone(''); setError('')
    if (list[0]) {
      try {
        const bytes = await readFileBytes(list[0])
        setSlides(await pptxSlidesText(bytes))
      } catch (e) {
        setError(e.message || 'That file is not a valid PowerPoint (.pptx) file.')
      }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PowerPoint file first.')
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const out = await pptxToPdfBytes(bytes)
      downloadBytes(new Uint8Array(out), 'presentation.pdf')
      setDone('✓ presentation.pdf downloaded.')
    } catch (e) {
      setError(e.message || 'Could not convert — please check the file is a .pptx file.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="PowerPoint to PDF" description="Convert a PowerPoint (.pptx) file into a PDF."
      steps={['Add one .pptx file', 'Check the slide text below', 'Click Convert — the PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" label="Drop a PowerPoint file here (.pptx)" />
      {slides && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-700">{slides.length} slides found — slide text preview:</p>
          <ul className="mt-2 max-h-56 space-y-2 overflow-auto text-sm text-slate-600">
            {slides.map((paras, i) => (
              <li key={i} className="rounded-xl bg-slate-50 px-3 py-2">
                <b className="text-navy-950">Slide {i + 1}:</b> {paras.slice(0, 3).join(' • ') || '(no text on this slide)'}
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: this is a basic conversion — slide text is kept, but the original slide design, images,
        animations and exact layout are NOT preserved. For an exact conversion a server is needed.
      </p>
    </ToolLayout>
  )
}
