import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {attemptLog} from './attempts.mjs'
import {SETS} from './core.mjs'
import {makeBank, analyse, patterns, reviewDeck, issue} from './public/practice.js'

test('an old result imports once, identical retries survive, queued events sync once', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'workspace-')), 'log.jsonl')
  const progress = {ed07: {1: {at: new Date().toISOString(), last: 'fail'}}}
  const log = attemptLog(file, progress)
  const mark = {kind: 'Mark', sql: 'SELECT 1', key: 'ed07:1', pass: false}
  log.append(mark)
  log.append(mark)
  log.import({...mark, id: 'offline'})
  const again = attemptLog(file, progress)
  again.import({...mark, id: 'offline'})
  assert.equal(again.read().length, 4)
  assert.ok(again.read()[0].legacy)
})

test('review retains corrected failures and distinguishes errors, ungraded runs and drafts', () => {
  const bank = makeBank(SETS)
  const key = 'lecture08:10'
  const rows = [
    {kind: 'Draft', key, sql: 'SELECT *'},
    {kind: 'Run', key, sql: 'select from', error: {}, message: 'syntax error'},
    {kind: 'Mark', key, sql: 'SELECT 1', pass: false, message: 'Check column names and their order.'},
    {kind: 'Mark', key, sql: 'SELECT 2', pass: true},
  ]
  const result = analyse(bank, rows)
  assert.deepEqual(result.retry, [key])
  assert.equal(result.executions, 3)
  assert.equal(result.weak[0].total, 2)
  assert.equal(result.weak[0].failed, 1)
  assert.equal(result.errors.length, 2)
  assert.equal(issue(rows[1]), 'Syntax')
  assert.equal(new Set(result.personal).size, 20)
  assert.ok(result.personal.includes(key))
  assert.ok(!patterns("SELECT 'JOIN' -- GROUP BY").includes('JOIN'))
  assert.ok(patterns('select * from t left join a on true').includes('LEFT JOIN'))
  const deck = reviewDeck(bank, result.personal, 'personal', 'Personalized Pack')
  assert.equal(deck.level, 'personal')
  assert.equal(deck.order.length, 20)
  assert.deepEqual(analyse(bank, []).personal, [])
})
