/**
 * Identitas brand BapakPajakID untuk proyek avatar.
 * Warna sama dengan token CSS di src/styles/tokens.css. Ubah keduanya bersamaan.
 */
export const BRAND = {
  name: 'BapakPajakID',
  character: 'Bapak Pajak',
  positioning: 'Your Friendly Tax Companion',
  personality: 'Friendly Expert',
  visualIdentity: 'Hybrid Professional',
  tagline: 'Teman Belajar, Partner Payroll & Pajak.',
  signature: 'Paham Aturannya, Tepat Praktiknya.',
  siteUrl: 'https://bapakpajak.id',
  siteLabel: 'bapakpajak.id',
} as const

export const COLORS = {
  jade: '#0F9D6B',
  darkJade: '#0A7A52',
  softGreen: '#F1F4ED',
  warmCream: '#FDF6EC',
  ink: '#15241B',
} as const

/**
 * Warna pakaian karakter, diambil dari gambar rujukan (bukan warna UI).
 * Blazer di gambar lebih gelap dari Dark Jade, jadi disimpan terpisah.
 */
export const CHARACTER_COLORS = {
  blazer: '#1E4A36',
  shirt: '#F7F7F2',
  tie: '#9E1B2E',
  tieStripe: '#D9A3AC',
  trousers: '#D8C6A3',
  belt: '#5A3A24',
  shoes: '#F4F2EE',
  skin: '#E6B48F',
  glasses: '#1B1B1B',
  badge: '#FFFFFF',
} as const
