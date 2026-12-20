import { BRAND } from '../../config/brand'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="footer-brand">
          <strong>{BRAND.name}</strong> · {BRAND.tagline}
        </p>
        <p className="label-mono">{BRAND.signature}</p>
        <p className="muted footer-note">
          Prototipe Sprint 1. Avatar masih placeholder dan belum memberi jawaban pajak apa pun.
        </p>
      </div>
    </footer>
  )
}
