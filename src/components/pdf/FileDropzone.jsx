// FileDropzone.jsx — shared drag-and-drop + file picker for PDF tools.
// Shows file name, size and a remove button. Files stay in the browser.
'use client'

import { useRef, useState } from 'react'
import { UploadCloud, X, FileText, Image as ImageIcon } from 'lucide-react'
import { formatBytes } from '../../lib/pdfTools.js'

export default function FileDropzone({ files, onFiles, accept = '.pdf', multiple = false, label = 'Drop a PDF file here, or click to choose one' }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const addFiles = (list) => {
    const incoming = Array.from(list || [])
    if (!incoming.length) return
    onFiles(multiple ? [...files, ...incoming] : incoming.slice(0, 1))
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click() }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
        className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition ${dragOver ? 'border-brand-500 bg-orange-50' : 'border-slate-300 bg-white hover:border-brand-500'}`}
      >
        <UploadCloud size={36} className="mx-auto text-brand-500" />
        <p className="mt-3 font-semibold text-slate-800">{label}</p>
        <p className="mt-1 text-sm text-slate-500">Your files stay on this device — nothing is uploaded to a server.</p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              {accept.includes('image') ? <ImageIcon size={18} className="shrink-0 text-brand-500" /> : <FileText size={18} className="shrink-0 text-brand-500" />}
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{f.name}</span>
              <span className="shrink-0 text-xs text-slate-500">{formatBytes(f.size)}</span>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onFiles(files.filter((_, j) => j !== i))} className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-red-50 hover:text-red-500">
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
