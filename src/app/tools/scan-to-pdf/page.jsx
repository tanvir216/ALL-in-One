// Scan to PDF — use your device camera to capture a photo, or upload
// images, and make one PDF out of them.
'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Download, Loader2, X } from 'lucide-react'
import ToolLayout from '../../../components/pdf/ToolLayout.jsx'
import FileDropzone from '../../../components/pdf/FileDropzone.jsx'
import { jpgToPdf, loadImageFile, downloadBytes } from '../../../lib/pdfTools.js'

export default function ScanToPdfPage() {
  const [files, setFiles] = useState([])
  const [scans, setScans] = useState([]) // [{ dataUrl, width, height }]
  const [cameraOn, setCameraOn] = useState(false)
  const [camError, setCamError] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCameraOn(false)
  }
  useEffect(() => stopCamera, [])

  const startCamera = async () => {
    setCamError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      setCameraOn(true)
      // Wait a tick for the video element to exist, then attach the stream.
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream }, 50)
    } catch {
      setCamError('Could not open the camera. Check the browser permission, or upload photos instead.')
    }
  }

  const capture = () => {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
    setScans((s) => [...s, { dataUrl, width: canvas.width, height: canvas.height }])
  }

  const run = async () => {
    const images = [...scans]
    for (const f of files) images.push(await loadImageFile(f))
    if (!images.length) return setError('Capture a photo with the camera or add image files first.')
    setBusy(true); setError(''); setDone('')
    try {
      const out = await jpgToPdf(images, 'A4', 'portrait', 10)
      downloadBytes(new Uint8Array(out), 'scan.pdf')
      setDone('✓ scan.pdf downloaded.')
    } catch (e) {
      setError(e.message || 'Could not create the PDF.')
    } finally { setBusy(false) }
  }

  return (
    <ToolLayout title="Scan to PDF" description="Use your camera or photos to make a PDF."
      steps={['Open the camera and capture pages — or upload images', 'Reorder them if needed', 'Click Convert — the PDF downloads']}
      error={error || camError}>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={cameraOn ? stopCamera : startCamera} className="btn-primary">
          <Camera size={16} /> {cameraOn ? 'Stop Camera' : 'Open Camera'}
        </button>
        {cameraOn && (
          <button type="button" onClick={capture} className="btn-primary">
            Capture Photo
          </button>
        )}
      </div>
      {cameraOn && (
        <video ref={videoRef} autoPlay playsInline className="mt-4 w-full rounded-2xl border border-slate-200 bg-black" />
      )}
      {scans.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {scans.map((s, i) => (
            <div key={i} className="relative overflow-hidden rounded-2xl border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.dataUrl} alt={`Scan ${i + 1}`} className="h-36 w-full object-cover" />
              <button type="button" aria-label={`Remove scan ${i + 1}`} onClick={() => setScans(scans.filter((_, j) => j !== i))}
                className="absolute right-2 top-2 rounded-full bg-white p-1 text-slate-600 shadow"><X size={15} /></button>
              <p className="bg-white px-2 py-1 text-center text-xs font-semibold text-slate-600">Page {i + 1}</p>
            </div>
          ))}
        </div>
      )}
      <div className="mt-5">
        <FileDropzone files={files} onFiles={(l) => { setFiles(l); setDone(''); setError('') }} accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple label="Or add photos here (JPG / PNG)" />
      </div>
      <button type="button" onClick={run} disabled={busy || (!scans.length && !files.length)} className="btn-primary mt-6">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {busy ? 'Converting…' : 'Convert to PDF'}
      </button>
      {done && <p className="mt-3 text-sm font-medium text-emerald-600">{done}</p>}
      <p className="mt-4 text-xs text-slate-500">
        Note: the camera runs only in your browser — nothing is recorded or uploaded.
        If your browser blocks the camera, use the upload box instead.
      </p>
    </ToolLayout>
  )
}
