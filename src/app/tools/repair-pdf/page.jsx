// Repair PDF — rebuild the file with pdf-lib and report what was recovered.
// HONEST LIMIT: badly damaged files may not recover at all.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { repairPdfBytes, readFileBytes, downloadBytes } from '../../../lib/convertTools.js'

export default function RepairPdfPage() {
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const { bytes: out, pages } = await repairPdfBytes(bytes)
      downloadBytes(new Uint8Array(out), 'repaired.pdf')
      setDone(`✓ repaired.pdf downloaded — ${pages} pages recovered.`)
    } catch (e) {
      setError('This file could not be repaired. It may be too damaged, or not a PDF at all. (' + (e.message || '') + ')')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Repair PDF" description="Rebuild a damaged PDF and recover what can be saved."
      steps={['Add one PDF file', 'Click Repair', 'Download the rebuilt PDF']}
      error={error}>
      <FileDropzone files={files} onFiles={(l) => { setFiles(l); setDone(''); setError('') }} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      <button type="button" onClick={run} disabled={busy || !files[0]} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Repairing…' : 'Repair PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: the file is rebuilt page by page in your browser. Badly damaged files
        (missing pages, broken data) may not recover — this tool cannot work miracles.
      </p>
    </ToolLayout>
  )
}
