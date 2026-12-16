import {PGlite} from '@electric-sql/pglite'
import {runLab} from '../../../sql-lab.mjs'
await runLab(PGlite, import.meta.url, 'Ed · Week 7 · Simple queries', {
  count: 15, standalone: true, seed: '../hospital.sql', variant: '../hospital-b.sql'
})
