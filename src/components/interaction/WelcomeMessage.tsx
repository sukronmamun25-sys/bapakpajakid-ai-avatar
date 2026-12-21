import { BRAND } from '../../config/brand'

/** Sapaan pembuka dari Bapak Pajak. Teks statis, bukan jawaban AI. */
export function WelcomeMessage() {
  return (
    <div className="welcome">
      <p className="eyebrow">{BRAND.positioning}</p>
      <h1 className="welcome-title">
        Halo, saya <span className="accent">{BRAND.character}</span>.
      </h1>
      <p className="welcome-bubble">
        Teman belajar payroll dan pajak kamu. Fitur tanya-jawab sedang saya siapkan, jadi untuk sekarang kita kenalan
        dulu, ya. Coba putar avatar saya, atau lihat gerakan dan ekspresi di bawah.
      </p>
      <p className="welcome-tagline">{BRAND.tagline}</p>
    </div>
  )
}
