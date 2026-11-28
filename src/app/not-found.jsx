// not-found.jsx — shown for unknown URLs (App Router convention).
import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-bold text-navy-950">Page not found</h1>
      <p className="mt-2 text-slate-600">That page does not exist on VersityReport.</p>
      <Link href="/" className="btn-primary mt-6">
        Back to Home →
      </Link>
    </main>
  )
}
