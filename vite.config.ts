import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Bagian 3D (Three.js + React Three Fiber + Drei) memang besar, sekitar 1 MB
    // (±270 kB setelah gzip). Bagian ini dimuat terpisah setelah halaman tampil,
    // jadi batas peringatan dinaikkan supaya build tidak terlihat bermasalah.
    chunkSizeWarningLimit: 1100,
  },
})
