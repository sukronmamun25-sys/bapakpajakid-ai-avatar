import { MathUtils, type Mesh, type Object3D } from 'three'
import { characterStore } from './characterStore'
import { findMorphMeshes } from './capabilities'
import { EXPRESSION_MORPH_RECIPES } from './mapping'

/** Kecepatan perubahan ekspresi. */
const DAMPING = 8
/** Kedip setiap sekian detik, hanya bila model punya morph kedip. */
const BLINK_INTERVAL = 4.2
const BLINK_DURATION = 0.14
const BLINK_TARGETS = ['eyeBlinkLeft', 'eyeBlinkRight', 'eyeBlink_L', 'eyeBlink_R', 'eyesClosed', 'blink']

/**
 * Mengatur morphTargetInfluences wajah sesuai ekspresi di characterStore.
 * Hanya menyentuh morph target yang disebut di resep ekspresi atau kedip;
 * morph lain (mis. dari klip animasi) dibiarkan.
 * Bila model tidak punya morph target, kelas ini tidak melakukan apa-apa.
 */
export class ExpressionController {
  private readonly meshes: Mesh[]
  private readonly managed: Set<string>
  private readonly blinkNames: string[]
  private time = 0
  private reducedMotion: boolean

  constructor(root: Object3D, options: { reducedMotion?: boolean } = {}) {
    this.meshes = findMorphMeshes(root)
    this.reducedMotion = options.reducedMotion ?? false
    const available = new Set(this.meshes.flatMap((m) => Object.keys(m.morphTargetDictionary ?? {})))
    const recipeNames = Object.values(EXPRESSION_MORPH_RECIPES).flatMap((r) => Object.keys(r))
    this.managed = new Set(recipeNames.filter((n) => available.has(n)))
    this.blinkNames = BLINK_TARGETS.filter((n) => available.has(n))
  }

  /** true bila model punya morph target yang bisa dipakai untuk ekspresi. */
  get supported(): boolean {
    return this.managed.size > 0
  }

  get canBlink(): boolean {
    return this.blinkNames.length > 0
  }

  setReducedMotion(value: boolean) {
    this.reducedMotion = value
  }

  update(delta: number) {
    if (this.meshes.length === 0) return
    this.time += delta
    const { expression, capabilities } = characterStore.getState()
    const weights = capabilities.expressions[expression].weights

    const blinkPhase = this.time % BLINK_INTERVAL
    const blinkValue =
      !this.reducedMotion && blinkPhase < BLINK_DURATION ? Math.sin((blinkPhase / BLINK_DURATION) * Math.PI) : 0

    for (const mesh of this.meshes) {
      const dict = mesh.morphTargetDictionary
      const influences = mesh.morphTargetInfluences
      if (!dict || !influences) continue

      for (const name of this.managed) {
        const index = dict[name]
        if (index === undefined) continue
        const target = weights[name] ?? 0
        influences[index] = this.reducedMotion ? target : MathUtils.damp(influences[index], target, DAMPING, delta)
      }
      for (const name of this.blinkNames) {
        const index = dict[name]
        if (index !== undefined) influences[index] = blinkValue
      }
    }
  }

  /** Kembalikan semua morph yang dikelola ke nol. */
  dispose() {
    for (const mesh of this.meshes) {
      const dict = mesh.morphTargetDictionary
      if (!dict || !mesh.morphTargetInfluences) continue
      for (const name of [...this.managed, ...this.blinkNames]) {
        const index = dict[name]
        if (index !== undefined) mesh.morphTargetInfluences[index] = 0
      }
    }
  }
}
