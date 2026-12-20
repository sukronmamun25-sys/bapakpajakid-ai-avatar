import { VoiceButton } from './VoiceButton'

/**
 * Tempat tanya-jawab dengan Bapak Pajak. Di Sprint 1 semua kontrol nonaktif:
 * belum ada AI yang tersambung, jadi tidak ada yang dikirim ke mana pun.
 */
export function ChatPlaceholder() {
  return (
    <section className="panel" aria-labelledby="chat-title">
      <div className="panel-head">
        <h2 id="chat-title" className="panel-title">
          Tanya Bapak Pajak
        </h2>
        <span className="badge-soon">Segera hadir</span>
      </div>

      <form className="chat-form" onSubmit={(event) => event.preventDefault()} aria-describedby="chat-help">
        <label htmlFor="chat-input" className="visually-hidden">
          Pertanyaan untuk Bapak Pajak
        </label>
        <textarea
          id="chat-input"
          className="chat-input"
          rows={2}
          placeholder="Misalnya: bagaimana hitung PPh 21 karyawan baru?"
          disabled
        />
        <div className="chat-actions">
          <VoiceButton />
          <button type="submit" className="btn btn-primary" disabled>
            Kirim
          </button>
        </div>
      </form>

      <p id="chat-help" className="panel-help">
        Chat AI dan suara belum aktif. Keduanya dibangun di sprint berikutnya setelah disetujui.
      </p>
    </section>
  )
}
