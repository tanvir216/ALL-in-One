// JPEG to PDF — JPEG is the same format as JPG, so this route reuses the
// JPG to PDF tool. Listed separately so users searching for "JPEG to PDF"
// find it. See README for the note.
import JpgToPdfPage from '../jpg-to-pdf/page'

export const metadata = { title: 'JPEG to PDF — VersityReport' }

export default function JpegToPdfPage() {
  return <JpgToPdfPage />
}
