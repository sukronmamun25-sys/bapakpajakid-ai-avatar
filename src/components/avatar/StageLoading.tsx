interface Props {
  label: string
  /** true bila tampil di atas kanvas yang sudah ada. */
  overlay?: boolean
}

/** Tanda sedang memuat, dipakai di beberapa tahap area avatar. */
export function StageLoading({ label, overlay = false }: Props) {
  return (
    <div className={overlay ? 'stage-state stage-state-overlay' : 'stage-state'} role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
