import {appendFileSync, existsSync, readFileSync, writeFileSync} from 'node:fs'

// Preserve one known outcome per question on upgrade. Older retries are unknown.
export function attemptLog(file, progress) {
  if (!existsSync(file)) {
    const prior = []
    for (const [set, book] of Object.entries(progress)) {
      for (const [id, row] of Object.entries(book)) {
        if (row.at && ['pass', 'fail'].includes(row.last)) {
          prior.push({kind: 'Mark', key: set + ':' + id, at: row.at, pass: row.last === 'pass', legacy: true})
        }
      }
    }
    prior.sort((a, b) => a.at.localeCompare(b.at))
    writeFileSync(file, prior.map(row => JSON.stringify(row) + '\n').join(''), {flag: 'wx'})
  }
  const read = () => readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
  const imported = new Set(read().map(row => row.id).filter(Boolean))
  return {
    import(entry) {
      if (imported.has(entry.id)) return
      this.append(entry)
      imported.add(entry.id)
    },
    append(entry) { appendFileSync(file, JSON.stringify(entry) + '\n') },
    read,
  }
}
