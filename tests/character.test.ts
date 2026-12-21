import { beforeEach, describe, expect, it } from 'vitest'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Mesh } from 'three'
// @ts-expect-error skrip JS tanpa tipe
import { buildTestGlb } from '../scripts/make-test-glb.mjs'
// @ts-expect-error skrip JS tanpa tipe
import { inspectGlb, readGlbJson } from '../scripts/inspect-glb.mjs'
import { AnimationController, CROSSFADE_SECONDS } from '../src/character/AnimationController'
import { ExpressionController } from '../src/character/ExpressionController'
import { detectCapabilities, placeholderCapabilities } from '../src/character/capabilities'
import { characterStore } from '../src/character/characterStore'

async function loadGlb(options?: Parameters<typeof buildTestGlb>[0]): Promise<GLTF> {
  const buf: Buffer = buildTestGlb(options)
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
  return new GLTFLoader().parseAsync(arrayBuffer, '')
}

function tick(controller: { update: (d: number) => void }, seconds: number, step = 1 / 60) {
  for (let t = 0; t < seconds; t += step) controller.update(step)
}

beforeEach(() => characterStore.reset())

describe('inspeksi GLB', () => {
  it('melaporkan skeleton, klip, morph, ukuran dan lisensi', () => {
    const buf: Buffer = buildTestGlb()
    const { json, binLength } = readGlbJson(buf)
    const report = inspectGlb(json, { fileSize: buf.length, binLength })
    expect(report.counts.skins).toBe(1)
    expect(report.counts.joints).toBe(2)
    expect(report.animations.map((a: { name: string }) => a.name)).toEqual(['Idle', 'Wave', 'Thinking'])
    expect(report.morphTargets[0].names).toContain('browInnerUp')
    expect(report.facialMorphLikely).toBe(true)
    expect(report.orientation).toMatch(/sumbu Y/)
    expect(report.license.copyright).toMatch(/uji/)
  })

  it('menolak file yang bukan GLB', () => {
    expect(() => readGlbJson(Buffer.from('bukan glb sama sekali, hanya teks'))).toThrow(/Bukan file GLB/)
  })
})

describe('deteksi kemampuan', () => {
  it('hanya mendukung yang ada di file', async () => {
    const gltf = await loadGlb()
    const caps = detectCapabilities(gltf.scene, gltf.animations)
    expect(caps.hasSkeleton).toBe(true)
    expect(caps.actions.idle.clipName).toBe('Idle')
    expect(caps.actions.greeting.clipName).toBe('Wave')
    expect(caps.actions.thinking.clipName).toBe('Thinking')
    expect(caps.actions.listening.source).toBe('none')
    expect(caps.actions.explaining.source).toBe('none')
    expect(caps.expressions.happy.source).toBe('morph')
    expect(caps.expressions.concerned.source).toBe('morph') // browInnerUp ada
    expect(caps.expressions.confident.source).toBe('morph') // mouthSmile ada
  })

  it('model tanpa morph dan tanpa klip: tidak ada ekspresi atau gerakan', async () => {
    const gltf = await loadGlb({ morphTargets: [], clips: [], skin: false })
    const caps = detectCapabilities(gltf.scene, gltf.animations)
    expect(caps.hasSkeleton).toBe(false)
    expect(caps.morphTargetNames).toEqual([])
    for (const e of ['happy', 'concerned', 'confident'] as const) expect(caps.expressions[e].source).toBe('none')
    for (const a of ['idle', 'greeting', 'listening', 'thinking', 'explaining'] as const)
      expect(caps.actions[a].source).toBe('none')
  })
})

describe('store karakter', () => {
  it('menolak permintaan yang tidak didukung dan jatuh ke netral', async () => {
    const gltf = await loadGlb({ morphTargets: [], clips: ['Idle'] })
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    expect(characterStore.setExpression('happy')).toBe(false)
    expect(characterStore.getState().expression).toBe('neutral')
    expect(characterStore.setAction('explaining')).toBe(false)
    expect(characterStore.getState().action).toBe('idle')
  })

  it('placeholder mendukung semuanya secara prosedural', () => {
    characterStore.setCapabilities(placeholderCapabilities())
    expect(characterStore.setAction('thinking')).toBe(true)
    expect(characterStore.setExpression('confident')).toBe(true)
  })
})

describe('pengendali animasi', () => {
  it('crossfade idle → berpikir, lalu menyapa sekali dan kembali ke idle', async () => {
    const gltf = await loadGlb()
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    const anim = new AnimationController(gltf.scene, gltf.animations)
    expect(anim.playingClip).toBe('Idle')

    characterStore.setAction('thinking')
    expect(anim.playingClip).toBe('Thinking')
    const idleAction = anim.mixer.existingAction(gltf.animations.find((c) => c.name === 'Idle')!)!
    tick(anim, CROSSFADE_SECONDS / 2)
    const midWeight = idleAction.getEffectiveWeight()
    expect(midWeight).toBeGreaterThan(0)
    expect(midWeight).toBeLessThan(1)
    tick(anim, CROSSFADE_SECONDS)
    expect(idleAction.getEffectiveWeight()).toBe(0)

    characterStore.setAction('greeting')
    expect(anim.playingClip).toBe('Wave')
    tick(anim, 1.2) // klip uji 1 detik
    expect(characterStore.getState().action).toBe('idle')
    expect(anim.playingClip).toBe('Idle')
    anim.dispose()
  })

  it('gerakan tanpa klip jatuh ke idle; tanpa klip sama sekali = pose bawaan', async () => {
    const gltf = await loadGlb()
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    const anim = new AnimationController(gltf.scene, gltf.animations)
    characterStore.setAction('listening') // tidak ada klipnya
    expect(anim.playingClip).toBe('Idle')
    anim.dispose()

    characterStore.reset()
    const bare = await loadGlb({ clips: [] })
    characterStore.setCapabilities(detectCapabilities(bare.scene, bare.animations))
    const anim2 = new AnimationController(bare.scene, bare.animations)
    characterStore.setAction('greeting')
    expect(anim2.playingClip).toBeNull()
    anim2.dispose()
  })

  it('perubahan ekspresi tidak mengulang klip yang sedang jalan', async () => {
    const gltf = await loadGlb()
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    const anim = new AnimationController(gltf.scene, gltf.animations)
    tick(anim, 0.4)
    const action = anim.mixer.existingAction(gltf.animations[0])!
    const before = action.time
    characterStore.setExpression('happy')
    expect(action.time).toBe(before)
    anim.dispose()
  })

  it('dispose melepas langganan dan cache mixer', async () => {
    const gltf = await loadGlb()
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    const anim = new AnimationController(gltf.scene, gltf.animations)
    anim.dispose()
    characterStore.setAction('thinking')
    expect(anim.playingClip).toBeNull()
    expect(anim.mixer.existingAction(gltf.animations[0])).toBeNull()
  })
})

describe('pengendali ekspresi', () => {
  it('menggerakkan morphTargetInfluences menuju resep', async () => {
    const gltf = await loadGlb()
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    const expr = new ExpressionController(gltf.scene, { reducedMotion: true })
    let mesh: Mesh | undefined
    gltf.scene.traverse((o) => {
      if ((o as Mesh).morphTargetDictionary) mesh = o as Mesh
    })
    const dict = mesh!.morphTargetDictionary!
    characterStore.setExpression('happy')
    expr.update(1 / 60)
    expect(mesh!.morphTargetInfluences![dict.mouthSmileLeft]).toBeCloseTo(0.7)
    characterStore.setExpression('concerned')
    expr.update(1 / 60)
    expect(mesh!.morphTargetInfluences![dict.mouthSmileLeft]).toBe(0)
    expect(mesh!.morphTargetInfluences![dict.browInnerUp]).toBeCloseTo(0.7)
    expr.dispose()
    expect(mesh!.morphTargetInfluences![dict.browInnerUp]).toBe(0)
  })

  it('model tanpa morph: tidak melakukan apa-apa', async () => {
    const gltf = await loadGlb({ morphTargets: [] })
    const expr = new ExpressionController(gltf.scene)
    expect(expr.supported).toBe(false)
    expect(() => expr.update(1 / 60)).not.toThrow()
  })
})

describe('memori', () => {
  it('membuat dan membuang pengendali 200x tidak menumpuk langganan', async () => {
    const gltf = await loadGlb()
    characterStore.setCapabilities(detectCapabilities(gltf.scene, gltf.animations))
    const heapBefore = process.memoryUsage().heapUsed
    for (let i = 0; i < 200; i++) {
      const anim = new AnimationController(gltf.scene, gltf.animations)
      const expr = new ExpressionController(gltf.scene)
      tick(anim, 0.1)
      expr.update(0.016)
      anim.dispose()
      expr.dispose()
    }
    // Setelah semua dibuang, perubahan state tidak boleh memicu pengendali lama.
    characterStore.setAction('thinking')
    globalThis.gc?.()
    const growthMB = (process.memoryUsage().heapUsed - heapBefore) / 1024 / 1024
    expect(growthMB).toBeLessThan(30)
  })
})

describe('gagal muat', () => {
  it('GLB rusak ditolak loader (ErrorBoundary lalu menampilkan placeholder)', async () => {
    const junk = new TextEncoder().encode('ini bukan model 3D').buffer
    await expect(new GLTFLoader().parseAsync(junk, '')).rejects.toBeTruthy()
  })

  it('GLB terpotong di tengah ditolak', async () => {
    const buf: Buffer = buildTestGlb()
    const cut = buf.subarray(0, Math.floor(buf.length / 2))
    const arrayBuffer = cut.buffer.slice(cut.byteOffset, cut.byteOffset + cut.byteLength)
    await expect(new GLTFLoader().parseAsync(arrayBuffer, '')).rejects.toBeTruthy()
  })
})
