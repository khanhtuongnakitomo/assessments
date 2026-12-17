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
  assert.equal(entries.filter(e => e.q.id).length, 300)
  assert.equal(entries.filter(e => !e.q.id).length, 13)
  assert.equal(images.size, 84)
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

test('15 graded packs cover the bank once, resume and preserve marks through shuffle', () => {
  const bank = makeBank(SETS)
  function check(deck) {
    assert.equal(deck.order.length, 300)
    assert.equal(new Set(deck.order).size, 300)
    for (let i = 0; i < 300; i++) {
      const card = bank.get(deck.order[i])
      const n = i % 20
      assert.equal(card.level, n < 5 ? 'easy' : n < 12 ? 'medium' : n < 17 ? 'hard' : 'exam')
      assert.ok(images.has(imageName(card.set, card.q)))
    }
  }
  const deck = deckFor(bank)
  check(deck)
  deck.index = 39
  deck.marks[deck.order[0]] = 'pass'
  assert.deepEqual(deckFor(bank, structuredClone(deck)), deck)
  const shuffled = reshuffle(bank, deck)
  assert.equal(shuffled.order.length, 299)
  assert.ok(!shuffled.order.includes(deck.order[0]))
  assert.deepEqual(deckFor(bank, structuredClone(shuffled)), shuffled)
  assert.notEqual(shuffled.order[0], deck.order[0])
  assert.equal(shuffled.index, 0)
  assert.deepEqual(shuffled.marks, deck.marks)
  const next = deckFor(bank, shuffled, true)
  check(next)
  assert.equal(next.lap, 2)
  assert.deepEqual(next.marks, {})
})

test('shuffle skips lesson and mixed passes, keeps retries and handles partial or empty packs', () => {
  const bank = makeBank(structuredClone(SETS))
  const deck = deckFor(bank)
  const remaining = deck.order.slice(0, 23)
  for (const key of deck.order.slice(23)) bank.get(key).q.passed = true
  deck.marks[remaining[0]] = 'fail'
  const mixed = reshuffle(bank, deck)
  assert.deepEqual(new Set(mixed.order), new Set(remaining))
  const levels = ['easy', 'medium', 'hard', 'exam']
  for (const pack of [mixed.order.slice(0, 20), mixed.order.slice(20)]) {
    const ranks = pack.map(k => levels.indexOf(bank.get(k).level))
    assert.deepEqual(ranks, ranks.toSorted((a, b) => a - b))
  }
  mixed.index = 22
  assert.deepEqual(deckFor(bank, structuredClone(mixed)), mixed)
  for (const key of remaining.slice(1)) mixed.marks[key] = 'pass'
  const last = reshuffle(bank, mixed)
  assert.deepEqual(last.order, [remaining[0]])
  last.marks[remaining[0]] = 'pass'
  assert.equal(reshuffle(bank, last), null)
})
