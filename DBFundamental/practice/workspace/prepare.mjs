// The private Ed drafts are intentionally absent from a clean copy.
import {existsSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {SETS, practice} from './core.mjs'

for (const set of SETS.filter(s => s.dir.startsWith('workspace/ed/'))) {
  for (const q of set.questions) {
    const file = resolve(practice, set.dir, q.file)
    if (existsSync(file)) continue
    const lines = q.id
      ? [q.title, ...q.question.split(/\r?\n/), 'Write your query below.']
      : ['Discussion DB · Explore the tables with a read-only query.']
    try {
      writeFileSync(file, lines.map(line => '-- ' + line).join('\n') + '\n', {flag: 'wx'})
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
  }
}
