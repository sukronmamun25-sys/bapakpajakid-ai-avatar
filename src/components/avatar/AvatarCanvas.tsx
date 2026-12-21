import { Suspense, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor, useProgress } from '@react-three/drei'
import { AVATAR_MODEL_URL, CAMERA_POSITION, CAMERA_TARGET, CANVAS_DPR } from '../../config/avatar'
import { ErrorBoundary } from './ErrorBoundary'
import { GlbAvatar } from './GlbAvatar'
import { PlaceholderAvatar } from './PlaceholderAvatar'
import { StageLoading } from './StageLoading'
import { StudioLighting } from './StudioLighting'

export interface AvatarCanvasProps {
  /** 'model' mencoba memuat GLB; 'placeholder' memakai avatar bentuk dasar. */
  source: 'model' | 'placeholder'
  reducedMotion: boolean
  /** false saat area avatar tidak terlihat di layar: rendering berhenti. */
  active: boolean
  /** GLB ada tapi gagal dimuat (file rusak, format salah). */
  onModelError: (message: string) => void
  /** Konteks WebGL hilang (GPU sibuk/crash). */
  onContextLost: () => void
}

/** HP / layar sentuh: pakai pengaturan yang lebih ringan. */
const IS_LIGHT_DEVICE =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(max-width: 640px)').matches)

/**
 * Isi kanvas 3D. File ini dimuat terpisah (lazy) supaya Three.js
 * tidak memperlambat tampilan awal halaman di HP.
 */
export default function AvatarCanvas({
  source,
  reducedMotion,
  active,
  onModelError,
  onContextLost,
}: AvatarCanvasProps) {
  const [maxDpr, setMaxDpr] = useState(IS_LIGHT_DEVICE ? 1.5 : CANVAS_DPR[1])
  const frameloop = !active ? 'never' : reducedMotion ? 'demand' : 'always'

  return (
    <>
      <Canvas
        className="avatar-canvas"
        dpr={[CANVAS_DPR[0], maxDpr]}
        frameloop={frameloop}
        camera={{ position: CAMERA_POSITION, fov: 32, near: 0.1, far: 50 }}
        gl={{ antialias: !IS_LIGHT_DEVICE, alpha: true, powerPreference: 'low-power' }}
        fallback={<p className="stage-note">Browser ini tidak bisa menampilkan 3D.</p>}
        aria-label="Avatar 3D Bapak Pajak. Geser untuk memutar."
        role="img"
      >
        {/* Bila frame rate turun, resolusi diturunkan ke 1x. */}
        <PerformanceMonitor onDecline={() => setMaxDpr(1)} />
        <ContextLossWatcher onContextLost={onContextLost} />
        <StudioLighting resolution={IS_LIGHT_DEVICE ? 128 : 256} />

        {source === 'model' ? (
          <ErrorBoundary
            onError={(error) => onModelError(error.message)}
            fallback={<PlaceholderAvatar reducedMotion={reducedMotion} />}
          >
            <Suspense fallback={null}>
              <GlbAvatar url={AVATAR_MODEL_URL} reducedMotion={reducedMotion} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <PlaceholderAvatar reducedMotion={reducedMotion} />
        )}

        <OrbitControls
          target={CAMERA_TARGET}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.9}
          enableDamping={!reducedMotion}
        />
      </Canvas>
      {source === 'model' && <ModelProgress />}
    </>
  )
}

/** Persentase unduhan model GLB. Hanya muncul saat model sedang dimuat. */
function ModelProgress() {
  const { active, progress } = useProgress()
  if (!active) return null
  return <StageLoading label={`Memuat model 3D… ${Math.round(progress)}%`} overlay />
}

/** Memberi tahu komponen induk bila browser mencabut konteks WebGL. */
function ContextLossWatcher({ onContextLost }: { onContextLost: () => void }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    const element = gl.domElement
    const handle = (event: Event) => {
      event.preventDefault()
      onContextLost()
    }
    element.addEventListener('webglcontextlost', handle)
    return () => element.removeEventListener('webglcontextlost', handle)
  }, [gl, onContextLost])
  return null
}
