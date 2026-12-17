// Offline, data-driven export. The browser loads finished PNG files only.
import { createCanvas } from '@napi-rs/canvas'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { SETS, schema, closeAll } from './core.mjs'
import { imageName } from './erd.mjs'

const destination = new URL('./public/erd/', import.meta.url)
mkdirSync(destination, {recursive: true})
// These two artwork originals already include the red areas.
const originals = new Set(['menu--specials.png', 'hospital--drug-patient-patmchart-prescribeddrug.png'])
const cafe = [[null,'ratings'], ['offers','drinks','formula','ingredients'], [null,'blocklist']]
const layouts = {
  menu: [['drinks','specials'], [null,'coffee_menu']],
  hospital: [['staff','nurse','nurseward','ward','ward2014'], [null,'drug','prescribeddrug','patmchart','patient']],
  classroom: [
    ['customer_t','order_t','orderline_t','product_t'],
    ['department_t','employee_t','order_line_t','productline_t'],
  ],
  pvfc: [
    ['customer_t','order_t','orderline_t','product_t'],
    ['vendor_t','supplies_t','rawmaterial_t','productline_t'],
    ['employee_t','employskills_t','skill_t'],
  ],
  fluency: [['customers','orders','lines','products'], ...cafe],
  cafe,
  cinema: [['members','bookings','screenings'], ['reviews',null,'movies']],
}
const ink = '#151515', red = '#ec201b'
const lineHeight = 30, header = 44, gap = 68, margin = 40
const font = 'Cambria, Georgia, serif'
const headingText = t => t.table + (t.view ? ' (view)' : '')
const bodyFont = '26px ' + font
const headingFont = 'bold 29px ' + font

// Keep all tables in the same positions across exercises on one database.
function plan(db, tables) {
  const grid = layouts[db]
  const pen = createCanvas(1, 1).getContext('2d')
  const cells = new Map(), widths = [], heights = []
  for (const [row, names] of grid.entries()) for (const [col, name] of names.entries()) {
    if (!name) continue
    const t = tables.find(t => t.table === name)
    if (!t) throw Error('Missing table ' + name)
    pen.font = headingFont
    const head = pen.measureText(headingText(t)).width
    pen.font = bodyFont
    const longest = Math.max(...t.columns.map(c => pen.measureText(c.column).width))
    const w = Math.ceil(Math.max(174, head + 44, longest + 48))
    const h = header + 18 + lineHeight * t.columns.length
    widths[col] = Math.max(widths[col] || 0, w)
    const spans = name === 'staff' || name === 'drinks' && db === 'menu'
    heights[row] = Math.max(heights[row] || 0, spans ? 0 : h)
    cells.set(name, {t, row, col, w, h, spans})
  }
  if (cells.size !== tables.length) throw Error('Incomplete schema ' + db)
  const offset = (sizes, index) => sizes.slice(0, index).reduce((a,b) => a + b + gap, margin)
  const dimension = sizes => offset(sizes, sizes.length) + margin - gap
  const width = dimension(widths), height = dimension(heights)
  for (const c of cells.values()) {
    c.x = offset(widths, c.col)
    c.w = widths[c.col]
    c.y = c.spans ? Math.round((height - c.h) / 2) : offset(heights, c.row) + (heights[c.row] - c.h) / 2
    c.cx = c.x + c.w / 2
    c.cy = c.y + c.h / 2
  }
  return {width, height, cells}
}

function segment(ctx, points) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.stroke()
}

function relationship(ctx, a, b, unique) {
  function marker(x, y, angle, many) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    segment(ctx, many ? [[0,-12],[16,0],[0,12]] : [[10,-12],[10,12]])
    ctx.restore()
  }
  if (a === b) {
    const x = a.x, y = a.cy
    segment(ctx, [[x,y-46],[x-27,y-46],[x-27,y+46],[x,y+46]])
    marker(x,y-46,Math.PI,false)
    marker(x,y+46,Math.PI,true)
  } else if (a.row === b.row) {
    const left = a.cx < b.cx
    const x1 = left ? a.x + a.w : a.x, x2 = left ? b.x : b.x + b.w
    const y = a.spans ? b.cy : a.cy
    segment(ctx, [[x1,y],[x2,y]])
    marker(x1,y,left ? 0 : Math.PI, !unique)
    marker(x2,y,left ? Math.PI : 0, false)
  } else if (a.col === b.col) {
    const above = a.cy < b.cy
    const y1 = above ? a.y + a.h : a.y, y2 = above ? b.y : b.y + b.h
    segment(ctx, [[a.cx,y1],[a.cx,y2]])
    marker(a.cx,y1,above ? Math.PI/2 : -Math.PI/2,!unique)
    marker(a.cx,y2,above ? -Math.PI/2 : Math.PI/2,false)
  } else throw Error('Route needed for ' + a.t.table + ' to ' + b.t.table)
}

function printTable(ctx, c) {
  const {x,y,w,h,t} = c
  ctx.fillStyle = '#fff'
  ctx.fillRect(x,y,w,h)
  ctx.strokeRect(x,y,w,h)
  segment(ctx, [[x,y+header],[x+w,y+header]])
  ctx.fillStyle = ink
  ctx.font = headingFont
  ctx.textAlign = 'center'
  ctx.fillText(headingText(t), c.cx, y+32)
  ctx.textAlign = 'left'
  ctx.font = bodyFont
  t.columns.forEach((field, i) => {
    const left = x+19, baseline = y+header+31+lineHeight*i
    ctx.fillText(field.column, left, baseline)
    if (field.pk) {
      ctx.lineWidth = 1.7
      segment(ctx, [[left,baseline+3.5],[left+ctx.measureText(field.column).width,baseline+3.5]])
      ctx.lineWidth = 2.2
    }
  })
}

// A red pen outline groups adjacent highlighted tables without obscuring the keys.
function outline(ctx, row) {
  const x = row[0].x-24, r = row.at(-1).x+row.at(-1).w+24
  const y = Math.min(...row.map(c=>c.y))-24, b = Math.max(...row.map(c=>c.y+c.h))+24
  const mid = (x+r)/2
  ctx.beginPath()
  ctx.moveTo(x+22,y)
  ctx.bezierCurveTo(mid-40,y-5,mid+24,y+4,r-22,y)
  ctx.quadraticCurveTo(r+2,y,r,y+24)
  ctx.bezierCurveTo(r-2,y+45,r+4,b-42,r,b-19)
  ctx.quadraticCurveTo(r,b+2,r-23,b)
  ctx.bezierCurveTo(mid+28,b+4,mid-21,b-4,x+20,b)
  ctx.quadraticCurveTo(x-1,b,x,b-20)
  ctx.bezierCurveTo(x-3,b-45,x+3,y+44,x,y+21)
  ctx.quadraticCurveTo(x,y+1,x+22,y)
  ctx.closePath()
  ctx.strokeStyle = red
  ctx.lineWidth = 6.4
  ctx.stroke()
}

function render({width,height,cells}, uses) {
  const scale = Math.max(1.4, 1840 / width)
  const canvas = createCanvas(Math.ceil(width*scale), Math.ceil(height*scale))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.scale(scale,scale)
  ctx.lineWidth = 2.2
  ctx.strokeStyle = ink
  for (const c of cells.values()) for (const fk of c.t.columns.filter(i => i.fk)) {
    const unique = fk.pk && c.t.columns.filter(i => i.pk).length === 1
    relationship(ctx,c,cells.get(fk.fk.table),unique)
  }
  const regions = []
  for (const c of cells.values()) {
    printTable(ctx,c)
    if (!uses.includes(c.t.table)) continue
    const prev = regions.at(-1)?.at(-1)
    if (prev && prev.row === c.row && prev.col === c.col-1 && !prev.spans && !c.spans) regions.at(-1).push(c)
    else regions.push([c])
  }
  if (regions.flat().length !== uses.length) throw Error('Unknown table in ' + uses)
  for (const row of regions) outline(ctx, row)
  return canvas.toBuffer('image/png')
}

try {
  const ready = new Set(), plans = new Map()
  for (const set of SETS) {
    const db = imageName(set, set.questions[0]).split('--')[0]
    if (!plans.has(db)) plans.set(db,plan(db,await schema(set)))
    for (const q of set.questions) {
      const name = imageName(set,q)
      if (ready.has(name)) continue
      const file = new URL(name, destination)
      if (originals.has(name)) {
        if (!existsSync(file)) throw Error('Missing original artwork ' + name)
      } else writeFileSync(file,render(plans.get(db),q.uses || []))
      ready.add(name)
    }
    console.log(set.id, ready.size, 'images ready')
  }
} finally { await closeAll() }
