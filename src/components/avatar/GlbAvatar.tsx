import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3, type Mesh } from 'three'
import { AnimationController } from '../../character/AnimationController'
import { ExpressionController } from '../../character/ExpressionController'
import { detectCapabilities } from '../../character/capabilities'
import { characterStore } from '../../character/characterStore'

interface Props {
  url: string
  reducedMotion: boolean
}

/** Tinggi karakter di dunia 3D, dalam meter. */
const TARGET_HEIGHT = 1.75

/**
 * Model GLB final Bapak Pajak.
 *
 * - useGLTF menyimpan hasil muat di cache, jadi file GLB hanya diunduh sekali
 *   walau komponen dipasang ulang.
 * - Scene dari cache dipakai langsung (tidak di-clone) karena hanya ada satu avatar.
 * - Gerakan dan ekspresi hanya yang benar-benar ada di file (lihat detectCapabilities).
 *
 * Draco dan Meshopt sengaja dimatikan: keduanya mengambil decoder dari internet.
 */
export function GlbAvatar({ url, reducedMotion }: Props) {
  const { scene, animations } = useGLTF(url, false, false)
  const invalidate = useThree((s) => s.invalidate)

  const capabilities = useMemo(() => detectCapabilities(scene, animations), [scene, animations])
  const animation = useRef<AnimationController | null>(null)
  const expression = useRef<ExpressionController | null>(null)

  useEffect(() => {
    characterStore.setCapabilities(capabilities)
  }, [capabilities])

  // Pengendali dibuat di effect (bukan saat render) supaya selalu dibersihkan,
  // termasuk saat React StrictMode memasang komponen dua kali.
  useEffect(() => {
    const anim = new AnimationController(scene, animations)
    const expr = new ExpressionController(scene)
    animation.current = anim
    expression.current = expr
    return () => {
      anim.dispose()
      expr.dispose()
      animation.current = null
      expression.current = null
    }
  }, [scene, animations])

  useEffect(() => {
    animation.current?.setReducedMotion(reducedMotion)
    expression.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion, scene, animations])

  // Mode hemat (reduced motion): gambar ulang hanya saat state berubah.
  useEffect(() => {
    if (!reducedMotion) return
    invalidate()
    return characterStore.subscribe(() => invalidate())
  }, [reducedMotion, invalidate])

  // Ukuran dan posisi: kaki di lantai, tinggi ±1,75 m, di tengah.
  useLayoutEffect(() => {
    scene.scale.setScalar(1)
    scene.position.set(0, 0, 0)
    scene.updateMatrixWorld(true)
    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    if (size.y <= 0) return
    scene.scale.setScalar(TARGET_HEIGHT / size.y)
    scene.updateMatrixWorld(true)
    const scaled = new Box3().setFromObject(scene)
    const center = scaled.getCenter(new Vector3())
    scene.position.set(-center.x, -scaled.min.y, -center.z)

    // Model karakter selalu terlihat; lewati frustum culling yang sering salah pada mesh ber-skin.
    scene.traverse((child) => {
      const mesh = child as Mesh
      if (mesh.isMesh) mesh.frustumCulled = false
    })
  }, [scene])

  useFrame((_, delta) => {
    // Batasi delta supaya tidak "melompat" setelah tab tidak aktif.
    const dt = Math.min(delta, 1 / 20)
    animation.current?.update(dt)
    expression.current?.update(dt)
  })

  return <primitive object={scene} />
}
