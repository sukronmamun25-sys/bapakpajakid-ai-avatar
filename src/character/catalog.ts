import type { AvatarAction, AvatarExpression } from './types'

export const ACTION_ORDER: AvatarAction[] = ['idle', 'greeting', 'listening', 'thinking', 'explaining']
export const EXPRESSION_ORDER: AvatarExpression[] = [
  'neutral',
  'happy',
  'concerned',
  'confident',
  'surprised',
  'confused',
  'celebrating',
]

export const DEFAULT_ACTION: AvatarAction = 'idle'
export const DEFAULT_EXPRESSION: AvatarExpression = 'neutral'

/** Gerakan sekali jalan; setelah selesai kembali ke 'idle'. */
export const ONE_SHOT_ACTIONS: ReadonlySet<AvatarAction> = new Set<AvatarAction>(['greeting'])

export const ACTION_INFO: Record<AvatarAction, { label: string; description: string }> = {
  idle: { label: 'Diam', description: 'Berdiri santai, siap mendengarkan.' },
  greeting: { label: 'Menyapa', description: 'Melambaikan tangan menyambut.' },
  listening: { label: 'Mendengarkan', description: 'Memperhatikan pertanyaanmu.' },
  thinking: { label: 'Berpikir', description: 'Menimbang aturannya.' },
  explaining: { label: 'Menjelaskan', description: 'Menerangkan langkah demi langkah.' },
}

export const EXPRESSION_INFO: Record<AvatarExpression, { label: string; description: string; color: string }> = {
  neutral: { label: 'Netral', description: 'Wajah tenang.', color: '#0F9D6B' },
  happy: { label: 'Senang', description: 'Ikut senang, urusanmu beres.', color: '#E0A526' },
  concerned: { label: 'Prihatin', description: 'Mengerti ini bikin pusing.', color: '#B5523B' },
  confident: { label: 'Percaya diri', description: 'Yakin dengan jawabannya.', color: '#0A7A52' },
  surprised: { label: 'Kaget', description: 'Wah, ada yang perlu dicek.', color: '#D97A1E' },
  confused: { label: 'Bingung', description: 'Hmm, ini perlu diperjelas.', color: '#7A6BB5' },
  celebrating: { label: 'Merayakan', description: 'Berhasil, ayo rayakan!', color: '#C9A227' },
}
