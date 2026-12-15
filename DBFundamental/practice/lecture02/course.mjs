import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve,relative } from 'node:path'
import { spawnSync } from 'node:child_process'
import { isDeepStrictEqual as same } from 'node:util'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=file=>readFileSync(resolve(root,file),'utf8')
const designs=JSON.parse(read('lecture02/design.json'))
const queries=JSON.parse(read('lecture02/queries.json'))
const [mode='grade',arg='finals']=process.argv.slice(2)
const test=mode==='test'
const all=['lecture02/final.sql',...Object.keys(designs),...Object.keys(queries)]
const file=relative(root,resolve(arg)).replaceAll('\\','/')
if (!test && /^(lecture(08|09|10)|fluency)\//.test(file)) {
  const previous={
  "lecture08/01_join.sql": "lecture08/warmups/05_join.sql",
  "lecture08/02_outer.sql": "lecture08/practice/10_outer.sql",
  "lecture08/03_self.sql": "lecture08/practice/14_self.sql",
  "lecture08/04_union.sql": "lecture08/practice/17_union.sql",
  "lecture09/01_scalar.sql": "lecture09/warmups/04_scalar.sql",
  "lecture09/02_all.sql": "lecture09/practice/10_all.sql",
  "lecture09/03_in.sql": "lecture09/practice/07_in.sql",
  "lecture09/04_any.sql": "lecture09/practice/11_any.sql",
  "lecture10/01_correlate.sql": "lecture10/practice/06_correlate.sql",
  "lecture10/02_exists.sql": "lecture10/practice/07_exists.sql",
  "lecture10/03_max.sql": "lecture10/practice/12_max.sql",
  "lecture10/04_case.sql": "lecture10/practice/15_case.sql"
}
  const lab=resolve(root,file.split('/')[0],'lab.mjs')
  process.exit(spawnSync(process.execPath,[lab,mode,resolve(root,previous[file]??file)],{stdio:'inherit'}).status??1)
}
if (!test && file.startsWith('lecture07/')) {
  const previous={
    "lecture07/01_like.sql": "lecture07/practice/08_like.sql",
    "lecture07/02_range.sql": "lecture07/practice/12_range.sql",
    "lecture07/03_groups.sql": "lecture07/practice/16_groups.sql",
    "lecture07/04_having.sql": "lecture07/practice/17_having.sql"
  }
  process.exit(spawnSync(process.execPath,[resolve(root,'lecture07/lab.mjs'),mode,resolve(root,previous[file]??file)],{stdio:'inherit'}).status??1)
}
if (!test && /^lecture02\/(answers\/\d\d_\w+|final|00_playground)\.sql$/.test(file)) {
  process.exit(spawnSync(process.execPath,[resolve(root,'lecture02/lab.mjs'),mode,resolve(arg)],{stdio:'inherit'}).status??1)
}
const list=test ? all.slice(1) : arg==='finals' ? all.filter(f=>f.includes('/final.')) : [file]
if (!list.every(f=>all.includes(f))) {
  console.error('Open a Lecture 02–10 exercise in the Database workspace.')
  process.exit(1)
}
const normalize=s=>s.toLowerCase().replace(/\s/g,'').replaceAll('isation','ization').split(',').sort().join(',')
function markDesign(f,src,quiet=false) {
  let score=0
  const keys=Object.entries(designs[f])
  for (const [key,[answer,hint]] of keys) {
    const match=src.match(new RegExp('^'+key+'[ \\t]*=(.*)$','m'))
    const value=match?.[1].trim()
    if (value && normalize(value)===normalize(answer)) score++
    else if (!quiet) console.log(key,value?'Try again. '+hint:'Unanswered')
  }
  if (!quiet) console.log(score+'/'+keys.length+' parts correct')
  return score===keys.length
}
const seed=`
CREATE TABLE drinks(drink_name text PRIMARY KEY, price numeric(6,2) NOT NULL, country text NOT NULL, category text NOT NULL);
CREATE TABLE ingredients(ingredient text PRIMARY KEY,type text NOT NULL);
CREATE TABLE formula(drink_name text REFERENCES drinks,ingredient text REFERENCES ingredients,amount int NOT NULL,PRIMARY KEY(drink_name,ingredient));
INSERT INTO drinks VALUES
 ('mocha',7,'Italy','coffee'),('latte',5,'Italy','coffee'),('flat white',6,'Australia','coffee'),
 ('black',6,'Australia','coffee'),('matcha',4,'Japan','tea'),('mint',3,'Italy','tea'),
 ('cortado',8,'Spain','coffee'),('short',3,'Spain','coffee'),('iced',6,'Australia','tea');
INSERT INTO ingredients VALUES ('milk','dairy'),('cream','dairy'),('beans','plant'),('leaves','plant'),('sugar','sweet');
INSERT INTO formula VALUES
 ('mocha','milk',80),('mocha','cream',10),('mocha','beans',20),('latte','milk',80),
 ('latte','beans',10),('flat white','milk',60),('black','beans',20),('matcha','milk',100),
 ('matcha','leaves',5),('mint','leaves',4),('cortado','cream',5);`
const variant=`
UPDATE drinks SET price=9 WHERE drink_name='flat white';
UPDATE drinks SET price=7 WHERE drink_name='iced';
UPDATE drinks SET country='Spain' WHERE drink_name='flat white';
UPDATE formula SET amount=90 WHERE drink_name='latte' AND ingredient='milk';
INSERT INTO drinks VALUES ('vanilla',8,'Japan','coffee'),('milk',8,'Japan','coffee'),('solo',4,'France','tea');
INSERT INTO formula VALUES ('vanilla','cream',20),('milk','milk',90),('solo','cream',70);
INSERT INTO ingredients VALUES ('cocoa','plant');`
const dbs=[]
async function getDB(i) {
  if (!dbs[i]) {
    const db=dbs[i]=new PGlite()
    await db.exec(seed+(i?variant:''))
  }
  return dbs[i]
}
async function query(i,sql) {
  const db=await getDB(i)
  return db.transaction(async tx=>{
    await tx.exec("SET TRANSACTION READ ONLY; SET LOCAL statement_timeout='4s'")
    const r=await tx.query(sql,[],{rowMode:'array'})
    return {names:r.fields.map(c=>c.name),rows:r.rows}
  })
}
function compare(a,b,ordered) {
  const values=r=>r.rows.map(row=>JSON.stringify(row.map(x=>x===null?null:String(x))))
  const rows=values(a), expected=values(b)
  return same(a.names,b.names) && (ordered?same(rows,expected):same(rows.sort(),expected.sort()))
}
const display=r=>console.table(r.rows.map(row=>Object.fromEntries(r.names.map((n,i)=>[n,row[i]]))))
let passes=0
for (const f of list) {
  console.log('\n'+f)
  try {
    let src=read(f)
    if (!test && /^lecture(07|08|09|10)\/final\.sql$/.test(f)) {
      if (spawnSync(process.execPath,[resolve(root,f.split('/')[0],'lab.mjs'),'grade','final'],{stdio:'inherit'}).status===0) passes++
      continue
    }
    if (f==='lecture02/final.sql') {
      if (spawnSync(process.execPath,[resolve(root,'lecture02/lab.mjs'),'grade','final'],{stdio:'inherit'}).status===0 && src.replace(/--.*/g,'').trim()) passes++
      continue
    }
    if (designs[f]) {
      if (test) {
        const filled=src.replace(/^(\w+) = *\r?$/gm,(_,k)=>k+' = '+designs[f][k][0])
        if (!markDesign(f,filled,true)||markDesign(f,filled.replace(/^(\w+) = .+/m,'$1 = wrong'),true)) throw Error('Broken template')
      } else if (!markDesign(f,src)) continue
    } else {
      const ref=queries[f]
      if (test) src=ref
      if (!src.replace(/--.*/g,'').trim()) { console.log('Unanswered'); continue }
      let ok=true
      for (const i of mode==='run'?[0]:[0,1]) {
        const actual=await query(i,src)
        if (mode==='run') { display(actual); continue }
        const expected=await query(i,ref)
        const ordered=/order by/i.test(ref)
        if (test && (!expected.rows.length || compare({...expected,rows:[]},expected,ordered))) throw Error('Empty test')
        if (!compare(actual,expected,ordered)) {
          console.log('Dataset '+(i?'B':'A')+' differs. Expected'); display(expected)
          console.log('Received'); display(actual); ok=false
        }
      }
      if (!ok) continue
    }
    passes++
    if (mode!=='run') console.log('PASS')
  } catch(e) {console.error(e.message,e.hint||'')}
}
for (const db of dbs) await db.close()
if (mode!=='run') console.log('\n'+passes+'/'+list.length+' passed')
if (passes!==list.length) process.exitCode=1
