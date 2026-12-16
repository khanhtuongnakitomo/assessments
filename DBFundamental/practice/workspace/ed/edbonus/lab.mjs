import {PGlite} from '@electric-sql/pglite'
import {runLab} from '../../../sql-lab.mjs'
await runLab(PGlite, import.meta.url, 'Ed · Week 7 · Product activities', {
  count: 13, standalone: true, seed: '../../../db/01_pvfc_lecture.sql', variant: '../pvfc-b.sql'
})
