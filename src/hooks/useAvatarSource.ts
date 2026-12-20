import { useCallback, useState } from 'react'
import { AVATAR_MODEL_URL, AVATAR_RENDERER } from '../config/avatar'
import { useModelAvailability } from './useModelAvailability'

export interface AvatarSourceState {
  /** 'checking' selama file GLB masih dicek. */
  source: 'checking' | 'model' | 'placeholder' | 'sprite'
  /** Pesan bila GLB ada tapi gagal dimuat. */
  modelError: string | null
  /** Pesan bila gambar karakter gagal dimuat. */
  spriteError: string | null
  reportModelError: (message: string) => void
  reportSpriteError: (message: string) => void
}

/**
 * Menentukan bentuk avatar:
 * - mode gambar → 'sprite' (cadangan: placeholder 3D bila gambar gagal dimuat)
 * - mode 3D → 'model' bila GLB ada dan bisa dibuka, selain itu 'placeholder'
 */
export function useAvatarSource(): AvatarSourceState {
  const wants3d = AVATAR_RENDERER === '3d'
  const availability = useModelAvailability(wants3d ? AVATAR_MODEL_URL : null)
  const [modelError, setModelError] = useState<string | null>(null)
  const [spriteError, setSpriteError] = useState<string | null>(null)
  const reportModelError = useCallback((message: string) => setModelError(message), [])
  const reportSpriteError = useCallback((message: string) => setSpriteError(message), [])

  let source: AvatarSourceState['source'] = 'placeholder'
  if (!wants3d) source = spriteError ? 'placeholder' : 'sprite'
  else if (availability === 'checking') source = 'checking'
  else if (availability === 'available' && modelError === null) source = 'model'

  return { source, modelError, spriteError, reportModelError, reportSpriteError }
}
