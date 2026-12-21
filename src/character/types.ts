/**
 * Tipe mesin karakter. Sengaja tidak bergantung pada AI, suara, atau React:
 * modul lain (nanti chat AI) cukup memanggil setAction / setExpression.
 */

/** Gerakan tubuh. 'idle' adalah keadaan netral cadangan. */
export type AvatarAction = 'idle' | 'greeting' | 'listening' | 'thinking' | 'explaining'

/** Ekspresi wajah. 'neutral' adalah keadaan netral cadangan. */
export type AvatarExpression =
  | 'neutral'
  | 'happy'
  | 'concerned'
  | 'confident'
  | 'surprised'
  | 'confused'
  | 'celebrating'

export interface CharacterState {
  action: AvatarAction
  expression: AvatarExpression
}

/** Dari mana kemampuan sebuah gerakan/ekspresi berasal. */
export type CapabilitySource =
  | 'clip' // klip animasi di dalam GLB
  | 'morph' // morph target wajah di dalam GLB
  | 'procedural' // digerakkan kode (hanya avatar placeholder)
  | 'sprite' // gambar 2D dari set karakter
  | 'none' // tidak didukung

export interface ActionCapability {
  source: CapabilitySource
  /** Nama klip di GLB bila source = 'clip'. */
  clipName: string | null
}

export interface ExpressionCapability {
  source: CapabilitySource
  /** Morph target yang dipakai, dengan bobotnya (0..1). */
  weights: Record<string, number>
}

/** Ringkasan kemampuan model yang sedang tampil. */
export interface ModelCapabilities {
  kind: 'placeholder' | 'model' | 'sprite' | 'unknown'
  actions: Record<AvatarAction, ActionCapability>
  expressions: Record<AvatarExpression, ExpressionCapability>
  /** Semua nama klip yang ada di GLB. */
  clipNames: string[]
  /** Semua nama morph target yang ada di GLB. */
  morphTargetNames: string[]
  hasSkeleton: boolean
}
