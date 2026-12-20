import { useEffect, useState } from 'react'

export type ModelAvailability = 'checking' | 'available' | 'missing'

/**
 * Mengecek apakah file GLB benar-benar ada sebelum mencoba memuatnya.
 *
 * Catatan: server dev Vite (dan banyak hosting) membalas alamat yang tidak ada
 * dengan index.html berstatus 200. Karena itu yang dicek bukan hanya status,
 * tapi juga jenis isinya: kalau yang datang HTML, berarti modelnya tidak ada.
 */
export function useModelAvailability(url: string): ModelAvailability {
  const [state, setState] = useState<ModelAvailability>('checking')

  useEffect(() => {
    const controller = new AbortController()

    fetch(url, { method: 'HEAD', signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        const type = res.headers.get('content-type') ?? ''
        const isHtml = type.includes('text/html')
        setState(res.ok && !isHtml ? 'available' : 'missing')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState('missing')
      })

    return () => controller.abort()
  }, [url])

  return state
}
