import type { AvatarAction, AvatarExpression } from './types'

/**
 * Nama klip yang dicari di GLB untuk tiap gerakan (tidak peka huruf besar/kecil).
 * Klip pertama yang cocok dipakai. Bila model asli memakai nama lain,
 * cukup tambah namanya di sini; kode lain tidak perlu diubah.
 */
export const ACTION_CLIP_PATTERNS: Record<AvatarAction, RegExp[]> = {
  idle: [/^idle$/i, /idle/i, /breath/i, /stand/i],
  greeting: [/greet/i, /wave/i, /hello/i, /salam/i, /sapa/i],
  listening: [/listen/i, /dengar/i, /nod/i, /angguk/i],
  thinking: [/think/i, /pikir/i, /ponder/i],
  explaining: [/explain/i, /jelas/i, /talk/i, /present/i, /gesture/i],
}

/**
 * Resep morph target untuk tiap ekspresi, memakai nama ARKit (52 blendshape)
 * yang umum dipakai generator dan alat rigging. Sebuah ekspresi dianggap didukung
 * hanya bila minimal satu morph target dari resepnya benar-benar ada di model.
 */
export const EXPRESSION_MORPH_RECIPES: Record<AvatarExpression, Record<string, number>> = {
  neutral: {},
  happy: {
    mouthSmileLeft: 0.7,
    mouthSmileRight: 0.7,
    mouthSmile_L: 0.7,
    mouthSmile_R: 0.7,
    mouthSmile: 0.7,
    cheekSquintLeft: 0.3,
    cheekSquintRight: 0.3,
    happy: 1,
    smile: 1,
  },
  concerned: {
    browInnerUp: 0.7,
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthFrown_L: 0.4,
    mouthFrown_R: 0.4,
    mouthFrown: 0.4,
    concerned: 1,
    sad: 0.6,
  },
  confident: {
    mouthSmileLeft: 0.3,
    mouthSmileRight: 0.3,
    mouthSmile_L: 0.3,
    mouthSmile_R: 0.3,
    mouthSmile: 0.3,
    browOuterUpLeft: 0.2,
    browOuterUpRight: 0.2,
    mouthPressLeft: 0.2,
    mouthPressRight: 0.2,
    confident: 1,
  },
  surprised: {
    jawOpen: 0.35,
    eyeWideLeft: 0.6,
    eyeWideRight: 0.6,
    browInnerUp: 0.5,
    browOuterUpLeft: 0.5,
    browOuterUpRight: 0.5,
    surprised: 1,
  },
  confused: {
    browDownLeft: 0.5,
    browOuterUpRight: 0.5,
    mouthLeft: 0.3,
    mouthPressLeft: 0.2,
    confused: 1,
  },
  celebrating: {
    mouthSmileLeft: 1,
    mouthSmileRight: 1,
    mouthSmile_L: 1,
    mouthSmile_R: 1,
    mouthSmile: 1,
    jawOpen: 0.25,
    cheekSquintLeft: 0.5,
    cheekSquintRight: 0.5,
    eyeSquintLeft: 0.4,
    eyeSquintRight: 0.4,
    celebrating: 1,
  },
}
