import { CanvasTexture, SRGBColorSpace } from 'three'
import { COLORS } from '../../config/brand'

/**
 * Tekstur badge "Bapak Pajak" di dada kiri blazer.
 * Digambar dengan canvas, jadi tidak perlu font atau gambar dari luar.
 * Mengembalikan null bila canvas 2D tidak tersedia (mis. diblokir browser);
 * badge lalu tampil sebagai kotak putih polos.
 */
export function createBadgeTexture(): CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 176
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, 256, 176)
  ctx.strokeStyle = COLORS.darkJade
  ctx.lineWidth = 14
  ctx.strokeRect(10, 10, 236, 156)
  ctx.fillStyle = COLORS.darkJade
  ctx.font = 'bold 50px "Bricolage Grotesque", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('Bapak', 128, 66)
  ctx.fillText('Pajak', 128, 116)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
