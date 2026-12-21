#!/usr/bin/env node
/**
 * Membuat GLB uji kecil (BUKAN model Bapak Pajak) untuk menguji mesin karakter
 * tanpa model asli: satu mesh segitiga, opsional skeleton 2 tulang,
 * opsional morph target wajah, opsional klip animasi.
 *
 *   node scripts/make-test-glb.mjs out.glb
 */
import { writeFileSync } from 'node:fs'

function pad4(buf, fill = 0) {
  const rem = buf.length % 4
  return rem ? Buffer.concat([buf, Buffer.alloc(4 - rem, fill)]) : buf
}

export function buildTestGlb({
  morphTargets = ['mouthSmileLeft', 'mouthSmileRight', 'browInnerUp', 'eyeBlinkLeft', 'eyeBlinkRight'],
  skin = true,
  clips = ['Idle', 'Wave', 'Thinking'],
  copyright = 'Model uji internal, bukan aset produksi',
} = {}) {
  const chunks = []
  let offset = 0
  const bufferViews = []
  const accessors = []
  const add = (typedArray, accessor) => {
    const buf = pad4(Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength))
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: typedArray.byteLength })
    chunks.push(buf)
    offset += buf.length
    accessors.push({ bufferView: bufferViews.length - 1, ...accessor })
    return accessors.length - 1
  }

  // Segitiga setinggi 1,8 m, tegak di sumbu Y.
  const positions = new Float32Array([-0.3, 0, 0, 0.3, 0, 0, 0, 1.8, 0])
  const posAcc = add(positions, { componentType: 5126, count: 3, type: 'VEC3', min: [-0.3, 0, 0], max: [0.3, 1.8, 0] })
  const attributes = { POSITION: posAcc }

  const nodes = [{ name: 'Body', mesh: 0 }]
  const skins = []
  if (skin) {
    attributes.JOINTS_0 = add(new Uint16Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]), {
      componentType: 5123,
      count: 3,
      type: 'VEC4',
    })
    attributes.WEIGHTS_0 = add(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]), {
      componentType: 5126,
      count: 3,
      type: 'VEC4',
    })
    const ibm = new Float32Array([
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -1, 0, 1,
    ])
    const ibmAcc = add(ibm, { componentType: 5126, count: 2, type: 'MAT4' })
    nodes[0].skin = 0
    nodes.push({ name: 'Hips', children: [2] }, { name: 'Head', translation: [0, 1, 0] })
    skins.push({ joints: [1, 2], inverseBindMatrices: ibmAcc })
  }

  const targets = morphTargets.map(() => ({
    POSITION: add(new Float32Array([0, 0, 0, 0, 0, 0, 0, 0.05, 0]), {
      componentType: 5126,
      count: 3,
      type: 'VEC3',
      min: [0, 0, 0],
      max: [0, 0.05, 0],
    }),
  }))

  const animations = []
  const animTarget = skin ? 2 : 0
  for (const name of clips) {
    const times = add(new Float32Array([0, 0.5, 1]), {
      componentType: 5126,
      count: 3,
      type: 'SCALAR',
      min: [0],
      max: [1],
    })
    const values = add(new Float32Array([0, 0, 0, 1, 0, 0, 0.2, 0.98, 0, 0, 0, 1]), {
      componentType: 5126,
      count: 3,
      type: 'VEC4',
    })
    animations.push({
      name,
      samplers: [{ input: times, output: values, interpolation: 'LINEAR' }],
      channels: [{ sampler: 0, target: { node: animTarget, path: 'rotation' } }],
    })
  }

  const primitive = { attributes, mode: 4 }
  if (targets.length) primitive.targets = targets
  const mesh = { name: 'BodyMesh', primitives: [primitive] }
  if (morphTargets.length) {
    mesh.extras = { targetNames: morphTargets }
    mesh.weights = morphTargets.map(() => 0)
  }

  const bin = Buffer.concat(chunks)
  const json = {
    asset: { version: '2.0', generator: 'make-test-glb', copyright },
    scene: 0,
    scenes: [{ nodes: skin ? [0, 1] : [0] }],
    nodes,
    meshes: [mesh],
    materials: [{ name: 'TestMaterial', pbrMetallicRoughness: { baseColorFactor: [0.1, 0.4, 0.3, 1] } }],
    buffers: [{ byteLength: bin.length }],
    bufferViews,
    accessors,
    ...(skins.length ? { skins } : {}),
    ...(animations.length ? { animations } : {}),
  }
  mesh.primitives[0].material = 0

  const jsonBuf = pad4(Buffer.from(JSON.stringify(json)), 0x20)
  const header = Buffer.alloc(12)
  header.writeUInt32LE(0x46546c67, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + bin.length, 8)
  const jsonHeader = Buffer.alloc(8)
  jsonHeader.writeUInt32LE(jsonBuf.length, 0)
  jsonHeader.writeUInt32LE(0x4e4f534a, 4)
  const binHeader = Buffer.alloc(8)
  binHeader.writeUInt32LE(bin.length, 0)
  binHeader.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat([header, jsonHeader, jsonBuf, binHeader, bin])
}

if (process.argv[1]?.endsWith('make-test-glb.mjs')) {
  const out = process.argv[2] ?? 'test-model.glb'
  writeFileSync(out, buildTestGlb())
  console.log(`GLB uji ditulis ke ${out}`)
}
