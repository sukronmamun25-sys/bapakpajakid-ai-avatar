import { useSyncExternalStore } from 'react'
import { DEFAULT_ACTION, DEFAULT_EXPRESSION } from './catalog'
import { emptyCapabilities } from './capabilities'
import type { AvatarAction, AvatarExpression, CharacterState, ModelCapabilities } from './types'

/**
 * Satu-satunya tempat state karakter. Tidak bergantung pada React, AI, atau suara.
 *
 * - Tombol di UI, dan nanti modul chat AI, cukup memanggil setAction / setExpression.
 * - Komponen 3D membaca getState() di dalam useFrame, jadi tidak ada render ulang React
 *   setiap kali karakter bergerak.
 * - Permintaan yang tidak didukung model ditolak dan jatuh ke keadaan netral.
 */

export interface CharacterStoreState extends CharacterState {
  capabilities: ModelCapabilities
  /** Naik setiap kali gerakan diminta, supaya gerakan yang sama bisa diputar ulang. */
  actionNonce: number
}

type Listener = () => void

let state: CharacterStoreState = {
  action: DEFAULT_ACTION,
  expression: DEFAULT_EXPRESSION,
  capabilities: emptyCapabilities(),
  actionNonce: 0,
}
const listeners = new Set<Listener>()

function emit(next: CharacterStoreState) {
  state = next
  for (const listener of listeners) listener()
}

export const characterStore = {
  getState: (): CharacterStoreState => state,

  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  /** Minta gerakan. Mengembalikan false bila model tidak mendukungnya (lalu kembali ke idle). */
  setAction(action: AvatarAction): boolean {
    const supported = action === 'idle' || state.capabilities.actions[action].source !== 'none'
    emit({ ...state, action: supported ? action : 'idle', actionNonce: state.actionNonce + 1 })
    return supported
  },

  /** Minta ekspresi. Mengembalikan false bila model tidak mendukungnya (lalu kembali ke netral). */
  setExpression(expression: AvatarExpression): boolean {
    const supported = expression === 'neutral' || state.capabilities.expressions[expression].source !== 'none'
    emit({ ...state, expression: supported ? expression : 'neutral' })
    return supported
  },

  /** Dipanggil komponen avatar setelah model (atau placeholder) siap. */
  setCapabilities(capabilities: ModelCapabilities) {
    const actionOk = state.action === 'idle' || capabilities.actions[state.action].source !== 'none'
    const expressionOk = state.expression === 'neutral' || capabilities.expressions[state.expression].source !== 'none'
    emit({
      ...state,
      capabilities,
      action: actionOk ? state.action : 'idle',
      expression: expressionOk ? state.expression : 'neutral',
    })
  },

  /** Kembali ke keadaan awal (dipakai saat model diganti dan di tes). */
  reset() {
    emit({ action: DEFAULT_ACTION, expression: DEFAULT_EXPRESSION, capabilities: emptyCapabilities(), actionNonce: 0 })
  },
}

/** Hook React dengan selector: komponen hanya render ulang bila nilai yang dipilih berubah. */
export function useCharacter<T>(selector: (s: CharacterStoreState) => T): T {
  return useSyncExternalStore(
    characterStore.subscribe,
    () => selector(characterStore.getState()),
    () => selector(characterStore.getState()),
  )
}
