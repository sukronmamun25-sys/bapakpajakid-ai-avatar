import { useLayoutEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'

interface Props {
  url: string
}

/** Tinggi karakter di dunia 3D, dalam meter. */
const TARGET_HEIGHT = 1.75

/**
 * Memuat model GLB final, lalu menyesuaikan ukurannya supaya
 * kakinya menapak di lantai dan tingginya kira-kira 1,75 m.
 *
 * Draco dan Meshopt sengaja dimatikan: keduanya mengambil decoder
 * dari internet. Bila model nanti dikompres Draco, simpan decoder-nya
 * di public/ dan aktifkan di sini (lihat docs/technical-architecture.md).
 */
export function GlbAvatar({ url }: Props) {
  const { scene } = useGLTF(url, false, false)
  const model = useMemo(() => scene.clone(true), [scene])

  useLayoutEffect(() => {
    const box = new Box3().setFromObject(model)
    const size = box.getSize(new Vector3())
    if (size.y <= 0) return
    const scale = TARGET_HEIGHT / size.y
    model.scale.setScalar(scale)
    const scaled = new Box3().setFromObject(model)
    const center = scaled.getCenter(new Vector3())
    model.position.set(-center.x, -scaled.min.y, -center.z)
  }, [model])

  return <primitive object={model} />
}
