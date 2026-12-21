#!/usr/bin/env node
/**
 * Inspeksi file GLB sebelum dipasang.
 *
 *   npm run inspect:glb -- public/models/bapak-pajak.glb
 *   npm run inspect:glb -- path/ke/model.glb --json
 *
 * Membaca bagian JSON dari GLB (tanpa browser) dan melaporkan:
 * hierarki mesh, material & tekstur, skeleton, klip animasi, morph target wajah,
 * ukuran file, arah dan tinggi model, ekstensi kompresi, serta info lisensi
 * yang tertanam (asset.copyright / extras). Tidak mengubah file.
 */
import { readFileSync, statSync } from 'node:fs'
import { basename } from 'node:path'

const ARKIT_EXPRESSION_HINTS = [
  'mouthSmile',
  'mouthFrown',
  'browInnerUp',
  'browDown',
  'cheekSquint',
  'eyeBlink',
  'jawOpen',
]

export function readGlbJson(buffer) {
  if (buffer.length < 20) throw new Error('File terlalu kecil untuk GLB.')
  const magic = buffer.readUInt32LE(0)
  if (magic !== 0x46546c67) throw new Error('Bukan file GLB (magic "glTF" tidak ditemukan).')
  const version = buffer.readUInt32LE(4)
  if (version !== 2) throw new Error(`Versi glTF ${version} tidak didukung (butuh 2).`)
  const chunkLength = buffer.readUInt32LE(12)
  const chunkType = buffer.readUInt32LE(16)
  if (chunkType !== 0x4e4f534a) throw new Error('Chunk pertama bukan JSON.')
  const json = JSON.parse(buffer.subarray(20, 20 + chunkLength).toString('utf8'))
  let binLength = 0
  const binStart = 20 + chunkLength
  if (buffer.length >= binStart + 8 && buffer.readUInt32LE(binStart + 4) === 0x004e4942) {
    binLength = buffer.readUInt32LE(binStart)
  }
  return { json, version, binLength }
}

/** Gabungkan min/max POSITION semua mesh yang dipakai node (perkiraan kasar, tanpa transform node). */
function estimateBounds(json) {
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      const acc = json.accessors?.[prim.attributes?.POSITION]
      if (!acc?.min || !acc?.max) continue
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], acc.min[i])
        max[i] = Math.max(max[i], acc.max[i])
      }
    }
  }
  if (!Number.isFinite(min[0])) return null
  return { min, max, size: max.map((v, i) => v - min[i]) }
}

function animationDuration(json, anim) {
  let duration = 0
  for (const sampler of anim.samplers ?? []) {
    const acc = json.accessors?.[sampler.input]
    if (acc?.max?.[0] !== undefined) duration = Math.max(duration, acc.max[0])
  }
  return duration
}

export function inspectGlb(json, { fileSize = 0, binLength = 0 } = {}) {
  const nodes = json.nodes ?? []
  const meshes = json.meshes ?? []
  const skins = json.skins ?? []
  const animations = json.animations ?? []

  const morphTargets = []
  for (const mesh of meshes) {
    const names = mesh.extras?.targetNames ?? []
    const count = mesh.primitives?.[0]?.targets?.length ?? 0
    if (count > 0) morphTargets.push({ mesh: mesh.name ?? '(tanpa nama)', count, names })
  }
  const allMorphNames = [...new Set(morphTargets.flatMap((m) => m.names))]

  const hierarchy = []
  const visit = (index, depth) => {
    const node = nodes[index]
    if (!node || depth > 12) return
    const tags = []
    if (node.mesh !== undefined) tags.push(`mesh:${meshes[node.mesh]?.name ?? node.mesh}`)
    if (node.skin !== undefined) tags.push('skin')
    if (skins.some((s) => s.joints?.includes(index))) tags.push('tulang')
    hierarchy.push(`${'  '.repeat(depth)}${node.name ?? `node${index}`}${tags.length ? ` [${tags.join(', ')}]` : ''}`)
    for (const child of node.children ?? []) visit(child, depth + 1)
  }
  const scene = json.scenes?.[json.scene ?? 0]
  for (const root of scene?.nodes ?? []) visit(root, 0)

  const bounds = estimateBounds(json)
  let orientation = 'tidak diketahui'
  if (bounds) {
    const [x, y, z] = bounds.size
    orientation =
      y >= x && y >= z
        ? 'tegak di sumbu Y (sesuai standar glTF)'
        : z >= y
          ? 'tampak berbaring: sumbu terpanjang Z'
          : 'sumbu terpanjang X'
  }

  const extensions = json.extensionsUsed ?? []
  return {
    fileSizeMB: +(fileSize / 1024 / 1024).toFixed(2),
    binarySizeMB: +(binLength / 1024 / 1024).toFixed(2),
    generator: json.asset?.generator ?? null,
    license: {
      copyright: json.asset?.copyright ?? null,
      extras: json.asset?.extras ?? null,
    },
    counts: {
      nodes: nodes.length,
      meshes: meshes.length,
      materials: json.materials?.length ?? 0,
      textures: json.textures?.length ?? 0,
      images: json.images?.length ?? 0,
      skins: skins.length,
      joints: skins.reduce((n, s) => n + (s.joints?.length ?? 0), 0),
      animations: animations.length,
    },
    materials: (json.materials ?? []).map((m) => ({
      name: m.name ?? '(tanpa nama)',
      baseColorTexture: m.pbrMetallicRoughness?.baseColorTexture !== undefined,
      normalTexture: m.normalTexture !== undefined,
      metallicRoughnessTexture: m.pbrMetallicRoughness?.metallicRoughnessTexture !== undefined,
    })),
    images: (json.images ?? []).map((img) => ({ name: img.name ?? null, mimeType: img.mimeType ?? null })),
    animations: animations.map((a) => ({
      name: a.name ?? '(tanpa nama)',
      durationSeconds: +animationDuration(json, a).toFixed(2),
    })),
    morphTargets,
    facialMorphLikely: allMorphNames.some((n) => ARKIT_EXPRESSION_HINTS.some((h) => n.startsWith(h))),
    bounds,
    orientation,
    extensions,
    needsDecoder: extensions.filter((e) => e === 'KHR_draco_mesh_compression' || e === 'EXT_meshopt_compression'),
    hierarchy,
  }
}

function printReport(file, r) {
  const yes = (v) => (v ? 'ya' : 'tidak')
  const lines = []
  lines.push(`Inspeksi GLB: ${basename(file)}`)
  lines.push(`Ukuran file: ${r.fileSizeMB} MB${r.fileSizeMB > 5 ? '  ⚠ di atas target 5 MB untuk HP' : ''}`)
  lines.push(`Generator: ${r.generator ?? '-'}`)
  lines.push(
    `Lisensi di file: ${r.license.copyright ?? 'tidak ada'}${r.license.extras ? ` · extras: ${JSON.stringify(r.license.extras)}` : ''}`,
  )
  lines.push(
    `Node ${r.counts.nodes} · mesh ${r.counts.meshes} · material ${r.counts.materials} · tekstur ${r.counts.textures} · gambar ${r.counts.images}`,
  )
  lines.push(
    `Skeleton: ${yes(r.counts.skins > 0)}${r.counts.skins ? ` (${r.counts.skins} skin, ${r.counts.joints} tulang)` : ''}`,
  )
  lines.push(
    `Klip animasi: ${r.animations.length ? r.animations.map((a) => `${a.name} (${a.durationSeconds}s)`).join(', ') : 'tidak ada'}`,
  )
  lines.push(
    `Morph target: ${r.morphTargets.length ? r.morphTargets.map((m) => `${m.mesh}: ${m.count} [${m.names.join(', ') || 'tanpa nama'}]`).join('; ') : 'tidak ada'}`,
  )
  lines.push(`Morph wajah gaya ARKit: ${yes(r.facialMorphLikely)}`)
  if (r.bounds)
    lines.push(`Ukuran mentah (x, y, z): ${r.bounds.size.map((v) => v.toFixed(3)).join(' × ')} · ${r.orientation}`)
  lines.push(
    `Ekstensi: ${r.extensions.join(', ') || '-'}${r.needsDecoder.length ? '  ⚠ butuh decoder: ' + r.needsDecoder.join(', ') : ''}`,
  )
  lines.push('Material:')
  for (const m of r.materials)
    lines.push(`  - ${m.name}${m.baseColorTexture ? ' (tekstur warna)' : ''}${m.normalTexture ? ' (normal map)' : ''}`)
  lines.push('Hierarki:')
  for (const h of r.hierarchy.slice(0, 60)) lines.push(`  ${h}`)
  if (r.hierarchy.length > 60) lines.push(`  … ${r.hierarchy.length - 60} node lagi`)
  console.log(lines.join('\n'))
}

const isMain = process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))
if (isMain) {
  const file = process.argv[2]
  if (!file) {
    console.error('Pakai: npm run inspect:glb -- path/ke/model.glb [--json]')
    process.exit(1)
  }
  try {
    const buffer = readFileSync(file)
    const { json, binLength } = readGlbJson(buffer)
    const report = inspectGlb(json, { fileSize: statSync(file).size, binLength })
    if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2))
    else printReport(file, report)
  } catch (error) {
    console.error(`Gagal membaca ${file}: ${error.message}`)
    process.exit(2)
  }
}
