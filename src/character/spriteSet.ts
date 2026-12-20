import { ACTION_ORDER, EXPRESSION_ORDER } from './catalog'
import { emptyCapabilities } from './capabilities'
import type { AvatarAction, AvatarExpression, ModelCapabilities } from './types'

/**
 * Set gambar karakter untuk avatar versi gambar (2D).
 *
 * SEMENTARA: gambar di public/character/draft/ dipotong dari character sheet
 * (reference/character-sheet-2026-12-20.png), lebarnya hanya ±160 px.
 * Ganti dengan file resolusi tinggi (≥ 1024 px, latar polos/transparan)
 * dengan nama yang sama di public/character/, lalu ubah `draft` jadi false
 * dan `basePath` jadi '/character/'.
 */
export interface SpriteEntry {
  file: string
  /** Gerakan yang diwakili gambar ini (bila ada). */
  action?: AvatarAction
  /** Ekspresi yang diwakili gambar ini (bila ada). */
  expression?: AvatarExpression
}

export interface SpriteSet {
  draft: boolean
  basePath: string
  /** Gambar cadangan untuk keadaan netral. */
  neutralFile: string
  entries: SpriteEntry[]
}

export const SPRITE_SET: SpriteSet = {
  draft: true,
  basePath: '/character/draft/',
  // Sheet belum punya ekspresi netral; sementara pakai "Confident" (senyum tenang).
  neutralFile: 'bapak-pajak_confident.webp',
  entries: [
    { file: 'bapak-pajak_happy.webp', expression: 'happy' },
    { file: 'bapak-pajak_confident.webp', expression: 'confident' },
    { file: 'bapak-pajak_concerned.webp', expression: 'concerned' },
    { file: 'bapak-pajak_surprised.webp', expression: 'surprised' },
    { file: 'bapak-pajak_confused.webp', expression: 'confused' },
    { file: 'bapak-pajak_celebrating.webp', expression: 'celebrating' },
    { file: 'bapak-pajak_thinking.webp', action: 'thinking' },
    { file: 'bapak-pajak_explaining.webp', action: 'explaining' },
  ],
}

export function spriteUrl(set: SpriteSet, file: string): string {
  return `${set.basePath}${file}`
}

/** Semua URL gambar di set (untuk dimuat lebih dulu). */
export function allSpriteUrls(set: SpriteSet): string[] {
  return [...new Set([set.neutralFile, ...set.entries.map((e) => e.file)])].map((f) => spriteUrl(set, f))
}

/**
 * Pilih gambar untuk kombinasi gerakan + ekspresi.
 * Urutan: gambar gerakan (bila bukan idle) → gambar ekspresi → gambar netral.
 */
export function resolveSprite(set: SpriteSet, action: AvatarAction, expression: AvatarExpression): string {
  if (action !== 'idle') {
    const byAction = set.entries.find((e) => e.action === action)
    if (byAction) return spriteUrl(set, byAction.file)
  }
  const byExpression = set.entries.find((e) => e.expression === expression)
  return spriteUrl(set, byExpression?.file ?? set.neutralFile)
}

/** Kemampuan avatar versi gambar: hanya yang ada gambarnya. */
export function spriteCapabilities(set: SpriteSet): ModelCapabilities {
  const caps = emptyCapabilities()
  caps.kind = 'sprite'
  for (const action of ACTION_ORDER) {
    if (action === 'idle' || set.entries.some((e) => e.action === action)) {
      caps.actions[action] = { source: 'sprite', clipName: null }
    }
  }
  for (const expression of EXPRESSION_ORDER) {
    if (expression === 'neutral' || set.entries.some((e) => e.expression === expression)) {
      caps.expressions[expression] = { source: 'sprite', weights: {} }
    }
  }
  return caps
}
