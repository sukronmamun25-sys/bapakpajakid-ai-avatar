/**
 * Lokasi model 3D final. File ini BELUM ada di Sprint 1.
 * Selama file tidak ditemukan, halaman memakai avatar placeholder.
 * Lihat public/models/README.md.
 */
export const AVATAR_MODEL_URL = `${import.meta.env.BASE_URL}models/bapak-pajak.glb`

/**
 * Cara avatar ditampilkan.
 * - 'sprite': gambar 2D dari set karakter (keputusan Sukron 20 Des 2026: versi gambar dulu).
 * - '3d': model GLB bila ada, selain itu placeholder 3D.
 */
export const AVATAR_RENDERER: 'sprite' | '3d' = 'sprite'

/** Batas pixel ratio supaya ringan di HP. */
export const CANVAS_DPR: [number, number] = [1, 1.75]

/** Posisi kamera awal (meter). Karakter setinggi kira-kira 1,75 m. */
export const CAMERA_POSITION: [number, number, number] = [0, 1.15, 3.6]
export const CAMERA_TARGET: [number, number, number] = [0, 0.95, 0]
