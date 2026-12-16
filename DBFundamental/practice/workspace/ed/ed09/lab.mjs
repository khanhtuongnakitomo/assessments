import {PGlite} from '@electric-sql/pglite'
import {runLab} from '../../../sql-lab.mjs'
await runLab(PGlite, import.meta.url, 'Ed · Week 9 · Subqueries', {
  count: 11, standalone: true, seed: '../hospital.sql', variant: '../hospital-b.sql'
})
