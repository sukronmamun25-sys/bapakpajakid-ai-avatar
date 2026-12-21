import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { DoubleSide, MathUtils, type Group, type Mesh } from 'three'
import { characterStore } from '../../character/characterStore'
import { placeholderCapabilities } from '../../character/capabilities'
import { CHARACTER_COLORS as C } from '../../config/brand'
import { createBadgeTexture } from './badgeTexture'
import { PLACEHOLDER_FACES, PLACEHOLDER_POSES } from './placeholderPoses'

interface Props {
  reducedMotion: boolean
}

/** Lama gerakan menyapa placeholder sebelum kembali diam (detik). */
const GREETING_SECONDS = 2.2

/** Kecepatan transisi antar gerakan/ekspresi. Makin besar makin cepat. */
const DAMPING = 6

/**
 * Avatar sementara Bapak Pajak, disusun dari bentuk dasar Three.js.
 * Bukan model final. Proporsi dan warnanya mengikuti gambar rujukan:
 * kepala plontos, kacamata hitam, blazer hijau tua dengan badge,
 * dasi merah bergaris, celana krem, sepatu putih, pose A.
 */
export function PlaceholderAvatar({ reducedMotion }: Props) {
  const invalidate = useThree((state) => state.invalidate)
  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const browLeft = useRef<Mesh>(null)
  const browRight = useRef<Mesh>(null)
  const mouth = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const eyes = useRef<Group>(null)
  const greetingElapsed = useRef(0)

  const badge = useMemo(() => createBadgeTexture(), [])
  useEffect(() => () => badge?.dispose(), [badge])

  // Placeholder mengumumkan bahwa semua gerakan dan ekspresinya digerakkan kode.
  useEffect(() => {
    characterStore.setCapabilities(placeholderCapabilities())
  }, [])

  // Dengan animasi dikurangi, kanvas hanya menggambar saat state berubah.
  useEffect(() => {
    if (!reducedMotion) return
    invalidate()
    return characterStore.subscribe(() => invalidate())
  }, [reducedMotion, invalidate])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const { action, expression } = characterStore.getState()
    const face = PLACEHOLDER_FACES[expression]
    const pose = PLACEHOLDER_POSES[action]
    const step = (current: number, target: number) =>
      reducedMotion ? target : MathUtils.damp(current, target, DAMPING, delta)
    const motion = reducedMotion ? 0 : 1

    // Menyapa: sekali jalan, lalu kembali diam.
    if (action === 'greeting') {
      greetingElapsed.current += delta
      if (greetingElapsed.current > GREETING_SECONDS) {
        greetingElapsed.current = 0
        characterStore.setAction('idle')
      }
    } else {
      greetingElapsed.current = 0
    }

    if (head.current) {
      const nod = Math.sin(t * 2.2) * pose.nodAmp * motion
      head.current.rotation.z = step(head.current.rotation.z, pose.headTilt)
      head.current.rotation.x = step(head.current.rotation.x, pose.headNod + nod)
    }

    if (browLeft.current && browRight.current) {
      browLeft.current.rotation.z = step(browLeft.current.rotation.z, face.browTilt)
      browRight.current.rotation.z = step(browRight.current.rotation.z, -face.browTilt)
      const browY = 0.205 + face.browLift
      browLeft.current.position.y = step(browLeft.current.position.y, browY)
      browRight.current.position.y = step(browRight.current.position.y, browY)
    }

    // Mulut: skala Y negatif membalik senyum menjadi cemberut.
    if (mouth.current) {
      const curve = Math.abs(face.mouthCurve) < 0.15 ? 0.15 * Math.sign(face.mouthCurve || 1) : face.mouthCurve
      mouth.current.scale.y = step(mouth.current.scale.y, curve)
    }

    if (rightArm.current) {
      const wave = Math.sin(t * 9) * pose.waveAmp * motion
      const gesture = Math.sin(t * 3) * pose.gestureAmp * motion
      rightArm.current.rotation.x = step(rightArm.current.rotation.x, pose.rightArmX + gesture)
      rightArm.current.rotation.z = step(rightArm.current.rotation.z, pose.rightArmZ + wave)
    }
    if (leftArm.current) {
      leftArm.current.rotation.x = step(leftArm.current.rotation.x, pose.leftArmX)
      leftArm.current.rotation.z = step(leftArm.current.rotation.z, pose.leftArmZ)
    }

    if (reducedMotion) return

    // Gerak diam: napas pelan dan kedip mata.
    if (body.current) {
      body.current.position.y = Math.sin(t * 1.6) * 0.004
    }
    if (eyes.current) {
      eyes.current.scale.y = t % 4.2 < 0.12 ? 0.15 : 1
    }
  })

  return (
    <group ref={body} dispose={null}>
      {/* Bayangan lembut di lantai */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.42, 40]} />
        <meshBasicMaterial color="#15241B" transparent opacity={0.12} />
      </mesh>

      {/* Sepatu putih */}
      {[-0.1, 0.1].map((x) => (
        <RoundedBox key={`shoe-${x}`} args={[0.12, 0.08, 0.27]} radius={0.035} position={[x, 0.04, 0.04]}>
          <meshStandardMaterial color={C.shoes} roughness={0.6} />
        </RoundedBox>
      ))}

      {/* Celana krem */}
      {[-0.1, 0.1].map((x) => (
        <mesh key={`leg-${x}`} position={[x, 0.5, 0]}>
          <cylinderGeometry args={[0.072, 0.064, 0.84, 18]} />
          <meshStandardMaterial color={C.trousers} roughness={0.85} />
        </mesh>
      ))}

      {/* Ikat pinggang (terlihat di sela blazer) */}
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.175, 0.175, 0.035, 24]} />
        <meshStandardMaterial color={C.belt} roughness={0.5} />
      </mesh>

      {/* Blazer */}
      <RoundedBox args={[0.46, 0.66, 0.26]} radius={0.09} position={[0, 1.18, 0]}>
        <meshStandardMaterial color={C.blazer} roughness={0.8} />
      </RoundedBox>

      {/* Kemeja putih di bukaan blazer */}
      <mesh position={[0, 1.3, 0.128]}>
        <planeGeometry args={[0.13, 0.36]} />
        <meshStandardMaterial color={C.shirt} roughness={0.7} />
      </mesh>

      {/* Dasi merah bergaris + penjepit */}
      <mesh position={[0, 1.27, 0.133]}>
        <planeGeometry args={[0.055, 0.34]} />
        <meshStandardMaterial color={C.tie} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.36, 0.135]}>
        <planeGeometry args={[0.07, 0.008]} />
        <meshStandardMaterial color="#C9CCD1" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Badge "Bapak Pajak" di dada kiri karakter */}
      <mesh position={[0.135, 1.38, 0.132]}>
        <planeGeometry args={[0.075, 0.052]} />
        <meshStandardMaterial map={badge} color={C.badge} roughness={0.7} />
      </mesh>

      {/* Lengan kiri karakter (sisi kanan layar), pose A */}
      <group ref={leftArm} position={[0.25, 1.44, 0]} rotation={[0, 0, 0.32]}>
        <Arm />
      </group>

      {/* Lengan kanan karakter (sisi kiri layar), bisa terangkat */}
      <group ref={rightArm} position={[-0.25, 1.44, 0]} rotation={[0, 0, -0.32]}>
        <Arm />
      </group>

      {/* Leher + kerah */}
      <mesh position={[0, 1.54, 0]}>
        <cylinderGeometry args={[0.05, 0.055, 0.09, 16]} />
        <meshStandardMaterial color={C.skin} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.505, 0.02]}>
        <cylinderGeometry args={[0.075, 0.085, 0.04, 20, 1, true]} />
        <meshStandardMaterial color={C.shirt} roughness={0.7} side={DoubleSide} />
      </mesh>

      {/* Kepala */}
      <group ref={head} position={[0, 1.57, 0]}>
        <mesh position={[0, 0.14, 0]} scale={[1, 1.08, 1]}>
          <sphereGeometry args={[0.14, 36, 28]} />
          <meshStandardMaterial color={C.skin} roughness={0.55} />
        </mesh>

        {/* Telinga */}
        {[-0.138, 0.138].map((x) => (
          <mesh key={`ear-${x}`} position={[x, 0.135, -0.005]} scale={[0.5, 1, 0.8]}>
            <sphereGeometry args={[0.032, 14, 12]} />
            <meshStandardMaterial color={C.skin} roughness={0.6} />
          </mesh>
        ))}

        {/* Mata */}
        <group ref={eyes} position={[0, 0.16, 0]}>
          {[-0.047, 0.047].map((x) => (
            <mesh key={`eye-${x}`} position={[x, 0, 0.125]}>
              <sphereGeometry args={[0.013, 12, 10]} />
              <meshStandardMaterial color="#20160F" roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* Kacamata hitam berbingkai kotak membulat */}
        <group position={[0, 0.16, 0.14]}>
          {[-0.048, 0.048].map((x) => (
            <mesh key={`lens-${x}`} position={[x, 0, 0]}>
              <torusGeometry args={[0.033, 0.0055, 8, 4]} />
              <meshStandardMaterial color={C.glasses} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0.004, 0]}>
            <boxGeometry args={[0.03, 0.006, 0.006]} />
            <meshStandardMaterial color={C.glasses} />
          </mesh>
        </group>

        {/* Alis */}
        <mesh ref={browLeft} position={[-0.047, 0.205, 0.13]}>
          <boxGeometry args={[0.046, 0.009, 0.008]} />
          <meshStandardMaterial color="#2B211A" />
        </mesh>
        <mesh ref={browRight} position={[0.047, 0.205, 0.13]}>
          <boxGeometry args={[0.046, 0.009, 0.008]} />
          <meshStandardMaterial color="#2B211A" />
        </mesh>

        {/* Mulut: busur yang bisa dibalik */}
        <group ref={mouth} position={[0, 0.085, 0.128]} scale={[1, 0.25, 1]}>
          <mesh rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.032, 0.005, 6, 20, Math.PI]} />
            <meshStandardMaterial color="#7A2E2A" />
          </mesh>
        </group>

        {/* Janggut tipis di dagu */}
        <mesh position={[0, 0.038, 0.1]} scale={[1, 0.6, 0.6]}>
          <sphereGeometry args={[0.03, 12, 10]} />
          <meshStandardMaterial color="#3A2A20" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/** Satu lengan: lengan blazer, manset kemeja, tangan. Pivot di bahu. */
function Arm() {
  return (
    <group>
      <mesh position={[0, -0.27, 0]}>
        <capsuleGeometry args={[0.058, 0.44, 6, 14]} />
        <meshStandardMaterial color={C.blazer} roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.53, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.03, 14]} />
        <meshStandardMaterial color={C.shirt} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.6, 0]} scale={[0.8, 1.2, 0.6]}>
        <sphereGeometry args={[0.05, 14, 12]} />
        <meshStandardMaterial color={C.skin} roughness={0.6} />
      </mesh>
    </group>
  )
}
