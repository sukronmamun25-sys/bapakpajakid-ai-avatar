/**
 * Tombol suara. Sengaja nonaktif sampai fitur suara dibangun,
 * jadi tidak meminta izin mikrofon dan tidak merekam apa pun.
 */
export function VoiceButton() {
  return (
    <button
      type="button"
      className="btn btn-icon"
      disabled
      aria-label="Bicara dengan suara (belum tersedia)"
      title="Fitur suara belum tersedia"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z"
        />
      </svg>
      <span className="btn-icon-label">Suara</span>
    </button>
  )
}
