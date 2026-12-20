import type { AvatarAction, AvatarExpression } from '../../character/types'

/** Parameter wajah avatar placeholder (lihat docs/emotion-specification.md). */
export interface PlaceholderFace {
  /** Lengkung mulut -1..1: positif senyum, negatif cemberut. */
  mouthCurve: number
  /** Kemiringan alis (radian). Positif = ujung dalam naik. */
  browTilt: number
  /** Alis naik (meter). */
  browLift: number
}

/** Parameter tubuh avatar placeholder untuk tiap gerakan. */
export interface PlaceholderPose {
  headTilt: number
  headNod: number
  /** Lengan kanan karakter: rotasi X (ke depan) dan Z (ke samping). */
  rightArmX: number
  rightArmZ: number
  /** Lengan kiri karakter. */
  leftArmX: number
  leftArmZ: number
  /** Amplitudo gerak berulang (melambai, mengangguk, gestur). 0 = tidak ada. */
  waveAmp: number
  nodAmp: number
  gestureAmp: number
}

export const PLACEHOLDER_FACES: Record<AvatarExpression, PlaceholderFace> = {
  neutral: { mouthCurve: 0.25, browTilt: 0, browLift: 0 },
  happy: { mouthCurve: 1, browTilt: 0, browLift: 0.012 },
  concerned: { mouthCurve: -0.6, browTilt: 0.22, browLift: 0.004 },
  confident: { mouthCurve: 0.5, browTilt: -0.08, browLift: 0.006 },
  surprised: { mouthCurve: -0.3, browTilt: 0.05, browLift: 0.02 },
  confused: { mouthCurve: -0.2, browTilt: -0.2, browLift: 0.01 },
  celebrating: { mouthCurve: 1, browTilt: 0, browLift: 0.018 },
}

const REST = { rightArmX: 0, rightArmZ: -0.32, leftArmX: 0, leftArmZ: 0.32 }

export const PLACEHOLDER_POSES: Record<AvatarAction, PlaceholderPose> = {
  idle: { headTilt: 0, headNod: 0, ...REST, waveAmp: 0, nodAmp: 0, gestureAmp: 0 },
  greeting: {
    headTilt: 0.08,
    headNod: -0.04,
    ...REST,
    rightArmX: -0.2,
    rightArmZ: -2.5,
    waveAmp: 0.35,
    nodAmp: 0,
    gestureAmp: 0,
  },
  listening: { headTilt: 0.14, headNod: 0.06, ...REST, waveAmp: 0, nodAmp: 0.05, gestureAmp: 0 },
  thinking: {
    headTilt: -0.12,
    headNod: 0.05,
    ...REST,
    leftArmX: -1.9,
    leftArmZ: -0.35,
    waveAmp: 0,
    nodAmp: 0,
    gestureAmp: 0,
  },
  explaining: {
    headTilt: 0,
    headNod: -0.03,
    ...REST,
    rightArmX: -1.15,
    rightArmZ: -0.5,
    waveAmp: 0,
    nodAmp: 0,
    gestureAmp: 0.12,
  },
}
