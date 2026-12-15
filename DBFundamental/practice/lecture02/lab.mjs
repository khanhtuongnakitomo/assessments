import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { isDeepStrictEqual as equal } from 'node:util'

const root = fileURLToPath(new URL('.', import.meta.url))
const files = ['00_playground.sql', ...readdirSync(resolve(root,'answers'))
  .filter(f => /^\d\d_.*\.sql$/.test(f)).sort().map(f => 'answers/'+f), 'final.sql']
const drinks = 'CREATE TABLE drinks(drink_name varchar(50) PRIMARY KEY, price decimal(6,2), country varchar(50));'
const seed = drinks + "INSERT INTO drinks VALUES ('Mocha',5,'Italy'),('Latte',6,'Italy'),('Flat White',5.5,'Australia');"
const ingredients = 'CREATE TABLE ingredients(ingredient varchar(40) PRIMARY KEY, type varchar(20) NOT NULL);'
const setup = ['', '', '', '', '', drinks, seed, seed, seed, seed + ingredients +
  "INSERT INTO ingredients VALUES ('milk','dairy'),('coffee','bean');", '', '']

// Compare observable table definitions and data, not SQL formatting.
const models = [
  '',
  'CREATE TABLE students(student_id varchar(8),student_name varchar(100),date_of_birth date,tuition_fee decimal(8,2),is_enrolled boolean)',
  'CREATE TABLE drinks(drink_name varchar(50),price decimal(6,2),country varchar(50),category varchar(30))',
  ingredients,
  'CREATE TABLE menu(name varchar(50) PRIMARY KEY, price decimal(6,2) NOT NULL CHECK(price>0), available boolean DEFAULT true)',
  "INSERT INTO drinks VALUES ('Mocha',5,'Italy'),('Flat White',5.50,'Australia')",
  "UPDATE drinks SET price=7 WHERE drink_name='Mocha'",
  "DELETE FROM drinks WHERE drink_name='Latte'",
  'ALTER TABLE drinks ADD COLUMN available boolean DEFAULT true',
  'CREATE TABLE formula(drink_name varchar(50) REFERENCES drinks, ingredient varchar(40) REFERENCES ingredients, amount integer NOT NULL CHECK(amount>0), PRIMARY KEY(drink_name,ingredient))',
  'CREATE TABLE customers(id integer PRIMARY KEY, email varchar(100) UNIQUE NOT NULL)',
  `CREATE TABLE products(id integer primary key, name varchar(40) unique not null,
    price numeric(6,2) not null check(price>0));
   CREATE TABLE sales(day date, product_id integer references products(id),
    qty integer not null check(qty>0), primary key(day,product_id));
   INSERT INTO products VALUES (1,'Tea',3),(2,'Mocha',5),(3,'Trial',1);
   INSERT INTO sales VALUES ('2026-12-01',1,2),('2026-12-01',2,1),('2026-12-02',1,4);
   UPDATE products SET price=5.50 WHERE id=2;
   DELETE FROM products WHERE id=3;
   ALTER TABLE products ADD available boolean default true;`
]
const probes = {
  11: ["INSERT INTO products(id,name,price) VALUES (4,'Cocoa',0.01)",
    "INSERT INTO products(id,name,price) VALUES (4,'Cocoa',0)",
    "INSERT INTO products(id,name,price) VALUES (4,'Cocoa',-1)",
    "INSERT INTO sales VALUES ('2026-12-03',1,1)",
    "INSERT INTO sales VALUES ('2026-12-03',1,0)",
    "INSERT INTO sales VALUES ('2026-12-03',1,-1)"],
  4: ["INSERT INTO menu(name,price) VALUES ('Test',0.01)", "INSERT INTO menu VALUES ('Test',0,true)", "INSERT INTO menu VALUES ('Test',-1,false)"],
  9: ["INSERT INTO formula VALUES ('Mocha','milk',1),('Mocha','coffee',2),('Latte','milk',3)",
      "INSERT INTO formula VALUES ('Mocha','milk',0)", "INSERT INTO formula VALUES ('Mocha','milk',-1)"]
}
async function snapshot(db) {
  const rows = async sql => (await db.query(sql)).rows
  const columns = await rows(`SELECT c.relname AS "table", a.attname AS "column",
    format_type(a.atttypid,a.atttypmod) AS type, a.attnotnull AS required,
    pg_get_expr(d.adbin,d.adrelid) AS "default"
    FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid
    LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum
    WHERE c.relnamespace='public'::regnamespace AND c.relkind='r'
    AND a.attnum>0 AND NOT a.attisdropped ORDER BY c.relname,a.attnum`)
  const keys = await rows(`SELECT conrelid::regclass::text AS "table", pg_get_constraintdef(oid) AS rule
    FROM pg_constraint WHERE connamespace='public'::regnamespace
    AND contype IN ('p','f','u') ORDER BY 1,2`)
  const data = {}
  for (const name of new Set(columns.map(c=>c.table))) {
    data[name] = await rows('SELECT * FROM public."' + name.replaceAll('"','""') + '" t ORDER BY to_jsonb(t)::text')
  }
  return {columns, keys, data}
}
async function evaluate(n, sql, show=false) {
  const db = new PGlite()
  try {
    if (setup[n]) await db.exec(setup[n])
    const results = await db.exec(sql)
    if (show) for (const r of results) {
      if (r.fields.length) console.table(r.rows)
      else console.log('OK | affected rows:', r.affectedRows)
    }
    if (!n) return
    const state = await snapshot(db)
    if (show) {
      console.table(state.columns)
      if (state.keys.length) console.table(state.keys)
      for (const [name, rows] of Object.entries(state.data)) {
        console.log(name, rows.length, 'rows')
        if (rows.length) console.table(rows)
      }
    }
    for (const stmt of probes[n] || []) {
      await db.exec('BEGIN')
      let accepted = true
      try { await db.exec(stmt) } catch { accepted = false }
      finally { await db.exec('ROLLBACK') }
      state[stmt] = accepted
    }
    return state
  } catch (e) {
    if (e.position) console.error('Near:',sql.slice(+e.position-1,+e.position+55))
    throw e
  } finally { await db.close() }
}
const [mode='grade', target] = process.argv.slice(2)
const index = target==='final' ? 11 : target && /^\d+$/.test(target) ? Number(target) :
  files.findIndex(f=>target && resolve(root,f)===resolve(target))
if (!['run','grade','test'].includes(mode) || (target && !files[index])) {
  console.error('Open a lab SQL file, or use npm run grade -- 1')
  process.exit(1)
}
const ids = target ? [index] : mode==='run' ? [0] : models.map((_,i)=>i).slice(1,mode==='test'?undefined:11)
let passed=0, attempted=0
for (const n of ids) {
  console.log('\n'+files[n])
  const sql = readFileSync(resolve(root,files[n]),'utf8').replace(/^\uFEFF/,'')
  if (mode!=='test' && !sql.replace(/--.*$/gm,'').trim()) {
    console.log('Unanswered | Write SQL below the comments and save.')
    continue
  }
  attempted++
  try {
    if (mode==='run' || !n) {
      await evaluate(n,sql,true)
      console.log('Run complete. No grade. Each run starts fresh.')
      continue
    }
    const expected = await evaluate(n,models[n])
    if (mode==='test') {
      if (probes[n] && !equal(probes[n].map(p=>expected[p]),probes[n].map((_,i)=>i%3===0))) throw Error('Invalid reference checks')
      const wrong = await evaluate(n,n===4 ? models[n].replace('>0','>=0') : n===6 ? 'UPDATE drinks SET price=7' : 'SELECT 1')
      if (equal(expected,wrong)) throw Error('Wrong answer passed')
      console.log('Reference ran and incorrect answer differed.')
      passed++
      continue
    }
    const actual = await evaluate(n,sql)
    const errors = Object.keys(expected).filter(k=>!equal(expected[k],actual[k]))
    if (!errors.length) { console.log('PASS | 1/1'); passed++; continue }
    console.log('TRY AGAIN | 0/1')
    for (const k of errors) {
      if (k==='data') {
        for (const [t,rows] of Object.entries(expected.data)) if (!equal(rows,actual.data[t])) {
          console.log(t,'expected rows'); console.table(rows)
          console.log('Your rows'); console.table(actual.data[t] || [])
        }
      } else if (k==='keys'||k==='columns') {
        console.log('Expected '+k); console.table(expected[k])
        console.log('Your '+k); console.table(actual[k])
      } else console.log('Should '+(expected[k]?'accept':'reject')+': '+k)
    }
  } catch(e) {
    console.error([e.message,e.detail,e.hint].filter(Boolean).join('\n'))
    process.exitCode=1
  }
}
if (mode!=='run' && ids[0]!==0) {
  console.log('\n'+passed+'/'+ids.length+' passed | '+(ids.length-attempted)+' unanswered')
  if (passed<attempted) process.exitCode=1
}
