// Merge PDF — upload 2+ PDFs, reorder, merge into one.
'use client'

import { useState } from 'react'
import { ArrowUp, ArrowDown, Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { mergePdfs, readFileBytes, downloadBytes, getPdfPageCount, formatBytes } from '../../../lib/pdfTools.js'

export default function MergePage() {
  const [files, setFiles] = useState([])
  const [pages, setPages] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const onFiles = async (list) => {
    setFiles(list); setDone(false); setError('')
    const info = {}
    for (const f of list) {
      try { info[f.name] = await getPdfPageCount(await readFileBytes(f)) } catch { info[f.name] = '?' }
    }
    setPages(info)
  }

  const move = (i, dir) => {
    const next = [...files]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setFiles(next); setDone(false)
  }

  const run = async () => {
    if (files.length < 2) return setError('Please add at least 2 PDF files.')
    setBusy(true); setError('')
    try {
      const inputs = []
      for (const f of files) inputs.push({ bytes: await readFileBytes(f) })
      const out = await mergePdfs(inputs)
      downloadBytes(out, 'merged.pdf')
      setDone(true)
    } catch (e) {
      setError(`Could not merge — please check the files are valid PDFs. (${e.message})`)
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Merge PDF" description="Combine several PDFs into one file, in the order you choose."
      steps={['Add 2 or more PDF files', 'Reorder them with the arrows', 'Click Merge — the combined PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" multiple label="Drop your PDF files here" />
      {files.length > 0 && (
        <ol className="mt-4 space-y-2">
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 font-bold text-brand-500">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{f.name}</span>
              <span className="text-xs text-slate-500">{pages[f.name] ?? '…'} pages · {formatBytes(f.size)}</span>
              <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-full p-1.5 hover:bg-slate-100 disabled:opacity-30"><ArrowUp size={16} /></button>
              <button type="button" aria-label="Move down" disabled={i === files.length - 1} onClick={() => move(i, 1)} className="rounded-full p-1.5 hover:bg-slate-100 disabled:opacity-30"><ArrowDown size={16} /></button>
            </li>
          ))}
        </ol>
      )}
      <button type="button" onClick={run} disabled={busy || files.length < 2}
        className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Merging…' : 'Merge PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">✓ merged.pdf downloaded.</p>}
    </ToolLayout>
  )
}
