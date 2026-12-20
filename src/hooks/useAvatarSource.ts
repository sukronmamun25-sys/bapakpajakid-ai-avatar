import { useCallback, useState } from 'react'
import { AVATAR_MODEL_URL } from '../config/avatar'
import { useModelAvailability } from './useModelAvailability'

export interface AvatarSourceState {
  /** 'checking' selama file GLB masih dicek. */
  source: 'checking' | 'model' | 'placeholder'
  /** Pesan bila GLB ada tapi gagal dimuat. */
  modelError: string | null
  reportModelError: (message: string) => void
}

/** Menentukan apakah avatar memakai model GLB final atau placeholder. */
export function useAvatarSource(): AvatarSourceState {
  const availability = useModelAvailability(AVATAR_MODEL_URL)
  const [modelError, setModelError] = useState<string | null>(null)
  const reportModelError = useCallback((message: string) => setModelError(message), [])

  let source: AvatarSourceState['source'] = 'placeholder'
  if (availability === 'checking') source = 'checking'
  else if (availability === 'available' && modelError === null) source = 'model'

  return { source, modelError, reportModelError }
}
