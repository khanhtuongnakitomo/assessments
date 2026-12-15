import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';

// Integer nanodollars. Standard gpt-5.4-mini-2026-03-17 text pricing, with no
// cached-input discount. Keep these in sync with the model and request limits.
const DOLLAR = 1_000_000_000;
const LIMIT = 100 * DOLLAR;
const HOLD = 30_000_000;
const INPUT = 750;
const OUTPUT = 4_500;

export class Budget {
  #db;
  #totals;

  constructor(path) {
    this.#db = new DatabaseSync(path);
    try {
      this.#db.exec(`
        PRAGMA busy_timeout = 5000;
        PRAGMA synchronous = FULL;
        CREATE TABLE IF NOT EXISTS coach_totals (
          singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
          spent INTEGER NOT NULL CHECK (spent >= 0),
          paused INTEGER NOT NULL CHECK (paused IN (0, 1))
        ) STRICT;
        INSERT OR IGNORE INTO coach_totals VALUES (1, 0, 0);
        CREATE TABLE IF NOT EXISTS coach_holds (
          id TEXT PRIMARY KEY,
          amount INTEGER NOT NULL CHECK (amount > 0)
        ) STRICT;
      `);
      this.#totals = this.#db.prepare(`
        SELECT spent, paused, (SELECT COALESCE(SUM(amount), 0) FROM coach_holds) AS held
        FROM coach_totals WHERE singleton = 1
      `);
    } catch (error) {
      this.#db.close();
      throw error;
    }
  }

  // No network work in these transactions. A reserve() result is returned only
  // after COMMIT, so a crash or ambiguous upstream failure leaves the hold intact.
  #write(operation) {
    this.#db.exec('BEGIN IMMEDIATE');
    try {
      const result = operation();
      this.#db.exec('COMMIT');
      return result;
    } catch (error) {
      if (this.#db.isTransaction) this.#db.exec('ROLLBACK');
      throw error;
    }
  }

  status() {
    const {spent, held, paused} = this.#totals.get();
    const available = Math.max(0, LIMIT - spent - held);
    return {
      limit: LIMIT / DOLLAR, spent: spent / DOLLAR, held: held / DOLLAR,
      available: available / DOLLAR, hold: HOLD / DOLLAR,
      blocked: Boolean(paused) || available < HOLD
    };
  }

  reserve() {
    return this.#write(() => {
      if (this.status().blocked) return null;
      const id = randomUUID();
      this.#db.prepare('INSERT INTO coach_holds (id, amount) VALUES (?, ?)').run(id, HOLD);
      return id;
    });
  }

  #take(id) {
    const row = this.#db.prepare('DELETE FROM coach_holds WHERE id = ? RETURNING amount').get(id);
    if (!row) throw new Error('Unknown or already closed reservation');
    return row.amount;
  }

  settle(id, inputTokens, outputTokens) {
    if (!Number.isSafeInteger(inputTokens) || inputTokens <= 0 ||
        !Number.isSafeInteger(outputTokens) || outputTokens < 0) {
      throw new RangeError('Invalid token usage');
    }
    const cost = inputTokens * INPUT + outputTokens * OUTPUT;
    return this.#write(() => {
      const {spent} = this.#totals.get();
      if (!Number.isSafeInteger(spent + cost)) throw new RangeError('Invalid token usage');
      const amount = this.#take(id);
      // Unexpectedly large usage invalidates our assumed per-request ceiling.
      // Record the full cost, then keep further requests paused across restarts.
      this.#db.prepare(`
        UPDATE coach_totals SET spent = spent + ?, paused = MAX(paused, ?) WHERE singleton = 1
      `).run(cost, Number(cost > amount));
      return cost / DOLLAR;
    });
  }

  // Caller must positively identify an HTTP 400, 401, 403, 404 or 429 rejection.
  // Timeouts, dropped connections and missing usage must retain their holds.
  releaseRejected(id) {
    this.#write(() => { this.#take(id); });
  }

  close() {
    this.#db.close();
  }
}
