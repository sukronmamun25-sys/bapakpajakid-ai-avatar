import {
  AnimationMixer,
  LoopOnce,
  LoopRepeat,
  type AnimationAction,
  type AnimationClip,
  type Event,
  type Object3D,
} from 'three'
import { ONE_SHOT_ACTIONS } from './catalog'
import { characterStore, type CharacterStoreState } from './characterStore'
import type { AvatarAction } from './types'

/** Lama perpindahan halus antar gerakan, dalam detik. */
export const CROSSFADE_SECONDS = 0.35

/**
 * Pengendali gerakan berbasis THREE.AnimationMixer.
 * Kelas biasa (bukan hook) supaya bisa diuji tanpa browser.
 *
 * Aturan:
 * - Gerakan yang klipnya tidak ada jatuh ke klip 'idle'.
 * - Bila klip 'idle' pun tidak ada, model diam di pose bawaannya (netral).
 * - Gerakan sekali jalan (menyapa) kembali ke 'idle' setelah selesai.
 */
export class AnimationController {
  readonly mixer: AnimationMixer
  private readonly clips: Map<string, AnimationClip>
  private current: AnimationAction | null = null
  private currentLogical: AvatarAction | null = null
  private lastNonce = -1
  private lastRequested: AvatarAction | null = null
  private lastCapabilities: CharacterStoreState['capabilities'] | null = null
  private unsubscribe: () => void
  private reducedMotion: boolean

  constructor(root: Object3D, clips: AnimationClip[], options: { reducedMotion?: boolean } = {}) {
    this.mixer = new AnimationMixer(root)
    this.clips = new Map(clips.map((c) => [c.name, c]))
    this.reducedMotion = options.reducedMotion ?? false
    this.mixer.addEventListener('finished', this.handleFinished)
    this.unsubscribe = characterStore.subscribe(() => this.sync(characterStore.getState()))
    this.sync(characterStore.getState())
  }

  /** Nama gerakan logis yang sedang diputar (null = pose bawaan). */
  get playing(): AvatarAction | null {
    return this.currentLogical
  }

  /** Nama klip yang sedang diputar. */
  get playingClip(): string | null {
    return this.current?.getClip().name ?? null
  }

  setReducedMotion(value: boolean) {
    this.reducedMotion = value
    if (this.current && this.currentLogical === 'idle') this.current.paused = value
  }

  /** Dipanggil setiap frame. */
  update(delta: number) {
    this.mixer.update(delta)
  }

  dispose() {
    this.unsubscribe()
    this.mixer.removeEventListener('finished', this.handleFinished)
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.mixer.getRoot())
    this.current = null
  }

  private sync(state: CharacterStoreState) {
    // Hanya bereaksi pada permintaan gerakan baru atau model baru,
    // bukan pada perubahan ekspresi.
    const sameRequest =
      state.action === this.lastRequested &&
      state.actionNonce === this.lastNonce &&
      state.capabilities === this.lastCapabilities
    if (sameRequest) return
    this.lastRequested = state.action
    this.lastNonce = state.actionNonce
    this.lastCapabilities = state.capabilities
    this.play(state.action, state)
  }

  private resolveClip(
    action: AvatarAction,
    state: CharacterStoreState,
  ): { logical: AvatarAction; clip: AnimationClip } | null {
    const wanted = state.capabilities.actions[action].clipName
    if (wanted && this.clips.has(wanted)) return { logical: action, clip: this.clips.get(wanted)! }
    const idle = state.capabilities.actions.idle.clipName
    if (idle && this.clips.has(idle)) return { logical: 'idle', clip: this.clips.get(idle)! }
    return null
  }

  private play(action: AvatarAction, state: CharacterStoreState) {
    const fade = this.reducedMotion ? 0 : CROSSFADE_SECONDS
    const resolved = this.resolveClip(action, state)

    if (!resolved) {
      // Tidak ada klip sama sekali: lepas gerakan, model kembali ke pose bawaan.
      this.current?.fadeOut(fade)
      this.current = null
      this.currentLogical = null
      return
    }

    const next = this.mixer.clipAction(resolved.clip)
    const oneShot = ONE_SHOT_ACTIONS.has(resolved.logical)
    next.setLoop(oneShot ? LoopOnce : LoopRepeat, oneShot ? 1 : Infinity)
    next.clampWhenFinished = oneShot
    next.enabled = true
    next.paused = this.reducedMotion && resolved.logical === 'idle'
    next.setEffectiveTimeScale(1)

    if (next === this.current) {
      next.reset().play()
    } else {
      next.reset().setEffectiveWeight(1).fadeIn(fade).play()
      this.current?.fadeOut(fade)
    }
    this.current = next
    this.currentLogical = resolved.logical
  }

  private handleFinished = (event: Event & { action?: AnimationAction }) => {
    if (
      event.action &&
      event.action === this.current &&
      this.currentLogical &&
      ONE_SHOT_ACTIONS.has(this.currentLogical)
    ) {
      characterStore.setAction('idle')
    }
  }
}
