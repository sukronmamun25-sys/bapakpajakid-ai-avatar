import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { characterStore } from '../src/character/characterStore'
import { allSpriteUrls, resolveSprite, spriteCapabilities, SPRITE_SET } from '../src/character/spriteSet'

beforeEach(() => characterStore.reset())

describe('avatar versi gambar', () => {
  it('semua file gambar di set benar-benar ada di public/', () => {
    for (const url of allSpriteUrls(SPRITE_SET)) {
      expect(existsSync(join(__dirname, '..', 'public', url)), url).toBe(true)
    }
  })

  it('gerakan menang atas ekspresi, ekspresi menang atas netral', () => {
    expect(resolveSprite(SPRITE_SET, 'explaining', 'concerned')).toMatch(/explaining/)
    expect(resolveSprite(SPRITE_SET, 'idle', 'concerned')).toMatch(/concerned/)
    expect(resolveSprite(SPRITE_SET, 'idle', 'neutral')).toMatch(/neutral/)
    expect(resolveSprite(SPRITE_SET, 'greeting', 'happy')).toMatch(/greeting/)
    expect(resolveSprite(SPRITE_SET, 'listening', 'happy')).toMatch(/happy/) // belum ada gambar mendengarkan
  })

  it('memakai gambar final, bukan draf', () => {
    expect(SPRITE_SET.draft).toBe(false)
    expect(allSpriteUrls(SPRITE_SET).every((u) => u.startsWith('/character/bapak-pajak_'))).toBe(true)
  })

  it('kemampuan hanya yang ada gambarnya', () => {
    const caps = spriteCapabilities(SPRITE_SET)
    expect(caps.kind).toBe('sprite')
    expect(caps.actions.thinking.source).toBe('sprite')
    expect(caps.actions.explaining.source).toBe('sprite')
    expect(caps.actions.greeting.source).toBe('sprite')
    expect(caps.actions.listening.source).toBe('none')
    for (const e of ['happy', 'concerned', 'confident', 'surprised', 'confused', 'celebrating'] as const) {
      expect(caps.expressions[e].source).toBe('sprite')
    }
  })

  it('store menolak mendengarkan di versi gambar dan tetap idle', () => {
    characterStore.setCapabilities(spriteCapabilities(SPRITE_SET))
    expect(characterStore.setAction('greeting')).toBe(true)
    characterStore.setAction('idle')
    expect(characterStore.setAction('listening')).toBe(false)
    expect(characterStore.getState().action).toBe('idle')
    expect(characterStore.setExpression('celebrating')).toBe(true)
  })
})
