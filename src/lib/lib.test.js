import test from 'node:test'
import assert from 'node:assert/strict'
import { buildReport } from './parse.js'
import { formatBytes, levelFor, parseKb } from './format.js'

const f = (path, size) => ({ path, file: { name: path.split('/').pop(), size } })

test('groups by folder, size and frame, and sums totals', () => {
  const r = buildReport([
    f('out/Cars/L1_Cars_F1-300x50.jpg', 1000),
    f('out/Cars/L1_Cars_F2-300x50.jpg', 2000),
    f('out/Cars/L1_Cars_F1-728x90.jpg', 4000),
    f('out/Bikes/L1_Bikes_F1-300x50.jpg', 500),
    f('out/Cars/readme.txt', 1),
    f('out/Cars/L1_Cars_F1-300x50.jpg', 9),
  ])
  assert.deepEqual(r.campaigns.map((c) => c.name), ['Bikes', 'Cars'])
  const cars = r.campaigns[1]
  assert.deepEqual(cars.frames, [1, 2])
  assert.equal(cars.sizes[0].key, '300x50')
  assert.equal(cars.sizes[0].total, 3000)
  assert.equal(r.skipped.length, 1)
  assert.equal(r.duplicates, 1)
})

test('falls back to filename prefix without a folder', () => {
  const r = buildReport([f('L1_Cars_F1-300x50.jpg', 1)])
  assert.equal(r.campaigns[0].name, 'L1_Cars')
})

test('formats and classifies', () => {
  assert.equal(formatBytes(2048), '2.0 KB')
  assert.equal(formatBytes(1048576 * 1.5), '1.50 MB')
  assert.equal(parseKb(''), null)
  assert.equal(levelFor(400 * 1024, 350, 400), 'flag')
  assert.equal(levelFor(360 * 1024, 350, 400), 'warn')
  assert.equal(levelFor(100 * 1024, 350, 400), 'ok')
  assert.equal(levelFor(100 * 1024, null, null), 'none')
})
