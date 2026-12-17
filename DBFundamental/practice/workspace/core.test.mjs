import {test, after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import * as core from './core.mjs'
import {joinGuide, oralSteps} from './public/practice.js'
import './prepare.mjs'

after(() => core.closeAll())

test('every set loads with numbered questions', () => {
  assert.equal(core.SETS.length, 13)
  for (const [id, count] of Object.entries({ed07: 15, ed08: 12, ed09: 11, ed10: 6, edbonus: 13})) {
    const questions = core.findSet(id).questions.slice(1)
    assert.equal(questions.length, count)
    assert.ok(questions.every(q => q.source && q.topic && q.uses.length))
  }
  assert.equal(core.SETS.reduce((total,s) => total + s.questions.length - 1, 0), 300)
  const fluency = core.findSet('fluency')
  assert.equal(fluency.questions.length, 41)
  const cinema = core.findSet('cinema')
  for (const level of ['easy','medium','hard','challenge']) {
    assert.equal(cinema.questions.filter(q => q.level === level).length, 15)
  }
  for (const ids of Object.values(cinema.rounds)) {
    assert.equal(new Set(ids).size, 7)
    assert.equal(new Set(ids.map(id => core.findQuestion(cinema, id).level)).size, 4)
  }
})

test('every graded question has two distinct hints, an explained solution and relevant tables', () => {
  for (const set of core.SETS) for (const q of set.questions.filter(q => q.id)) {
    const key = set.id + '/' + q.file
    for (const value of [q.clue, q.hint, q.why, q.sql]) assert.ok(value?.trim(), key)
    assert.notEqual(q.clue, q.hint, key)
    assert.ok(q.uses.length, key)
  }
  assert.deepEqual(core.findQuestion(core.findSet('fluency'), 1).uses, ['products'])
})

test('Vietnamese join guides cover every join exercise, including nested joins', () => {
  for (const set of core.SETS) for (const q of set.questions) {
    const guide = joinGuide(set.id, q.id)
    const sql = [q.sql, q.alternate].join(' ')
    const key = set.id + '/' + q.file
    assert.equal(Boolean(guide), /\bJOIN\b/i.test(sql), key)
    if (!guide) continue
    for (const part of [guide.background, guide.explanation, guide.check]) {
      assert.match(part, /[^\x00-\x7F]/, key)
    }
    if (guide.goal.includes('USING')) assert.match(sql, /\bUSING\b/i, key)
  }
})

test('a trailing Windows newline preserves the original LF body', () => {
  assert.equal(core.joinFile(core.splitFile('-- Test\nSELECT 1\nFROM products;\r\n')), '-- Test\nSELECT 1\nFROM products;\n')
})

test('splitting and joining leaves every file unchanged', () => {
  for (const set of core.SETS) for (const q of set.questions) {
    const text = readFileSync(resolve(core.practice, set.dir, q.file), 'utf8')
    const parts = core.splitFile(text)
    const again = core.joinFile(parts)
    // Only the trailing whitespace may be normalised.
    assert.equal(again.trimEnd(), text.trimEnd(), set.id + ' ' + q.file)
    assert.equal(core.isBlank(again), core.isBlank(text))
  }
})

for (const set of core.SETS) {
  test(set.id + ': reference solutions pass and a wrong query fails', async () => {
    for (const q of set.questions.filter(q => q.id)) {
      const good = await core.mark(set, q, q.sql)
      assert.equal(good.passed, true, q.file + ': ' + good.message)
      const bad = await core.mark(set, q, 'SELECT 1 AS wrong')
      assert.equal(bad.passed, false, q.file)
    }
  })
}

test('Ed solutions can be marked individually or as a pair', async () => {
  let pairs = 0
  for (const set of core.SETS) for (const q of set.questions.filter(q => q.alternate)) {
    pairs++
    const good = await core.mark(set, q, q.sql + '\n' + q.alternate)
    assert.equal(good.passed, true, set.id + '/' + q.id + ' ' + good.message)
    const bad = await core.mark(set, q, q.sql + '\nSELECT 1 AS wrong;')
    assert.equal(bad.passed, false)
    assert.match(bad.message, /Query 2/)
  }
  assert.equal(pairs, 5)
})

test('Week 10 walkthrough builds the oral drug list before adding unmatched charts', async () => {
  const set = core.findSet('ed10')
  for (const dataset of [0, 1]) {
    const rows = async sql => (await core.run(set, sql, dataset)).rows
    const drugs = await rows(oralSteps[1][2])
    const prescribed = await rows(oralSteps[2][2])
    assert.deepEqual(prescribed, await rows(core.findQuestion(set, 1).sql))
    assert.deepEqual([...new Set(prescribed.map(row => row[0]))], drugs.map(row => row[0]))
    assert.ok(prescribed.some(row => row[0] === 'D09' && row[3] === null))
    assert.ok(!prescribed.some(row => row[3] === 'C03'))
    const all = await rows(core.findQuestion(set, 2).sql)
    assert.ok(all.some(row => row[1] === 'C01' && row[2] === 'D16'))
    if (dataset) assert.deepEqual(all.filter(row => row[1] === 'C06'), [['P07', 'C06', null, null, null]])
  }
})

test('Week 10 preserves unmatched charts and medicines and counts separate charts', async () => {
  const set = core.findSet('ed10')
  const result = async id => (await core.run(set, core.findQuestion(set, id).sql, 1)).rows
  const both = await result(2)
  assert.ok(both.some(row => row[0] == null && row[2] != null))
  for (const id of ['C03', 'C06']) assert.equal(both.filter(row => row[1] === id && row[2] == null).length, 1)
  assert.deepEqual(await result(3), await result(4))
  assert.ok(!(await result(6)).some(([id]) => id === 'D06'))
})

test('read-only: writes are refused', async () => {
  const r = await core.run(core.findSet('fluency'), "DELETE FROM drinks")
  assert.match(r.error.message, /read-only/)
})

test('errors carry a position', async () => {
  const r = await core.run(core.findSet('fluency'), 'SELECT nope FROM drinks')
  assert.ok(r.error.position > 0)
})

test('cinema previews preserve local showtimes and test two different schedules', async () => {
  const cinema = core.findSet('cinema')
  const query = 'SELECT starts_at, price FROM screenings WHERE screening_id=101'
  const a = await core.run(cinema, query, 0), b = await core.run(cinema, query, 1)
  assert.deepEqual(a.rows, [['2026-01-30 18:00:00', '12.00']])
  assert.deepEqual(b.rows, [['2026-01-30 18:00:00', '13.50']])
  const result = await core.mark(cinema, core.findQuestion(cinema, 1),
    'SELECT movie_id, title FROM movies WHERE movie_id <= 10 ORDER BY movie_id')
  assert.deepEqual(result.results.map(r => r.ok), [true, false])
})

test('cinema reference output handles repeat buyers and sold-out screenings', async () => {
  const cinema = core.findSet('cinema')
  const run = id => core.run(cinema, core.findQuestion(cinema, id).sql)
  assert.deepEqual((await run(19)).rows[0].map(Number), [101, 3, 2, 6])
  assert.deepEqual((await run(60)).rows.map(r => r.map(Number)), [[102, 6, 8], [104, 12, 5]])
})
