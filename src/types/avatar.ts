/** Lima emosi dasar Bapak Pajak. Detail perilaku ada di docs/emotion-specification.md. */
export type EmotionId = 'netral' | 'senang' | 'berpikir' | 'menjelaskan' | 'prihatin'

/** Parameter wajah yang dipakai avatar placeholder untuk menampilkan emosi. */
export interface FaceParams {
  /** Lengkung mulut: positif = senyum, negatif = cemberut. Rentang -1..1. */
  mouthCurve: number
  /** Kemiringan alis dalam radian. Positif = ujung dalam naik (prihatin). */
  browTilt: number
  /** Tinggi alis relatif terhadap posisi normal. */
  browLift: number
  /** Kemiringan kepala ke samping, dalam radian. */
  headTilt: number
  /** Anggukan kepala ke depan/belakang, dalam radian. */
  headNod: number
  /** Seberapa jauh lengan kanan terangkat (0 = diam, 1 = menunjuk). */
  armRaise: number
}

export interface Emotion {
  id: EmotionId
  label: string
  /** Kalimat singkat yang tampil di indikator. */
  description: string
  /** Warna titik indikator (token brand). */
  color: string
  face: FaceParams
}

/** Sumber avatar yang sedang tampil di layar. */
export type AvatarSource = 'checking' | 'placeholder' | 'model'

/** Status area avatar, dipakai untuk loading dan error state. */
export type StageStatus =
  | { kind: 'checking' }
  | { kind: 'loading'; progress: number }
  | { kind: 'ready'; source: Exclude<AvatarSource, 'checking'> }
  | { kind: 'model-failed'; message: string }
  | { kind: 'no-webgl' }
  | { kind: 'crashed'; message: string }
