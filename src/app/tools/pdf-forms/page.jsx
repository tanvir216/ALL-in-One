// PDF Forms — list the form fields of a PDF, fill the text fields, and
// download the filled PDF.
// HONEST LIMIT: only existing text fields can be filled. Creating new
// interactive form fields and complex forms need a server.
'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { pdfFormFields, fillPdfForm, readFileBytes, downloadBytes } from '../../../lib/convertTools.js'

export default function PdfFormsPage() {
  const [files, setFiles] = useState([])
  const [fields, setFields] = useState(null)
  const [values, setValues] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const onFiles = async (list) => {
    setFiles(list); setFields(null); setValues({}); setDone(''); setError('')
    if (list[0]) {
      try {
        const bytes = await readFileBytes(list[0])
        const found = await pdfFormFields(bytes)
        setFields(found)
        if (!found.length) setError('This PDF has no form fields to fill.')
      } catch (e) {
        setError(e.message || 'That file is not a valid PDF.')
      }
    }
  }

  const run = async () => {
    if (!files[0]) return setError('Please add a PDF file first.')
    setBusy(true); setError(''); setDone('')
    try {
      const bytes = await readFileBytes(files[0])
      const { bytes: out, filled } = await fillPdfForm(bytes, values)
      downloadBytes(new Uint8Array(out), 'filled-form.pdf')
      setDone(`✓ filled-form.pdf downloaded — ${filled} field(s) filled.`)
    } catch (e) {
      setError(e.message || 'Could not fill the form.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="PDF Forms" description="Fill in the form fields of a PDF."
      steps={['Add one PDF with form fields', 'Type the answers', 'Click Save — the filled PDF downloads']}
      error={error}>
      <FileDropzone files={files} onFiles={onFiles} accept=".pdf,application/pdf" label="Drop a PDF file here" />
      {fields && fields.length > 0 && (
        <div className="mt-5 space-y-3">
          <p className="text-sm font-semibold text-slate-700">{fields.length} form field(s) found:</p>
          {fields.map((f) => (
            <label key={f.name} className="block">
              <span className="text-sm font-semibold text-slate-700">{f.name} <span className="font-normal text-slate-400">({f.type})</span></span>
              <input value={values[f.name] || ''} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                placeholder={`Enter ${f.name}…`} disabled={!/text/i.test(f.type)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:bg-slate-50 disabled:text-slate-400" />
            </label>
          ))}
          <p className="text-xs text-slate-500">Only text fields can be filled here — checkboxes and dropdowns are shown but cannot be changed in the browser version.</p>
        </div>
      )}
      <button type="button" onClick={run} disabled={busy || !files[0] || !fields?.length} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Saving…' : 'Save Filled PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Honest note: only existing text fields can be filled. Creating new interactive form fields
        and handling complex forms needs a server.
      </p>
    </ToolLayout>
  )
}
