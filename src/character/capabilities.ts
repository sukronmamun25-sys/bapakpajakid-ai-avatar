import type { AnimationClip, Mesh, Object3D } from 'three'
import { ACTION_ORDER, EXPRESSION_ORDER } from './catalog'
import { ACTION_CLIP_PATTERNS, EXPRESSION_MORPH_RECIPES } from './mapping'
import type { ActionCapability, ExpressionCapability, ModelCapabilities } from './types'

/** Kemampuan saat model belum diketahui (sedang memuat). */
export function emptyCapabilities(): ModelCapabilities {
  return {
    kind: 'unknown',
    actions: Object.fromEntries(
      ACTION_ORDER.map((a) => [a, { source: 'none', clipName: null }]),
    ) as ModelCapabilities['actions'],
    expressions: Object.fromEntries(
      EXPRESSION_ORDER.map((e) => [e, { source: 'none', weights: {} }]),
    ) as ModelCapabilities['expressions'],
    clipNames: [],
    morphTargetNames: [],
    hasSkeleton: false,
  }
}

/** Avatar placeholder menggerakkan semuanya lewat kode, dan diberi label begitu. */
export function placeholderCapabilities(): ModelCapabilities {
  const caps = emptyCapabilities()
  caps.kind = 'placeholder'
  for (const a of ACTION_ORDER) caps.actions[a] = { source: 'procedural', clipName: null }
  for (const e of EXPRESSION_ORDER) caps.expressions[e] = { source: 'procedural', weights: {} }
  return caps
}

/** Semua mesh yang punya morph target. */
export function findMorphMeshes(root: Object3D): Mesh[] {
  const meshes: Mesh[] = []
  root.traverse((child) => {
    const mesh = child as Mesh
    if (mesh.isMesh && mesh.morphTargetDictionary && Object.keys(mesh.morphTargetDictionary).length > 0) {
      meshes.push(mesh)
    }
  })
  return meshes
}

/**
 * Membaca kemampuan GLB yang sudah dimuat: klip apa yang ada, morph target
 * apa yang ada. Hasilnya hanya berisi yang benar-benar ditemukan di file.
 */
export function detectCapabilities(root: Object3D, clips: AnimationClip[]): ModelCapabilities {
  const caps = emptyCapabilities()
  caps.kind = 'model'
  caps.clipNames = clips.map((c) => c.name)

  let hasSkeleton = false
  root.traverse((child) => {
    if ((child as { isSkinnedMesh?: boolean }).isSkinnedMesh) hasSkeleton = true
  })
  caps.hasSkeleton = hasSkeleton

  // Gerakan: klip pertama yang namanya cocok. Satu klip tidak dipakai dua kali.
  const used = new Set<string>()
  for (const action of ACTION_ORDER) {
    const clip = ACTION_CLIP_PATTERNS[action]
      .map((pattern) => clips.find((c) => !used.has(c.name) && pattern.test(c.name)))
      .find((c) => c !== undefined)
    if (clip) {
      used.add(clip.name)
      caps.actions[action] = { source: 'clip', clipName: clip.name } satisfies ActionCapability
    }
  }

  // Ekspresi: hanya morph target yang ada di model.
  const names = new Set<string>()
  for (const mesh of findMorphMeshes(root)) {
    for (const name of Object.keys(mesh.morphTargetDictionary ?? {})) names.add(name)
  }
  caps.morphTargetNames = [...names].sort()

  for (const expression of EXPRESSION_ORDER) {
    if (expression === 'neutral') {
      // Netral = semua morph ke nol. Selalu bisa, karena itu keadaan dasar model.
      caps.expressions.neutral = { source: names.size > 0 ? 'morph' : 'none', weights: {} }
      continue
    }
    const weights: Record<string, number> = {}
    for (const [target, weight] of Object.entries(EXPRESSION_MORPH_RECIPES[expression])) {
      if (names.has(target)) weights[target] = weight
    }
    caps.expressions[expression] = (
      Object.keys(weights).length > 0 ? { source: 'morph', weights } : { source: 'none', weights: {} }
    ) satisfies ExpressionCapability
  }

  return caps
}

/** Ringkasan singkat untuk UI, mis. "3 dari 5 gerakan". */
export function countSupported(caps: ModelCapabilities) {
  const actions = ACTION_ORDER.filter((a) => a !== 'idle' && caps.actions[a].source !== 'none').length
  const expressions = EXPRESSION_ORDER.filter((e) => e !== 'neutral' && caps.expressions[e].source !== 'none').length
  return { actions, totalActions: ACTION_ORDER.length - 1, expressions, totalExpressions: EXPRESSION_ORDER.length - 1 }
}
