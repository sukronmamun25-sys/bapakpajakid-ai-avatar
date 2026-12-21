import { useEffect, useState } from 'react'
import { characterStore, useCharacter } from '../../character/characterStore'
import { allSpriteUrls, resolveSprite, spriteCapabilities, type SpriteSet } from '../../character/spriteSet'
import { EXPRESSION_INFO, ACTION_INFO, ONE_SHOT_ACTIONS } from '../../character/catalog'
import { StageLoading } from './StageLoading'

interface Props {
  set: SpriteSet
  /** Dipanggil bila ada gambar yang gagal dimuat. */
  onError: (message: string) => void
}

/** Lama perpindahan antar gambar (ms). Sama dengan CSS .sprite-layer. */
const FADE_MS = 260

/** Lama gerakan sekali jalan (menyapa) sebelum kembali diam, sama dengan versi 3D (2,2 detik). */
const ONE_SHOT_MS = 2200

/**
 * Avatar versi gambar (2D). Tanpa Three.js, jadi ringan di HP.
 * Membaca gerakan + ekspresi dari characterStore yang sama dengan versi 3D,
 * jadi modul lain (nanti AI) tidak perlu tahu avatar sedang tampil sebagai apa.
 */
export function SpriteAvatar({ set, onError }: Props) {
  const action = useCharacter((s) => s.action)
  const expression = useCharacter((s) => s.expression)
  const target = resolveSprite(set, action, expression)

  const [ready, setReady] = useState(false)
  const [layers, setLayers] = useState<{ front: string; back: string | null }>({ front: target, back: null })

  // Umumkan kemampuan versi gambar.
  useEffect(() => {
    characterStore.setCapabilities(spriteCapabilities(set))
  }, [set])

  // Gerakan sekali jalan (menyapa) kembali ke diam setelah beberapa saat, seperti versi 3D.
  useEffect(() => {
    if (!ONE_SHOT_ACTIONS.has(action)) return
    const timer = window.setTimeout(() => characterStore.setAction('idle'), ONE_SHOT_MS)
    return () => window.clearTimeout(timer)
  }, [action])

  // Muat semua gambar sekali di awal supaya pergantian tidak berkedip.
  useEffect(() => {
    let cancelled = false
    const urls = allSpriteUrls(set)
    Promise.all(
      urls.map(
        (url) =>
          new Promise<void>((resolve, reject) => {
            const img = new Image()
            img.onload = () => resolve()
            img.onerror = () => reject(new Error(url))
            img.src = url
          }),
      ),
    )
      .then(() => {
        if (!cancelled) setReady(true)
      })
      .catch((error: Error) => {
        if (!cancelled) onError(`Gambar karakter tidak bisa dimuat: ${error.message}`)
      })
    return () => {
      cancelled = true
    }
  }, [set, onError])

  // Silang-pudar: gambar lama di belakang memudar, gambar baru muncul di depan.
  // (Menyesuaikan state saat target berubah, langsung saat render: pola resmi React.)
  if (layers.front !== target) {
    setLayers({ front: target, back: layers.front })
  }

  useEffect(() => {
    if (!layers.back) return
    const timer = window.setTimeout(() => setLayers((l) => ({ ...l, back: null })), FADE_MS)
    return () => window.clearTimeout(timer)
  }, [layers.back])

  if (!ready) return <StageLoading label="Memuat gambar karakter…" />

  const alt = `Bapak Pajak, ${ACTION_INFO[action].label.toLowerCase()}, ekspresi ${EXPRESSION_INFO[expression].label.toLowerCase()}`

  return (
    <div className={`sprite-avatar${set.draft ? ' sprite-draft' : ''}`}>
      <div className="sprite-breath">
        {layers.back && (
          <img
            key={`b-${layers.back}`}
            src={layers.back}
            alt=""
            aria-hidden="true"
            className="sprite-layer sprite-out"
          />
        )}
        <img
          key={`f-${layers.front}`}
          src={layers.front}
          alt={alt}
          className="sprite-layer sprite-in"
          draggable={false}
        />
      </div>
    </div>
  )
}
