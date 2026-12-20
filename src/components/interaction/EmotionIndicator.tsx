import { EMOTIONS, EMOTION_ORDER } from '../../data/emotions'
import type { EmotionId } from '../../types/avatar'

interface Props {
  current: EmotionId
  onChange: (id: EmotionId) => void
  /** Ekspresi hanya bisa ditampilkan oleh avatar placeholder di Sprint 1. */
  canPreview: boolean
}

/**
 * Menampilkan emosi Bapak Pajak saat ini.
 * Tombol di bawahnya hanya pratinjau manual; belum ada AI yang memilih emosi.
 */
export function EmotionIndicator({ current, onChange, canPreview }: Props) {
  const emotion = EMOTIONS[current]

  return (
    <section className="panel" aria-labelledby="emotion-title">
      <div className="panel-head">
        <h2 id="emotion-title" className="panel-title">
          Emosi
        </h2>
        <span className="label-mono">Pratinjau manual</span>
      </div>

      <p className="emotion-status" role="status" aria-live="polite">
        <span className="emotion-dot" style={{ backgroundColor: emotion.color }} aria-hidden="true" />
        <strong>{emotion.label}</strong>
        <span className="muted">{emotion.description}</span>
      </p>

      <div className="emotion-buttons" role="group" aria-label="Pilih ekspresi untuk dipratinjau">
        {EMOTION_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className="pill"
            aria-pressed={id === current}
            disabled={!canPreview}
            onClick={() => onChange(id)}
          >
            {EMOTIONS[id].label}
          </button>
        ))}
      </div>

      <p className="panel-help">
        {canPreview
          ? 'Nanti emosi dipilih otomatis sesuai isi percakapan. Sekarang kamu bisa mencobanya sendiri.'
          : 'Model 3D yang terpasang belum punya animasi wajah, jadi pratinjau ekspresi dimatikan.'}
      </p>
    </section>
  )
}
