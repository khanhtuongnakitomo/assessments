import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {SETS} from './core.mjs'
import {imageName} from './erd.mjs'
import {makeBank, deckFor, reshuffle} from './public/practice.js'

const images = new Map()
for (const set of SETS) for (const q of set.questions) {
  const file = imageName(set, q)
  if (!images.has(file)) images.set(file, [])
  images.get(file).push({set, q})
}

test('only identical databases and identical sets of used tables share a picture', () => {
  const entries = [...images.values()].flat()
  assert.equal(entries.filter(e => e.q.id).length, 237)
  assert.equal(entries.filter(e => !e.q.id).length, 11)
  assert.equal(images.size, 65)
  for (const [file, group] of images) {
    const first = group[0]
    for (const {set, q} of group) {
      assert.ok(set.seed === first.set.seed, file)
      assert.deepEqual(new Set(q.uses), new Set(first.q.uses), file)
      assert.equal(!!q.uses?.length, !!q.id, file)
    }
  }
})

test('every ERD is a distinct readable PNG with red highlights only for graded questions', async () => {
  const seen = new Set()
  const ctx = createCanvas(384, 256).getContext('2d')
  for (const [file, [{q}]] of images) {
    const bytes = readFileSync(new URL('./public/erd/' + file, import.meta.url))
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
    const digest = createHash('sha256').update(bytes).digest('hex')
    assert.ok(!seen.has(digest), 'Duplicate image ' + file)
    seen.add(digest)
    const image = await loadImage(bytes)
    assert.ok(image.width >= 640 && image.height >= 360, file)
    ctx.clearRect(0, 0, 384, 256)
    ctx.drawImage(image, 0, 0, 384, 256)
    const pixels = ctx.getImageData(0, 0, 384, 256).data
    let red = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] > 160 && pixels[i] - Math.max(pixels[i + 1], pixels[i + 2]) > 70) red++
    }
    assert.equal(red > 10, !!q.id, file)
  }
})

test('mixed decks resume by question, preserve earlier work on shuffle, and reset for another lap', () => {
  const bank = makeBank(SETS)
  for (const [level, count] of Object.entries({all: 237, easy: 65, medium: 86, hard: 55, exam: 31})) {
    const deck = deckFor(bank, level)
    assert.equal(deck.order.length, count)
    assert.equal(new Set(deck.order).size, count)
    for (const key of deck.order) {
      const card = bank.get(key)
      assert.ok(level === 'all' || card.level === level)
      assert.ok(images.has(imageName(card.set, card.q)))
    }
    deck.index = 3
    deck.marks[deck.order[0]] = 'pass'
    const restored = deckFor(bank, level, JSON.parse(JSON.stringify(deck)))
    assert.deepEqual(restored, deck)
    const shuffled = reshuffle(restored)
    assert.deepEqual(shuffled.order.slice(0, 3), deck.order.slice(0, 3))
    assert.notEqual(shuffled.order[3], deck.order[3])
    assert.deepEqual(shuffled.marks, deck.marks)
    assert.deepEqual(shuffled.order.toSorted(), deck.order.toSorted())
    const next = deckFor(bank, level, shuffled, true)
    assert.equal(next.lap, deck.lap + 1)
    assert.equal(next.index, 0)
    assert.deepEqual(next.marks, {})
    assert.notEqual(next.order[0], shuffled.order.at(-1))
    assert.deepEqual(next.order.toSorted(), deck.order.toSorted())
  }
})
