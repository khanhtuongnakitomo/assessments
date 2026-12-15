import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync, rmdirSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {Worker} from 'node:worker_threads';
import {Budget} from './budget.mjs';

function temporaryLedger(t) {
  const dir = mkdtempSync(join(tmpdir(), 'coach-ledger-'));
  const path = join(dir, 'test.sqlite');
  t.after(() => {
    rmSync(path, {force:true});
    rmdirSync(dir);
  });
  return path;
}

function seed(path, spent) {
  new Budget(path).close();
  const db = new DatabaseSync(path);
  db.prepare('UPDATE coach_totals SET spent = ?').run(spent);
  db.close();
}

test('correct text rates, no per-call cent rounding, exact-once reconciliation', () => {
  const b = new Budget(':memory:');
  assert.deepEqual(b.status(), {
    limit:100, spent:0, held:0, available:100, hold:0.03, blocked:false
  });
  const first = b.reserve(), second = b.reserve();
  assert.notEqual(first, second);
  assert.equal(b.status().held, 0.06);
  assert.equal(b.settle(first, 1000, 100), 0.0012);
  assert.throws(() => b.settle(first, 1000, 100), /closed reservation/);
  assert.throws(() => b.releaseRejected(first), /closed reservation/);
  assert.equal(b.status().held, 0.03);
  assert.equal(b.settle(second, 1, 0), 0.00000075);
  assert.equal(b.status().spent, 0.00120075);
  b.close();
});

test('invalid usage retains its hold until a definite rejection or valid settlement', () => {
  const b = new Budget(':memory:');
  const id = b.reserve();
  for (const [input, output] of [
    [0,1], [-1,4], [1,NaN], [3,-1], [8,'2'], [9,1.5], [2,undefined],
    [Infinity,2], [Number.MAX_SAFE_INTEGER,3]
  ]) {
    assert.throws(() => b.settle(id,input,output), /Invalid token usage/);
    assert.equal(b.status().held, 0.03);
  }
  b.releaseRejected(id);
  assert.throws(() => b.releaseRejected(id), /closed reservation/);
  assert.throws(() => b.settle(id,1,1), /closed reservation/);
  assert.equal(b.status().available,100);
  b.close();
});

test('unresolved holds and paid usage persist across restarts', t => {
  const path = temporaryLedger(t);
  const b = new Budget(path);
  b.settle(b.reserve(), 20000, 1800);
  const id = b.reserve();
  b.close();
  const again = new Budget(path);
  assert.deepEqual(again.status(), {
    limit:100, spent:0.0231, held:0.03, available:99.9469, hold:0.03, blocked:false
  });
  again.releaseRejected(id);
  again.close();
});

test('one nanodollar below the required hold blocks a new request', t => {
  const path = temporaryLedger(t);
  seed(path, 99_970_000_001);
  const b = new Budget(path);
  assert.equal(b.status().available,0.029999999);
  assert.equal(b.status().blocked,true);
  assert.equal(b.reserve(),null);
  b.close();
});

test('two connections compete for exactly the last available reservation', async t => {
  const path = temporaryLedger(t);
  seed(path, 99_970_000_000);
  const src = `
    import {parentPort, workerData} from 'node:worker_threads';
    import {Budget} from '${new URL('./budget.mjs', import.meta.url).href}';
    const b = new Budget(workerData.path);
    const gate = workerData.gate;
    Atomics.add(gate,0,1);
    Atomics.notify(gate,0);
    Atomics.wait(gate,0,1,3000);
    const id = b.reserve();
    b.close();
    parentPort.postMessage(id);
  `;
  const gate = new Int32Array(new SharedArrayBuffer(4));
  const request = () => new Promise((resolve,reject) => {
    const w = new Worker(new URL('data:text/javascript,'+encodeURIComponent(src)), {
      workerData:{path,gate}
    });
    w.once('message',resolve);
    w.once('error',reject);
  });
  const ids = await Promise.all([request(),request()]);
  assert.equal(ids.filter(id => id === null).length,1);
  const b = new Budget(path);
  assert.equal(b.status().available,0);
  assert.equal(b.reserve(),null);
  b.releaseRejected(ids.find(Boolean));
  assert.equal(b.status().blocked,false);
  assert.equal(b.settle(b.reserve(),40000,0),0.03);
  assert.equal(b.status().spent,100);
  assert.equal(b.reserve(),null);
  b.close();
});

test('an overrun records full estimated cost and persists a pause', t => {
  const path = temporaryLedger(t);
  const b = new Budget(path);
  const first = b.reserve(), second = b.reserve();
  assert.equal(b.settle(first,40001,0),0.03000075);
  assert.equal(b.reserve(),null);
  b.settle(second,1,0);
  b.close();
  const again = new Budget(path);
  assert.equal(again.status().spent,0.0300015);
  assert.equal(again.status().blocked,true);
  assert.equal(again.reserve(),null);
  again.close();
});

test('a failed settlement rolls back removing its reservation', t => {
  const path = temporaryLedger(t);
  const b = new Budget(path);
  const id = b.reserve();
  const db = new DatabaseSync(path);
  db.exec(`CREATE TRIGGER abort_charge BEFORE UPDATE ON coach_totals
           BEGIN SELECT RAISE(ABORT,'simulated failure'); END`);
  db.close();
  assert.throws(() => b.settle(id,1,1), /simulated failure/);
  assert.equal(b.status().held,0.03);
  assert.equal(b.status().spent,0);
  b.close();
});
