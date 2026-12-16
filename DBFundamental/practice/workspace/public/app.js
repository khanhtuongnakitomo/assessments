import {createEditor} from './editor.js'
import {createTerminal} from './terminal.js'

import {$, el, icon, link, coach, rowCount, rowsTable, levels, makeBank, deckFor, reshuffle, record, renderAttempts, feedback, markOutput} from './practice.js'

const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('sqlws.' + k)) ?? d } catch { return d } },
  set: (k, v) => { try { localStorage.setItem('sqlws.' + k, JSON.stringify(v)); return true } catch { return false } },
}
const state = {mix: null, card: null, sets: [], set: null, q: null, level: store.get('level', 'all'), saved: '', schema: new Map(), timer: null, loading: false, running: false}

async function api(method, path, data) {
  const res = await fetch(path, {method, headers: data ? {'Content-Type': 'application/json'} : {}, body: data ? JSON.stringify(data) : undefined})
  const json = await res.json().catch(() => ({error: 'The server did not answer. Is it still running?'}))
  if (!res.ok) throw new Error(json.error || res.statusText)
  return json
}
const qs = (extra = {}) => new URLSearchParams({set: state.set.id, ...extra}).toString()


const layout = document.querySelector('.layout')
const lesson = document.querySelector('.lesson')
const work = document.querySelector('.work')
const drawer = matchMedia('(max-width: 949px)')
const mobile = matchMedia('(max-width: 639px)')
const dataset = () => Number($('dataset').value)
const exam = () => Boolean(state.round)
const query = path => api('GET', '/api/' + path + '?' + qs({id: state.q.id, dataset: dataset()}))
const output = (...parts) => { $('output').replaceChildren(...parts); $('output').scrollTop = 0 }
const notice = message => el('p', {className: 'empty'}, message)
const trouble = message => el('p', {className: 'status fail'}, icon('exclamation-circle'), message)
const resetCoach = coach({get: query, onToggle: showReference, runExample: sql => execute('solution', sql)})

function setTheme(name) {
  document.documentElement.dataset.theme = name
  const dark = name === 'dark'
  $('theme').setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode')
  $('theme').replaceChildren(icon(dark ? 'sun-fill' : 'moon-stars-fill'))
}
setTheme(document.documentElement.dataset.theme)
$('theme').onclick = () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
  try { localStorage.setItem('sqlws.theme', document.documentElement.dataset.theme) } catch {}
}
$('help').onclick = () => $('keys').showModal()
for (const dialog of document.querySelectorAll('dialog:not(#viewer)')) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
}

const editor = createEditor($('editor'), {
  onChange: value => {
    setSaved(value === state.saved ? 'All changes saved' : 'Editing…')
    $('feedback').hidden = true
    clearTimeout(saveTimer)
    saveTimer = setTimeout(save, 700)
  },
  onRun: () => execute('run'), onMark: () => execute('mark'), onSave: () => save(),
})
const terminal = createTerminal($('terminal'), {
  current: () => state.q,
  byFile: file => state.set?.questions.find(q => q.file === file),
  open: id => open(id), save, refresh, inExam: exam, inMix: () => !!state.mix, switchDataset,
  sql: (sql, dataset) => api('POST', '/api/run', {set: state.set.id, sql, dataset}),
  lab: args => api('POST', '/api/lab', {set: state.set.id, args}),
})
// Pane controls
function slides(on) {
  layout.classList.toggle('slides', on)
  $('slides').setAttribute('aria-expanded', String(on))
  $('slides').setAttribute('aria-label', on ? 'Hide slides' : 'Show slides')
  if (on) $('list').querySelector('[aria-current]')?.scrollIntoView({block: 'nearest'})
}
function responsive() {
  slides(!drawer.matches && store.get('slides', true))
  if (mobile.matches) zoom('')
  if (state.q && !mobile.matches && refName === 'task') {
    refName = 'map'
    showReference(!$('clues').hidden || !$('worked').hidden)
  }
}
$('slides').onclick = () => {
  const on = !layout.classList.contains('slides')
  slides(on)
  if (!drawer.matches) store.set('slides', on)
}
$('shade').onclick = () => slides(false)
drawer.onchange = mobile.onchange = responsive
responsive()

function zoom(which) {
  layout.classList.toggle('wide', which === 'editor')
  $('panel').classList.toggle('big', which === 'panel')
  for (const [id, mode, title] of [['expand', 'panel', 'Full view'], ['editor-zoom', 'editor', 'Expand editor']]) {
    const active = which === mode
    $(id).replaceChildren(icon(active ? 'arrows-angle-contract' : 'arrows-fullscreen'))
    $(id).title = active ? 'Exit full view (Esc)' : title
    $(id).setAttribute('aria-label', $(id).title)
  }
}
$('expand').onclick = () => zoom($('panel').classList.contains('big') ? '' : 'panel')
$('editor-zoom').onclick = () => zoom(layout.classList.contains('wide') ? '' : 'editor')
function showTab(name) {
  for (const tab of document.querySelectorAll('.tabs button')) {
    const on = tab.dataset.tab === name
    tab.setAttribute('aria-selected', String(on))
    $(tab.getAttribute('aria-controls')).hidden = !on
  }
  if (name === 'terminal') terminal.focus()
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab))
$('shell').onclick = () => showTab('terminal')
document.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return
  if (e.key === 'Escape') {
    zoom('')
    if (drawer.matches) slides(false)
  }
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') { e.preventDefault(); $('theme').click() }
  if (e.ctrlKey && e.key === '`') {
    e.preventDefault()
    if ($('terminal').hidden) showTab('terminal')
    else { showTab('output'); editor.focus() }
  }
})

function resize(id, pane, prop, horizontal) {
  const handle = $(id)
  const dimension = horizontal ? 'width' : 'height'
  const set = value => {
    const available = horizontal ? lesson.clientWidth + work.clientWidth : work.clientHeight
    const size = Math.round(Math.min(available - (horizontal ? 325 : 180), Math.max(horizontal ? 296 : 142, value)))
    layout.style.setProperty('--' + prop, size + 'px')
    store.set(prop, size)
  }
  if (store.get(prop)) layout.style.setProperty('--' + prop, store.get(prop) + 'px')
  handle.onpointerdown = e => {
    handle.setPointerCapture(e.pointerId)
    const rect = pane.getBoundingClientRect()
    handle.onpointermove = event => set(horizontal ? event.clientX - rect.left : rect.bottom - event.clientY)
    handle.onlostpointercapture = () => { handle.onpointermove = null }
  }
  handle.onkeydown = e => {
    const keys = horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowDown', 'ArrowUp']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    set(pane.getBoundingClientRect()[dimension] + (e.key === keys[0] ? -20 : 20))
  }
}
resize('width-handle', lesson, 'description', true)
resize('splitter', $('panel'), 'panel', false)

// Save the old answer before switching, even if the previous autosave is still in flight.
let saveTimer, saving
function setSaved(text, error = false) {
  $('saved').textContent = $('saved').title = text
  $('saved').className = error ? 'fail' : text === 'Editing…' ? 'editing' : 'saved'
}
async function save() {
  clearTimeout(saveTimer)
  if (saving) { await saving; return save() }
  if (!state.q || editor.value === state.saved) return true
  if (state.mix) return saveDraft(editor.value)
  const body = editor.value, q = state.q
  saving = api('PUT', '/api/answer-file?' + qs({id: q.id}), {body})
    .then(r => {
      state.saved = body
      setSaved(editor.value === body ? 'All changes saved' : 'Editing…')
      if (q.written !== r.written) { q.written = r.written; renderList() }
      return true
    }).catch(e => { setSaved('Save failed. ' + e.message, true); return false })
    .finally(() => { saving = null })
  return saving
}

window.addEventListener('focus', async () => {
  if (state.mix || !state.q || state.loading || saving || editor.value !== state.saved) return
  const q = state.q, saved = state.saved
  const {body} = await query('answer-file').catch(() => ({}))
  if (!state.mix && state.q === q && !state.loading && !saving && body !== undefined && body !== saved && editor.value === saved && saved === state.saved) {
    state.saved = body; editor.value = body; setSaved('Reloaded from disk')
    $('feedback').hidden = true
    refresh()
  }
})
window.addEventListener('beforeunload', () => {
  if (state.q && editor.value !== state.saved) {
    if (state.mix) { saveDraft(editor.value); return }
    fetch('/api/answer-file?' + qs({id: state.q.id}), {method: 'PUT', keepalive: true, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({body: editor.value})})
  }
})

// Keep browser drafts separate from the original lesson files and from subsequent laps.
const deckKey = level => 'deck.' + level
const draftKey = (mix, card) => 'draft.' + mix.level + '.' + card.key
function saveDraft(body) {
  const {mix, card} = state
  if (!store.set(draftKey(mix, card), {lap: mix.lap, body})) {
    setSaved('Browser storage full. Copy your draft before leaving.', true)
    return false
  }
  state.saved = body
  setSaved('Saved locally')
  renderList()
  return true
}
function beginMix(level) {
  if (!Object.hasOwn(levels, level)) level = 'all'
  return visit(deckFor(state.bank, level, store.get(deckKey(level))))
}
function visit(mix) {
  const {set, q} = state.bank.get(mix.order[mix.index])
  return open(q.id, set, '', false, mix)
}
function changeCard(index) {
  const mix = state.mix
  if (index === mix.order.length) return visit(deckFor(state.bank, mix.level, mix, true))
  if (index >= 0 && index < mix.order.length) return visit({...mix, index})
}
function renderMix() {
  const {mix} = state
  const {order, index, marks, lap} = mix
  $('prev').disabled = index === 0
  $('prev').onclick = () => changeCard(index - 1)
  $('next').disabled = false
  $('next').onclick = () => changeCard(index + 1)
  $('next').title = index === order.length - 1 ? 'Start a fresh lap' : 'Next question'
  $('reshuffle').disabled = index >= order.length - 1
  $('lap').textContent = 'Lap ' + lap
  $('position').textContent = (index + 1) + ' / ' + order.length
  const count = order.filter(key => marks[key] === 'pass').length
  $('score').textContent = count + ' / ' + order.length + ' passed'
  $('progress').max = order.length
  $('progress').value = count
  const items = []
  // A short window keeps nearby questions accessible even on the largest deck.
  const start = Math.max(0, Math.min(index - 3, order.length - 12))
  for (let i = start; i < Math.min(start + 12, order.length); i++) {
    const key = order[i], card = state.bank.get(key)
    const draft = store.get(draftKey(mix, card))
    const status = marks[key] === 'pass' ? 'Passed' : marks[key] === 'fail' ? 'Retry'
      : draft?.lap === lap && draft.body.trim() ? 'Written' : ''
    const indicator = {Passed: 'check-lg', Retry: 'arrow-repeat', Written: 'pencil'}[status]
    const name = (i + 1) + '. ' + card.title
    const button = el('button', {type: 'button', className: status.toLowerCase(), title: card.question},
      el('span', {className: 'seq'}, String(i + 1).padStart(2, '0')), el('span', {}, card.title), indicator ? icon(indicator) : null)
    button.setAttribute('aria-label', name + (status ? ', ' + status : ''))
    if (index === i) button.setAttribute('aria-current', 'step')
    button.onclick = () => changeCard(i)
    items.push(el('li', {}, button))
  }
  $('list').replaceChildren(...items)
}
$('mix-mode').onclick = () => {
  if (state.mix) $('lessons').click()
  else beginMix(store.get('mixLevel', 'all'))
}
$('mix-level').onchange = () => {
  const choice = $('mix-level').value
  $('mix-level').value = state.mix.level
  beginMix(choice)
}
$('reshuffle').onclick = () => visit(reshuffle(state.mix))


// Practice sets, slides and timed rounds
async function loadSets() {
  state.sets = await api('GET', '/api/sets')
  state.bank = makeBank(state.sets)
  const params = new URLSearchParams(location.search)
  $('mix-level').replaceChildren(...Object.entries(levels).map(([id, label]) => {
    const size = [...state.bank.values()].filter(c => id === 'all' || c.level === id).length
    return new Option(label + ' · ' + size, id)
  }))
  if (params.has('mix') || (!params.has('set') && !params.has('question') && !store.get('exam'))) {
    return beginMix(params.get('mix') || store.get('mixLevel', 'all'))
  }
  const last = params.get('set') || store.get('exam')?.set || store.get('set', 'fluency')
  const set = state.sets.find(s => s.id === last) ?? state.sets[0]
  const requested = Number(new URLSearchParams(location.search).get('question'))
  if (!store.get('exam') && requested && set.questions.some(q => q.id === requested)) {
    state.level = 'all'
    return open(requested, set, '')
  }
  await useSet(set)
}
async function refresh() {
  const fresh = await api('GET', '/api/sets').catch(() => null)
  for (const s of state.sets) {
    const set = fresh?.find(x => x.id === s.id)
    if (set) for (const q of s.questions) Object.assign(q, set.questions.find(x => x.id === q.id))
  }
  renderList()
}
$('lessons').onclick = $('library').onclick = $('choose-lesson').onclick = () => {
  const mixed = el('button', {className: state.mix ? 'chosen' : ''}, icon('shuffle'), 'Mixed practice',
    el('span', {className: 'grow'}), el('span', {className: 'muted'}, state.bank.size + ' questions'))
  mixed.onclick = () => { $('sets').close(); beginMix(store.get('mixLevel', 'all')) }
  $('set-options').replaceChildren(mixed, ...state.sets.map(s => {
    const n = s.questions.filter(q => q.id && q.passed).length
    const button = el('button', {className: !state.mix && s === state.set ? 'chosen' : ''},
      icon(!state.mix && s === state.set ? 'check-circle-fill' : 'journal-code'), s.name, el('span', {className: 'grow'}),
      el('span', {className: 'muted'}, n + '/' + (s.questions.length - 1)))
    button.onclick = () => { $('sets').close(); useSet(s) }
    return button
  }))
  $('sets').showModal()
}
function useSet(set) {
  const saved = store.get('exam')
  const round = saved?.set === set.id && set.rounds?.[saved.round] ? saved.round : ''
  const id = store.get('open', {})[set.id] ?? 1
  return open(id, set, round)
}
function configure(set, round) {
  const {mix, card} = state
  $('mix-mode').setAttribute('aria-pressed', String(!!mix))
  $('mix-mode').title = mix ? 'Choose a lesson' : 'Mix questions from every lesson'
  $('mix-filter').hidden = $('mix-tools').hidden = !mix
  $('position').textContent = ''
  $('difficulty').hidden = !card
  if (card) {
    $('difficulty').textContent = levels[card.level]
    $('difficulty').dataset.level = card.level
  }
  if (mix) {
    $('set-name').textContent = 'Mixed practice'
    $('filter').hidden = $('round').parentElement.hidden = true
    $('mix-level').value = mix.level
    startClock()
    return
  }
  const available = Object.keys(set.rounds ?? {})
  $('round').replaceChildren(new Option('Free practice', ''),
    ...available.map(r => new Option('Exam round ' + r + ' · 75 min', r)))
  $('round').value = round
  $('round').parentElement.hidden = !available.length
  if (!set.levels.includes(state.level)) state.level = 'all'
  $('levels').replaceChildren(new Option('All levels', 'all'),
    ...set.levels.map(v => new Option(v[0].toUpperCase() + v.slice(1), v)))
  $('levels').value = state.level
  $('filter').hidden = round || !set.levels.length
  $('set-name').textContent = round ? 'Exam round ' + round : set.name.replace(/ · \d+ questions$/, '')
  startClock()
}
function startClock() {
  clearInterval(state.timer)
  const round = store.get('exam')
  $('clock').hidden = !exam()
  if (!exam()) return
  const tick = () => {
    const left = round.start + 75 * 60000 - Date.now()
    const s = Math.abs(Math.round(left / 1000))
    $('clock').textContent = (left < 0 ? 'Over by ' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
    $('clock').classList.toggle('over', left < 0)
  }
  tick(); state.timer = setInterval(tick, 1000)
}
$('round').onchange = async () => {
  const set = state.set, round = $('round').value
  $('round').value = state.round
  await open(round ? set.rounds[round][0] : state.q.id, set, round, true)
}
$('levels').onchange = async () => {
  const level = $('levels').value
  const q = state.q.level === level || level === 'all' ? state.q : state.set.questions.find(q => q.level === level)
  const prev = state.level
  state.level = level
  if (q !== state.q && !await open(q.id)) state.level = prev
  $('levels').value = state.level
  store.set('level', state.level)
  renderList()
}
function visibleQuestions() {
  const set = state.set, ids = set.rounds?.[state.round]
  return set.questions.filter(q => ids ? ids.includes(q.id) : !q.id || state.level === 'all' || q.level === state.level)
}
function renderList() {
  if (!state.set) return
  if (state.mix) return renderMix()
  $('next').title = 'Next question'
  const visible = visibleQuestions()
  const graded = visible.filter(q => q.id)
  const idx = graded.indexOf(state.q)
  $('prev').disabled = idx <= 0
  $('next').disabled = idx >= graded.length - 1
  $('prev').onclick = () => open(graded[idx - 1].id)
  $('next').onclick = () => open(graded[idx + 1].id)
  const items = []
  let last
  for (const q of visible) {
    const group = !q.id || exam() ? '' : q.level ?? (q.file.startsWith('warmups/') ? 'Warm-ups' : q.file === 'final.sql' ? 'Final' : 'Practice')
    if (group && group !== last && state.level === 'all') items.push(el('li', {className: 'group'}, group))
    last = group
    const status = q.passed ? 'Passed' : q.last === 'fail' ? 'Retry' : q.written ? 'Written' : ''
    const indicator = {Passed: 'check-lg', Retry: 'arrow-repeat', Written: 'pencil'}[status]
    const name = (q.id ? String(q.id).padStart(2, '0') + '. ' : '') + q.title
    const button = el('button', {type: 'button', className: status.toLowerCase(), title: q.question},
      icon(q.id ? 'code' : 'terminal'), el('span', {}, name), indicator ? icon(indicator) : null)
    button.setAttribute('aria-label', name + (status ? ', ' + status : ''))
    if (state.q === q) button.setAttribute('aria-current', 'step')
    button.onclick = () => open(q.id)
    items.push(el('li', {}, button))
  }
  $('list').replaceChildren(...items)
  const count = graded.filter(q => q.passed).length
  $('progress').max = graded.length
  $('progress').value = count
  $('score').textContent = count + ' / ' + graded.length + ' passed'
}
function historyView(on) {
  $('challenge').setAttribute('aria-pressed', String(!on))
  $('submissions').setAttribute('aria-pressed', String(on))
  $('lesson-content').hidden = on
  $('history').hidden = !on
  if (on) renderAttempts(state.set, state.mix ? {...state.q, title: state.card.title} : state.q)
  lesson.scrollTop = 0
  if (drawer.matches) slides(false)
  if (on) $('history').scrollTop = 0
}
$('challenge').onclick = () => { zoom(''); historyView(false) }
$('submissions').onclick = () => { zoom(''); historyView(true) }

async function open(id, set = state.set, round = state.round, newRound = false, mix = null) {
  if (state.loading || state.running) return false
  const ids = set.rounds?.[round]
  if (ids && !ids.includes(id)) id = ids[0]
  const q = set.questions.find(q => q.id === id) ?? set.questions[1]
  state.loading = true
  editor.readOnly(true)
  controls()
  try {
    if (!await save()) throw new Error('Your changes could not be saved. The current question is still open.')
    const card = state.bank.get(set.id + ':' + q.id)
    const draft = mix && store.get(draftKey(mix, card))
    const file = mix ? {body: draft?.lap === mix.lap ? draft.body : ''} : await api('GET', '/api/answer-file?' + new URLSearchParams({set: set.id, id: q.id}))
    if (newRound) store.set('exam', round ? {set: set.id, round, start: Date.now()} : null)
    if (newRound || set !== state.set || !!mix !== !!state.mix) terminal.clear()
    if (!mix && !round && q.level && q.level !== state.level) state.level = 'all'
    Object.assign(state, {mix, card, set, q, round, saved: file.body})
    configure(set, round)
    if (mix) {
      store.set('mixLevel', mix.level)
      store.set(deckKey(mix.level), mix)
      history.replaceState(null, '', '?mix=' + mix.level)
    } else {
      store.set('set', set.id)
      history.replaceState(null, '', '?set=' + set.id + '&question=' + q.id)
      store.set('level', state.level)
      store.set('open', {...store.get('open', {}), [set.id]: q.id})
    }
    editor.value = file.body
    setSaved(mix ? 'Saved locally' : 'All changes saved')
    $('file').textContent = mix ? 'answer.sql' : q.file.split('/').at(-1)
    $('filepath').textContent = $('file').title = mix ? 'Mixed practice · Lap ' + mix.lap : set.dir + '/' + q.file
    $('title').textContent = mix ? card.title : q.title
    $('crumb').textContent = mix ? 'Mixed practice · ' + (mix.index + 1) + ' of ' + mix.order.length : q.title
    document.title = $('title').textContent + ' · SQL Workspace'
    $('exam-note').hidden = !exam()
    $('feedback').hidden = true
    $('ed-source').hidden = !!mix || !q.source
    if (!mix && q.source) {
      const link = $('ed-source').querySelector('a')
      link.href = q.source
      link.textContent = q.source.includes('/slides/') ? 'Original Ed question ↗' : 'Ed lesson ↗'
    }
    $('alternate-note').hidden = !q.alternate
    resetCoach(q.id && !exam(), set.id, q.id, mix ? card.question : q.question, q.topic)
    $('source-table').replaceChildren()
    resetReference()
    zoom('')
    historyView(false)
    showTab('output')
    emptyOutput()
    renderList()
    $('list').querySelector('[aria-current]')?.scrollIntoView({block: 'nearest'})
    renderData()
    if (!mobile.matches) editor.focus()
    return true
  } catch (e) {
    showTab('output')
    output(trouble(e.message))
    return false
  } finally {
    state.loading = false
    editor.readOnly(false)
    controls()
  }
}

// Dataset changes are shared by the question, expected result, editor, diagram and prompt.
function switchDataset(index) {
  $('dataset').value = String(index)
  terminal.setDataset(index)
  if (!state.set) return
  renderData()
  emptyOutput()
}
$('dataset').onchange = () => switchDataset(dataset())

function schema() {
  const key = state.set.id + ':' + dataset()
  if (!state.schema.has(key)) {
    const request = api('GET', '/api/schema?' + qs({dataset: dataset()}))
      .catch(e => { state.schema.delete(key); throw e })
    state.schema.set(key, request)
  }
  return state.schema.get(key)
}
// One fixed area for the ERD, one selected source table, the expected grid or a walkthrough.
const refs = [...document.querySelectorAll('[data-ref]')]
const refButton = name => refs.find(b => b.dataset.ref === name)
let refName = 'map', dataVersion = 0, tables = []
function showReference(help = false) {
  $('lesson-content').dataset.view = help ? 'help' : refName
  for (const button of refs) {
    const name = button.dataset.ref, active = !help && refName === name
    button.setAttribute('aria-pressed', String(active))
    if (name !== 'task') $(name + '-panel').hidden = !active
  }
}
function switchReference(name) {
  refName = name
  if (!$('clues').hidden) $('hint').click()
  if (!$('worked').hidden) $('solution').click()
  showReference()
}
for (const button of refs) button.onclick = () => switchReference(button.dataset.ref)
function expandReference(on) {
  if (on && refName === 'task' && $('clues').hidden && $('worked').hidden) switchReference('map')
  const ref = $('reference'), viewer = $('viewer')
  if (on) {
    viewer.append(ref)
    viewer.showModal()
  } else if (viewer.open) viewer.close()
  if (!on) {
    $('lesson-content').append(ref)
    if (mobile.matches && refName === 'map' && $('worked').hidden && $('clues').hidden) switchReference('task')
  }
  fitImage()
  $('ref-expand').title = on ? 'Restore reference (Esc)' : 'Expand reference'
  $('ref-expand').setAttribute('aria-label', $('ref-expand').title)
  $('ref-expand').replaceChildren(icon(on ? 'arrows-angle-contract' : 'arrows-fullscreen'))
}
$('viewer').oncancel = e => { e.preventDefault(); expandReference(false) }
$('ref-expand').onclick = () => expandReference(!$('viewer').open)
function resetReference() {
  if ($('viewer').open) expandReference(false)
  document.querySelector('.description').scrollTop = 0
  switchReference(mobile.matches ? 'task' : 'map')
  loadERD(state.q)
}

// Use the original lesson's pre-generated image even in a shuffled deck.
// The schema and expected-data requests can finish in either order.
function loadERD(q) {
  const label = q.uses.length ? q.uses.join(', ') : 'Full database'
  const alt = q.uses.length ? 'ERD with ' + label + ' outlined in red' : 'Database ERD'
  const img = el('img', {alt, decoding: 'async', draggable: false})
  $('map-count').textContent = label
  $('map-count').title = label
  $('map-count').parentElement.classList.toggle('no-focus', !q.uses.length)
  $('map-failed').hidden = true
  $('open-image').hidden = false
  $('open-image').replaceChildren(img)
  $('image-file').href = q.erd
  $('image-file').download = q.erd.split('/').pop()
  img.onerror = () => {
    if (!img.isConnected) return
    $('open-image').hidden = true
    $('map-failed').hidden = false
  }
  img.src = q.erd
  $('task-image').replaceChildren(el('img', {alt, src: q.erd}))
  fitImage()
}
function fitImage() {
  $('open-image').classList.remove('actual-size')
  $('open-image').title = $('viewer').open ? 'Zoom in' : 'Enlarge ERD'
  $('open-image').setAttribute('aria-label', $('open-image').title)
  $('image-area').scrollTo(0, 0)
}
$('retry-image').onclick = () => loadERD(state.q)
$('task-image').onclick = () => expandReference(true)
$('open-image').onclick = event => {
  if (!$('viewer').open) return expandReference(true)
  const button = $('open-image')
  if (button.classList.contains('actual-size')) return fitImage()
  const frame = $('image-area'), rect = button.getBoundingClientRect()
  const x = event.detail ? (event.clientX - rect.left) / rect.width : 0.5
  const y = event.detail ? (event.clientY - rect.top) / rect.height : 0.5
  button.classList.add('actual-size')
  button.title = 'Fit image'
  button.setAttribute('aria-label', button.title)
  frame.scrollTo(x * button.clientWidth - frame.clientWidth / 2, y * button.clientHeight - frame.clientHeight / 2)
}
function displayTable() {
  const t = tables.find(t => t.table === $('source-table').value)
  if (!t) return
  $('source-count').textContent = (t.view ? 'View · ' : '') + rowCount(t.count)
  const table = rowsTable({names: t.columns.map(c => c.column), rows: t.rows || []})
  table.classList.add('dt')
  table.querySelectorAll('th').forEach((th, i) => {
    const c = t.columns[i]
    th.classList.toggle('pk', !!c.pk)
    th.classList.toggle('fk', !!c.fk)
    th.title = c.type + (c.pk ? ' · primary key' : '') + (c.fk ? ' · links to ' + c.fk.table + '.' + c.fk.column : '')
  })
  $('tables').replaceChildren(table)
  $('tables').scrollTo(0, 0)
}
$('source-table').onchange = displayTable
async function renderData() {
  const token = ++dataVersion, q = state.q
  const pick = $('source-table'), previous = pick.value
  const canPreview = q.id && !exam()
  refButton('expected').hidden = !canPreview
  document.querySelectorAll('.dataset-label').forEach(n => n.textContent = 'Dataset ' + 'AB'[dataset()])
  $('expected-count').textContent = ''
  $('expected').replaceChildren()
  if (canPreview) {
    $('expected').append(notice('Loading result…'))
    query('expected').then(r => {
      if (token !== dataVersion) return
      if (r.error) return $('expected').replaceChildren(trouble(r.error.message))
      $('expected-count').textContent = rowCount(r.rows.length) + ' · ' + r.names.length + (r.names.length === 1 ? ' column' : ' columns')
      $('expected').replaceChildren(rowsTable(r))
      $('expected').scrollTo(0, 0)
    }).catch(e => { if (token === dataVersion) $('expected').replaceChildren(trouble(e.message)) })
  }
  tables = []
  pick.replaceChildren()
  $('source-count').textContent = ''
  $('tables').replaceChildren(notice('Loading tables…'))
  try {
    const all = await schema()
    if (token !== dataVersion) return
    tables = all
    const active = new Set(q.uses)
    for (const [label, group] of [['Used here', all.filter(t => active.has(t.table))], ['Database', all.filter(t => !active.has(t.table))]]) {
      if (group.length) pick.append(el('optgroup', {label}, ...group.map(t => new Option(t.table, t.table))))
    }
    if (previous && all.some(t => t.table === previous)) pick.value = previous
    displayTable()
  } catch (e) {
    if (token === dataVersion) $('tables').replaceChildren(trouble(e.message), link('Retry', renderData))
  }
}


// Run a selection, the whole answer, or an example. Only Mark records an attempt.
function controls() {
  const disabled = !state.q || state.running || state.loading
  $('run').disabled = disabled
  $('mark').disabled = disabled || !state.q.id
  $('round').disabled = $('dataset').disabled = disabled
  $('levels').disabled = $('mix-level').disabled = $('mix-mode').disabled = disabled
  $('submissions').disabled = state.loading || !state.q?.id || exam()
}
function emptyOutput() {
  const hotkey = (keys, text) => el('div', {}, el('kbd', {}, keys), text)
  output(el('div', {className: 'empty-output'},
    hotkey('Ctrl + Enter', 'Run on dataset ' + 'AB'[dataset()]),
    state.q.id ? hotkey('Ctrl + Shift + Enter', 'Mark on both datasets') : notice('Playground queries are ungraded.')))
}
async function execute(mode, reference) {
  const q = state.q, set = state.set, grading = mode === 'mark', sample = mode === 'solution'
  if (!q || state.loading || state.running || (grading && !q.id) || (sample && exam())) return
  const part = mode === 'run' && editor.selected().trim()
  const sql = sample ? reference : part ? editor.selected() : editor.value
  const offset = part ? editor.selectionOffset() : 0
  const original = editor.value, index = dataset()
  state.running = true
  controls()
  editor.clearError()
  showTab('output')
  if (grading && !$('history').hidden) historyView(false)
  output(notice(grading ? 'Checking both datasets…' : 'Running query…'))
  try {
    if (!sample) await save()
    const r = await api('POST', grading ? '/api/mark' : '/api/run', {set: set.id, id: q.id, sql, dataset: index})
    if (grading && !r.blank) {
      q.last = r.passed ? 'pass' : 'fail'
      q.passed ||= r.passed
      if (state.mix) {
        const key = state.card.key
        if (state.mix.marks[key] !== 'pass') state.mix.marks[key] = q.last
        store.set(deckKey(state.mix.level), state.mix)
      }
      record(set, q, sql, r)
      renderList()
    }
    if (state.q !== q || dataset() !== index) return
    if (grading && editor.value === original) feedback(r, $('next').disabled ? null : () => $('next').click())
    if (r.error) {
      const at = !sample && editor.value === original && editor.markError(r.error.position, offset)
      output(trouble('SQL error' + (at ? ' on line ' + at.line + ', column ' + at.col : '')),
        el('pre', {className: 'err'}, r.error.message + (r.error.hint ? '\n' + r.error.hint : '')))
    } else if (grading) output(...markOutput(r))
    else output(el('p', {className: 'sub'}, sample ? 'Solution · ' : part ? 'Selection · ' : '',
      'Dataset ' + 'AB'[index] + ' · ' + rowCount(r.rows.length) + ' · ' + r.ms + ' ms' +
      (r.rows.length > 500 ? ' · first 500 shown' : '')), rowsTable(r))
  } catch (e) {
    if (state.q === q) output(trouble(e.message))
  } finally { state.running = false; controls() }
}
$('run').onclick = () => execute('run')
$('mark').onclick = () => execute('mark')
loadSets().catch(e => output(trouble('Could not load the practice sets. ' + e.message)))
