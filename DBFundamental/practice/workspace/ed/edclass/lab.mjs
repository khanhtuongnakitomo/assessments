import {PGlite} from '@electric-sql/pglite'
import {runLab} from '../../../sql-lab.mjs'
await runLab(PGlite, import.meta.url, 'edclass', {
  count: 27, standalone: true, seed: '../../../db/02_pvfc_classact.sql', variant: '../class-b.sql'
})
