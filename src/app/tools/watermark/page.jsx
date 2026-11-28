// Watermark — stamp text over every page of a PDF.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { watermarkPdf, readFileBytes, downloadBytes, getPdfPageCount } from '../../../lib/pdfTools.js'

const POSITIONS = [
  ['diagonal', 'Diagonal (across the middle)'],
  ['centre', 'Centre'],
  ['tiled', 'Tiled (repeated)'],
]

export default function WatermarkPage() {
  const [files, setFiles] = useState([])
  const [pageCount, setPageCount] = useState(0)
  const [text, setText] = useState('CONFIDENTIAL')
  const [fontSize, setFontSize] = useState(48)
  const [color, setColor] = useState('#dc2626')
  const [opacity, setOpacity] = useState(0.3)
  const [rotation, setRotation] = useState(-45)
  const [position, setPosition] = useState('diagonal')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const onFiles = async (list) => {
    setFiles(list); setDone(false); setError('')
    if (list[0]) {
      try { setPageCount(await getPdfPageCount(await readFileBytes(list[0]))) }
      catch { setError('That file is not a valid PDF.'); setPageCount(0) }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    if (!text.trim()) return setError('Please enter the watermark text.')
    setBusy(true); setError(''); setDone(false)
    try {
      const out = await watermarkPdf(await readFileBytes(files[0]), { text, fontSize, color, opacity, rotation, position })
      downloadBytes(out, 'watermarked.pdf')
      setDone(true)
    } catch (e) {
      setError(`Could not add the watermark. (${e.message})`)
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Watermark" description="Stamp an image or text over your PDF in seconds. Choose the size, colour, transparency and position."
      steps={['Add one PDF file', 'Write your watermark text and style it', 'Click Apply — the watermarked PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {pageCount > 0 && <p className="mt-3 text-sm text-slate-600">This PDF has <b>{pageCount}</b> pages — the watermark will be added to every page.</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">Watermark text</span>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. CONFIDENTIAL"
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Font size: {fontSize}</span>
          <input type="range" min={16} max={100} value={fontSize} onChange={(e) => setFontSize(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Opacity: {Math.round(opacity * 100)}%</span>
          <input type="range" min={0.1} max={0.9} step={0.05} value={opacity} onChange={(e) => setOpacity(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Colour</span>
          <span className="mt-1 flex items-center gap-2">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-12 cursor-pointer rounded border border-slate-300" />
            <span className="text-sm text-slate-600">{color}</span>
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Rotation: {rotation}°</span>
          <input type="range" min={-90} max={90} value={rotation} onChange={(e) => setRotation(+e.target.value)} className="mt-3 w-full" />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">Position</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {POSITIONS.map(([v, label]) => (
              <button key={v} type="button" onClick={() => setPosition(v)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${position === v ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-white shadow-md shadow-orange-300/50' : 'border border-slate-300 bg-white'}`}>{label}</button>
            ))}
          </div>
        </label>
      </div>
      <button type="button" onClick={run} disabled={busy || !files[0]}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Applying…' : 'Apply Watermark'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">✓ watermarked.pdf downloaded.</p>}
    </ToolLayout>
  )
}
