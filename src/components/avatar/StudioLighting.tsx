import { Environment, Lightformer } from '@react-three/drei'

interface Props {
  /** Resolusi peta pantulan. Lebih kecil = lebih ringan di HP. */
  resolution: number
}

/**
 * Cahaya studio. Environment dibuat dari Lightformer di dalam aplikasi,
 * jadi tidak mengunduh file HDR dari internet. Hanya dirender sekali (frames=1).
 */
export function StudioLighting({ resolution }: Props) {
  return (
    <>
      <hemisphereLight args={['#FDF6EC', '#C7D3C2', 0.7]} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.3} />
      <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#DDEEE5" />
      <Environment resolution={resolution} frames={1}>
        {/* Softbox utama dari depan-atas */}
        <Lightformer form="rect" intensity={2} position={[0, 3, 4]} scale={[6, 3, 1]} />
        {/* Cahaya isi samping, sedikit hijau mengikuti brand */}
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#DDF3E8"
          position={[-4, 1.5, 1]}
          rotation-y={Math.PI / 2}
          scale={[4, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#FDF6EC"
          position={[4, 1.5, 1]}
          rotation-y={-Math.PI / 2}
          scale={[4, 3, 1]}
        />
        {/* Rim light dari belakang */}
        <Lightformer form="ring" intensity={1.2} position={[0, 2.5, -4]} scale={2} />
      </Environment>
    </>
  )
}
