import {PGlite} from '@electric-sql/pglite'
import {runLab} from '../../../sql-lab.mjs'
await runLab(PGlite, import.meta.url, 'edfurniture', {
  count: 36, standalone: true, seed: '../../../db/01_pvfc_lecture.sql', variant: '../pvfc-b.sql'
})
