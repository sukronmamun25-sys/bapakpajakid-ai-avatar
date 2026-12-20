import type { Emotion, EmotionId } from '../types/avatar'

export const EMOTIONS: Record<EmotionId, Emotion> = {
  netral: {
    id: 'netral',
    label: 'Netral',
    description: 'Siap mendengarkan.',
    color: '#0F9D6B',
    face: { mouthCurve: 0.25, browTilt: 0, browLift: 0, headTilt: 0, headNod: 0, armRaise: 0 },
  },
  senang: {
    id: 'senang',
    label: 'Senang',
    description: 'Ikut senang, urusanmu beres.',
    color: '#E0A526',
    face: { mouthCurve: 1, browTilt: 0, browLift: 0.012, headTilt: 0.06, headNod: -0.04, armRaise: 0 },
  },
  berpikir: {
    id: 'berpikir',
    label: 'Berpikir',
    description: 'Sedang menimbang aturannya.',
    color: '#4A7FB5',
    face: { mouthCurve: -0.1, browTilt: -0.18, browLift: 0.008, headTilt: -0.12, headNod: 0.05, armRaise: 0 },
  },
  menjelaskan: {
    id: 'menjelaskan',
    label: 'Menjelaskan',
    description: 'Menerangkan langkah demi langkah.',
    color: '#0A7A52',
    face: { mouthCurve: 0.45, browTilt: 0, browLift: 0.016, headTilt: 0, headNod: -0.03, armRaise: 1 },
  },
  prihatin: {
    id: 'prihatin',
    label: 'Prihatin',
    description: 'Mengerti ini bikin pusing.',
    color: '#B5523B',
    face: { mouthCurve: -0.6, browTilt: 0.22, browLift: 0.004, headTilt: 0.1, headNod: 0.08, armRaise: 0 },
  },
}

export const EMOTION_ORDER: EmotionId[] = ['netral', 'senang', 'berpikir', 'menjelaskan', 'prihatin']

export const DEFAULT_EMOTION: EmotionId = 'netral'
