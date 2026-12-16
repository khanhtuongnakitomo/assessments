import {highlight} from './editor.js'

export const $ = id => document.getElementById(id)
export function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...kids.filter(k => k !== null && k !== undefined && k !== false))
  return node
}
export function icon(name) {
  const i = el('i', {className: 'bi bi-' + name})
  i.setAttribute('aria-hidden', 'true')
  return i
}
export const link = (label, onclick) => el('button', {type: 'button', className: 'link', textContent: label, onclick})
const fragment = (s, code) => code ? el('code', {textContent: s}) : s
export function prose(text) {
  // Only explicit snippets, identifier-like names and SQL keywords get code styling.
  const words = /(\b(?:\w+_\w+|SELECT|DISTINCT|FROM|WHERE|LIKE|NULL|NOT IN|IN|IS NULL|JOIN|USING|ON|ORDER BY|GROUP BY|HAVING|AND|OR|BETWEEN|COUNT|AVG|MAX|MIN|SUM|EXISTS|ALL|ANY|UNION|CASE|WHEN|ELSE|WITH|AS|ASC|DESC)\b)/g
  return text.split('`').flatMap((part, i) => i % 2
    ? [fragment(part, true)] : part.split(words).map((word, j) => fragment(word, j % 2)))
}
export function sqlBlock(sql) {
  const code = el('code')
  code.innerHTML = highlight(sql)
  return el('pre', {className: 'snippet'}, code)
}

// Mark the words that change the query only while the walkthrough is visible.
const cues = [
  [/\b(?:beginning with|four-letter|ending in|containing lowercase)\b/i, 'Which characters are fixed and where can others go?'],
  [/\b(?:discount|increased by|rounded to|round to)\b/i, 'Calculate the new amount before rounding.'],
  [/\b(?:one row|single row|empty text)\b/i, 'Check how an aggregate handles missing values.'],
  [/\b(?:but no|no strictly|except explicitly)\b/i, 'Look for a match that would disqualify a row.'],
  [/\b(?:all columns|only|using the drinks table)\b/i, 'Which columns must be in the output?'],
  [/\b(?:excluding|or Japan|tea category|dairy ingredients|for latte|above|below|greater than)\b/i, 'Test one record against this condition.'],
  [/\b(?:NATURAL JOIN|EXISTS|Practise IN|containing milk)\b/i, 'Trace how a record in one table finds matches in another.'],

  [/\b(?:for )?every customer\b/i, 'LEFT JOIN keeps customers without orders.'],
  [/\bpaid orders\b/i, 'Only paid orders should count toward the result.'],
  [/\bzero if none\b/i, 'COALESCE replaces a missing total with zero.'],
  [/\bspent\b/i, 'Add the line values for each customer.'],
  [/\b(?:at least|at most|more than|less than|no higher than)\b/i, 'Check whether the boundary itself qualifies.'],
  [/\b(?:different|distinct|unique|once|no duplicates)\b/i, 'Which values should count only once?'],
  [/\b(?:per|for each|for every|each|every)\b/i, 'What does one result row represent?'],
  [/\b(?:no matching|without|never|missing|no paid)\b/i, 'Check what happens when the lookup finds no match.'],
  [/\b(?:total|average|mean|number of|count|sum|highest|lowest)\b/i, 'Which values belong in this calculation?'],
  [/\b(?:sort by|order by|ascending|descending|largest first|cheapest first)\b/i, 'Which column comes first when sorting?']
]
export function annotatedPrompt(text) {
  const pattern = new RegExp('(' + cues.map(([re]) => re.source).join('|') + ')', 'gi')
  return text.split(pattern).flatMap((part, i) => {
    if (!(i % 2)) return prose(part)
    const [, title] = cues.find(([re]) => re.test(part))
    return [el('mark', {title}, part)]
  })
}

export function coach({get, runExample, onToggle}) {
  let generation = 0, set, question, prompt
  function showInPane(target) {
    target.scrollTop = 0
  }
  function toggle(id, panel, show) {
    $(id).setAttribute('aria-expanded', String(show))
    $(id).querySelector('span').textContent = id === 'hint' ? 'Thinking process' : 'Solution'
    $(panel).hidden = !show
    if (id === 'hint') $('question').replaceChildren(...(show ? annotatedPrompt(prompt) : prose(prompt)))
  }
  let questionTopic
  function reset(enabled, setId, questionId, text, topic) {
    questionTopic = topic
    prompt = text
    set = setId
    question = questionId
    generation++
    $('coach').hidden = !enabled
    toggle('hint', 'clues', false)
    toggle('solution', 'worked', false)
    $('clues').replaceChildren()
    $('worked').replaceChildren()
  }
  function reveal(id, panel, build) {
    $(id).onclick = async () => {
      if ($('coach').hidden) return
      const target = $(panel)
      if (target.hidden) {
        if (id === 'hint') toggle('solution', 'worked', false)
        else toggle('hint', 'clues', false)
      }
      toggle(id, panel, target.hidden)
      onToggle(!target.hidden)
      if (target.hidden) return
      if (target.childNodes.length) return showInPane(target)
      const token = generation
      target.textContent = 'Loading…'
      try {
        const data = await get(id)
        if (generation !== token) return
        target.replaceChildren(...build(data).filter(Boolean))
        if (!target.hidden) showInPane(target)
      } catch (e) {
        if (generation !== token) return
        target.replaceChildren(e.message + ' ', link('Retry', () => {
          target.replaceChildren()
          target.hidden = true
          $(id).click()
        }))
      }
    }
  }
  reveal('hint', 'clues', data => walkthrough(set, question, data, questionTopic))
  reveal('solution', 'worked', ({sql, why, alternate}) => [
    el('h3', {}, 'Worked solution'),
    sqlBlock(sql),
    el('strong', {}, 'Why it works'),
    el('p', {}, ...prose(why)),
    set === 'fluency' && question === 21 && el('p', {}, ...prose('Why no CASE? The ON condition already restricts the matches to paid orders. If you join all statuses with USING instead, `SUM(CASE WHEN status = \'paid\' THEN qty * unit_price END)` lets only paid lines contribute. Wrap that sum in COALESCE for customers with no paid lines.')),
    link('Run solution', () => runExample(sql)), el('span', {className: 'muted'}, 'Your draft stays in the editor.'),
    ...(alternate ? [el('h3', {}, 'Alternative solution'), sqlBlock(alternate), link('Run alternative', () => runExample(alternate))] : []),
  ])
  return reset
}

export const rowCount = n => n + (n === 1 ? ' row' : ' rows')
// An underscore is a natural place to wrap a long column heading in the lesson pane.
export const columnName = name => name.split(/(?<=_)/).flatMap((part, i) => i ? [el('wbr'), part] : [part])
export function rowsTable({names, rows}, flags = []) {
  if (!names.length) return el('p', {className: 'empty', textContent: 'No columns.'})
  const numeric = names.map((_, i) => rows.length > 0 && rows.every(r => r[i] === null || typeof r[i] === 'number' || /^-?\d+(\.\d+)?$/.test(r[i])))
  return el('table', {className: 'rows'},
    el('thead', {}, el('tr', {}, ...names.map(n => el('th', {}, ...columnName(n))))),
    el('tbody', {}, ...rows.slice(0, 500).map((r, i) => el('tr', {className: flags[i] ? 'diff' : ''},
      ...r.map((v, j) => el('td', {className: numeric[j] ? 'num' : ''}, v === null ? el('span', {className: 'null', textContent: 'NULL'}) : String(v)))))))
}

// Keep submitted queries scoped to this tab. Practice grades remain in progress.json.
const attemptKey = (set, q) => 'sqlws.attempts.' + set.id + '.' + q.id
function attempts(set, q) {
  try { return JSON.parse(sessionStorage.getItem(attemptKey(set, q))) ?? [] } catch { return [] }
}
export function record(set, q, sql, result) {
  const entry = {time: Date.now(), sql, pass: result.passed, message: result.error?.message ?? result.message}
  try { sessionStorage.setItem(attemptKey(set, q), JSON.stringify([entry, ...attempts(set, q)].slice(0, 10))) }
  catch { /* Grading and the file save remain available when tab storage is full. */ }
}
export function renderAttempts(set, q) {
  const log = attempts(set, q)
  $('attempts').replaceChildren(el('h1', {}, q.title),
    el('p', {className: 'muted'}, log.length ? 'Recent attempts in this tab, newest first.' : 'Use Mark to check your answer. Your attempts will appear here.'),
    ...log.map(({time, sql, pass, message}, i) => {
      const stamp = new Date(time).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'})
      return el('details', {open: i === 0}, el('summary', {}, el('b', {className: pass ? 'pass' : 'fail'}, pass ? 'Passed' : 'Try again'), ' · ' + stamp),
        sqlBlock(sql), el('p', {}, message))
    }))
}

export function feedback(result, goNext) {
  const {passed, blank, error, results} = result
  const title = blank ? 'Unanswered' : passed ? 'Passed' : 'Try again'
  const banner = el('div', {className: 'verdict ' + (passed ? 'pass' : 'fail')},
    el('strong', {}, title), passed && goNext ? link('Next question', goNext) : null)
  const panel = $('feedback')
  panel.hidden = false
  // The output pane already shows detailed comparisons and SQL errors.
  if (!blank && !error) {
    const n = results.filter(t => t.ok).length
    banner.firstChild.textContent += ' · ' + n + '/' + results.length + ' datasets'
  }
  panel.replaceChildren(banner)
}

export function markOutput(result) {
  const parts = [el('p', {className: 'status ' + (result.passed ? 'pass' : 'fail')},
    icon(result.passed ? 'check-circle-fill' : 'exclamation-circle'), result.message)]
  const bad = result.results.find(c => !c.ok)
  if (bad) {
    const side = (name, data, flags) => el('div', {}, el('h3', {}, name + ' · ' + rowCount(data.rows.length)),
      el('div', {className: 'dt-scroll'}, rowsTable(data, flags)))
    parts.push(el('div', {className: 'compare'},
      side('Expected', bad.expected, bad.expected.missing), side('Your result', bad.actual, bad.actual.extra)))
    if (bad.expected.missing.some(Boolean) || bad.actual.extra.some(Boolean)) {
      parts.push(el('p', {className: 'muted'}, 'Highlighted rows have no match in the other result.'))
    }
  } else if (result.passed) {
    parts.push(el('p', {className: 'muted'}, result.results.map(c => 'Dataset ' + c.dataset + ' · ' + rowCount(c.rows)).join('    /    ')))
  }
  return parts
}


// Each entry follows the numbered exercises in the corresponding practice set.
const topics = {
  fluency: [
    'like range missing range logic calc unique member group count',
    'join join having all having exists having scalar union having',
    'spend local all exists stages pair local full having case',
    'rank stages exists every stages case group rank ties pair'
  ],
  cinema: [
    'pick filter filter logic member like missing unique sort range',
    'range calc count total group join chain chain count having',
    'having group having anti anti outer case cross pair union',
    'all local exists ties exists local exists stages exists stages',
    'local stages local pair stages window rank neighbor neighbor frame',
    'frame rank window every every sets window stages median frame'
  ],
  lecture07: ['pick pick filter filter filter logic member like like missing',
              'unique range calc total count group having having view having'],
  lecture08: ['key key join join join chain unique cross outer zero',
              'anti outer full pair pair natural union union count zero'],
  lecture09: ['scalar total scalar scalar ties member member exclude exclude all',
              'all scalar all having stages stages member scalar member all'],
  lecture10: ['group count local local exists local exists exists exists local',
              'ties ties exists stages case case local every ties stages']
}
const concepts = {
  pick: ["Read a table", "Each row is one record. SELECT chooses the columns you see. FROM identifies their table.", "Compare the headings in your result with the requested order."],
  filter: ["Choose rows", "WHERE tests one row at a time. A row survives only when the condition is true.", "Test a value exactly on the boundary. Should it stay?"],
  logic: ["Combine conditions", "AND requires both conditions. OR accepts either. Parentheses make the intended groups explicit.", "Try a row that satisfies only one condition."],
  like: ["Match text", "LIKE uses % for any number of characters and _ for exactly one. The position of each wildcard matters.", "Would the same letters in the middle of a word qualify?"],
  missing: ["Recognise missing values", "NULL means unknown. Equality with an unknown value cannot be true. Use IS NULL or IS NOT NULL to test it.", "An empty string is a known value. Should it be included?"],
  range: ["Check boundaries", "BETWEEN includes both ends. For timestamps, a range ending before the next day also covers times late on the last day.", "Check the first included value and the first excluded one."],
  calc: ["Compute a value", "An expression calculates a value per row. AS names the result. A 15% discount leaves 85% of the original price.", "Calculate one result by hand and check the rounding."],
  sort: ["Choose the first rows", "ORDER BY establishes the order before LIMIT takes a slice. A second sort key settles ties.", "If two values tie, which ID should come first?"],
  unique: ["Remove duplicate rows", "DISTINCT compares the entire list of selected columns. Adding a unique ID can make every row different again.", "Check two matching names with different IDs."],
  count: ["Count the right thing", "COUNT(*) counts rows. COUNT(column) skips NULL. COUNT(DISTINCT column) counts different known values.", "For values A, A and NULL the three counts are 3, 2 and 1."],
  total: ["Summarise a list", "An aggregate turns many values into one. SUM adds values, AVG gives the mean and COUNT measures how many there are.", "Would you count transactions or add quantities?"],
  group: ["Make one row per group", "GROUP BY puts rows with the same key together before an aggregate summarises each group.", "Pick one group and calculate its result by hand."],
  having: ["Filter groups", "WHERE removes individual rows before grouping. HAVING tests each group after its count or total is known.", "Which condition needs a finished total before it can be tested?"],
  key: ["Read the keys", "A primary key identifies a row. A foreign key stores the identifier of a related row in another table.", "Trace one key from one table to the other."],
  join: ["Connect matching rows", "JOIN pairs rows that satisfy a condition. USING names a shared key. One row can appear several times if it has several matches.", "Choose one key and count how many pairs it produces."],
  chain: ["Follow a chain of keys", "A linking table connects two sets of records. Follow one key at a time and check what a single resulting row represents.", "Run the first join alone. Does the next table need a different key?"],
  cross: ["Build all pairs", "CROSS JOIN pairs every row on one side with every row on the other. Two rows paired with three give six possibilities.", "Multiply the two input sizes before applying filters."],
  outer: ["Preserve unmatched rows", "LEFT JOIN keeps every left row. If no right row matches, its columns become NULL. A condition in ON controls which rows match.", "Find one unmatched row. Does it still appear?"],
  zero: ["Count missing matches", "LEFT JOIN keeps a row even when it finds no match. COUNT(*) counts that row, while COUNT of the matching key gives zero.", "Check a group that has no matching records."],
  anti: ["Find missing matches", "An outer join leaves NULL on the unmatched side. Test a key that is always filled in on real matches.", "A missing optional attribute alone cannot prove the entire row is missing."],
  full: ["Keep both lists", "FULL JOIN keeps matches and unmatched rows on either side. A missing partner leaves NULL in its columns.", "Test a left-only row, a right-only row and a match."],
  pair: ["Compare two rows", "Two aliases let the same table play two roles. For unordered pairs, requiring the first ID to be smaller prevents reversed pairs and self-pairs.", "Should both (1, 2) and (2, 1) appear?"],
  natural: ["Inspect shared names", "NATURAL JOIN compares every identically named column. USING gives you explicit control over which names must match.", "List all shared names before predicting the result."],
  union: ["Stack two lists", "UNION combines rows and removes duplicates. UNION ALL keeps repeats. Both inputs need compatible columns in the same order.", "What should happen if the same value occurs in both lists?"],
  scalar: ["Use one result as a value", "A scalar subquery supplies a single value for a comparison. Run the inner query alone first. Two rows would make a single comparison ambiguous.", "Can the inner query return two different rows?"],
  member: ["Test membership", "IN tests whether a value occurs in a list. A subquery can build that list by returning one column.", "Read the list on its own and check one candidate against it."],
  exclude: ["Exclude a list safely", "A NULL in a NOT IN list can make a non-match unknown. Remove missing values from the list or check for absence using NOT EXISTS.", "Try comparing 3 against the list (1, NULL)."],
  all: ["Compare with a whole set", "A comparison with ALL must hold for every returned value. ANY needs one successful comparison. ALL is true for an empty set, ANY is false.", "Try an empty comparison set. Should it qualify?"],
  exists: ["Test whether a match exists", "EXISTS asks whether an inner query returns at least one row. NOT EXISTS succeeds when it finds none. Extra matches do not multiply outer rows.", "Try a candidate with two matches and another with none."],
  local: ["Compare within a group", "A correlated subquery refers to the current outer row. Think of replacing its reference with one actual ID and rerunning the lookup for the next ID.", "Check the comparison uses the current group rather than the whole table."],
  stages: ["Build a result in stages", "A subquery in FROM or a named WITH query creates a temporary result for the next calculation. Decide what one row means at each stage.", "Run the first stage alone and check whether its key repeats."],
  ties: ["Preserve tied results", "A maximum is a value. Comparing each row to that value keeps every row that ties for it.", "Try a group with two equal winners."],
  every: ["Test an entire requirement list", "To prove every requirement is met, search for one missing requirement. If none is missing, the candidate qualifies.", "Would a candidate missing only the last requirement pass?"],
  case: ["Choose a value per row", "CASE checks conditions in order and returns the first matching value. Without an ELSE, an unmatched row contributes NULL.", "Predict the value for a row matching none of the conditions."],
  spend: ["Keep every customer", "In dataset A, Ava has paid and cancelled orders. Eli has only a pending order. Fay has no orders. All three need a row, but only Ava has paid.", "In A, expect six rows. Ava spent 62, while Eli and Fay each spent 0. In B, two people named Ava spent 65 and 135. Grouping by name alone would merge them."],
  window: ["Calculate across related rows", "OVER lets a calculation see related rows while keeping each row visible. PARTITION BY starts a fresh calculation for each group.", "Check where the calculation restarts."],
  rank: ["Rank and handle ties", "ROW_NUMBER numbers rows individually. DENSE_RANK gives equal values the same place, with no gap after a tie.", "Try values 9, 9 and 7. Are you ranking rows or distinct values?"],
  neighbor: ["Compare neighbouring rows", "LAG reads an earlier row. LEAD reads a later one. The order inside OVER defines which row is next.", "What happens at the first or last row of each group?"],
  frame: ["Choose a moving range", "A window frame defines the rows used for each calculation. A running total grows from the start. A rolling average drops older rows.", "List the rows in the frame for the fourth result."],
  sets: ["Compare two lists", "INTERSECT keeps shared values. EXCEPT removes values found in the second list. Parentheses control which comparison runs first.", "Trace one value present in all three sets."],
  median: ["Find the middle", "Sort the values. For an even count, the continuous median is halfway between the two middle values.", "For 2, 4, 8 and 90 the midpoint is 6."],
  view: ["Read a saved query", "A view gives a saved query a table name. Query its exposed columns in the same way you would query a table.", "Which rows did the view already filter out?"]
}

export function teachingPlan(set, id, clue, hint, questionTopic) {
  const topic = questionTopic ?? topics[set]?.join(' ').split(' ')[id - 1]
  const [goal, background, check] = concepts[topic] ?? concepts.pick
  const steps = topic === 'spend' ? [
    ['Every customer', 'Start with `customers`. An ordinary JOIN loses Fay. LEFT JOIN keeps her and fills the missing order columns with NULL. Use it again for `lines` so she survives both joins.'],
    ['Paid orders', 'Match only paid orders in ON. Eli then stays with no matching order. A WHERE filter after the join would remove both Eli and Fay.'],
    ['Spent', 'For each line, multiply `qty` by `unit_price`. Group by customer ID and name, then SUM the line values. Two people can share a name.'],
    ['Zero if none', 'SUM returns NULL when it has no numbers to add. `COALESCE(total, 0)` supplies the required zero. Sort by `customer_id`.']
  ] : [['Read the task', clue], ['Build the query', hint]]
  return {goal, background, check, steps}
}
function walkthrough(set, id, data, topic) {
  const {goal, background, steps, check} = teachingPlan(set, id, data.clue, data.hint, topic)
  return [
    el('div', {className:'guide-label'}, 'What you’ll learn'),
    el('h3', {}, goal),
    el('p', {}, ...prose(background)),
    el('div', {className:'hint-source muted'}, 'Examples use dataset A unless specified.'),
    el('ol', {}, ...steps.map(([label, text]) =>
      el('li', {}, el('strong', {}, label), el('p', {}, ...prose(text))))),
    el('div', {className:'guide-check'}, el('strong', {}, 'Check your reasoning'), el('p', {}, ...prose(check)))
  ]
}


// Mixed mode hides lesson topics and method hints until the learner opens help.
// Each numbered entry is [difficulty, title, optional replacement prompt].
const catalog = {
  ed07: {
    1: ['easy', 'Drug directory'],
    2: ['easy', 'Drug price list'],
    3: ['easy', 'Administration methods'],
    4: ['easy', 'Affordable oral medicines'],
    5: ['easy', 'Alternative dosage schedules'],
    6: ['medium', 'Patients in three suburbs', 'Give all patient details for addresses in Sydney, Mortdale or Ultimo, regardless of letter case. Sort by patient ID.'],
    7: ['easy', 'Mid-priced medicines'],
    8: ['easy', 'The “ine” suffix', 'Show all columns for drugs whose names end with the letters “ine”. Sort by DrugName.'],
    9: ['easy', 'Patient phone directory'],
    10: ['easy', 'Size of the drug catalogue'],
    11: ['easy', 'Number of administration methods'],
    12: ['easy', 'Lowest oral medicine price'],
    13: ['easy', 'Panadol and Aspirin total'],
    14: ['medium', 'Typical prices by method', 'For each administration method, show DrugMethod and the average drug price as avgPrice. Sort by DrugMethod, then avgPrice.'],
    15: ['medium', 'Methods shared by several drugs', 'For methods used by more than one drug, show DrugMethod and the average drug price as avgPrice. Sort by DrugMethod, then avgPrice.']
  },
  ed08: {
    1: ['medium', 'Nursing positions', 'List the first name, last name and position of every nurse. Sort by first name, then last name.'],
    2: ['medium', 'Wards with staff from Victoria', 'List each ward number once where a staff member from Victoria (VIC) has worked. Sort by ward number ascending.'],
    3: ['medium', 'Christopher’s ward history', 'Show the number and name of each ward where Christopher Hanton has worked, once per ward. Sort by ward number, then name.'],
    4: ['medium', 'Wards with night shifts', 'List each ward name once where a nurse worked a “Night” shift. Sort alphabetically.'],
    5: ['medium', 'Colleagues in the same state', 'List the first and last names of all staff living in the same state as employee S632, including S632. Sort by first name.'],
    6: ['medium', 'Higher salaries', 'Show first name, last name and salary for staff earning more than Christopher Hanton (S632). Sort by first name, then last name.'],
    7: ['medium', 'Christopher’s pay and assignments', 'Show Christopher Hanton’s (S632) salary, ward number and ward name once for each ward he has worked in. Sort by salary, then ward number.'],
    8: ['hard', 'Two salary benchmarks', 'Show first name, last name and salary for staff earning strictly between the salaries of Mikalya Vida (S837) and Natasha Laboureyas (S673). Either employee could earn more. Sort by first name, then last name.'],
    9: ['medium', 'Complete ward roster', 'Show every ward number and the nurse ID for each assignment there. Include wards without assignments. Sort by ward number, then nurse ID. Try two different approaches.'],
    10: ['medium', 'Staff without ward assignments', 'Which staff members have never worked in a ward? Show only their staff IDs in ascending order.'],
    11: ['medium', 'Ward capacity since 2014', 'For every ward listed in Ward2014, show its 2014 name and its current capacity if it still operates. Sort by the 2014 name, then capacity.'],
    12: ['medium', 'Wards closed since 2014', 'List the names of wards that operated in 2014 but no longer operate. Sort alphabetically.']
  },
  ed09: {
    1: ['medium', 'Jane’s admissions', 'List admission dates and symptoms for Jane Adams. Sort by admission date newest first, then symptoms alphabetically. Try two different approaches.'],
    2: ['hard', 'Patients from Mitchell’s state', 'Show first and last names of other patients from the same state as Mitchell Newell. Exclude Mitchell himself. Sort by first name, then last name. Try two different approaches.'],
    3: ['hard', 'Nurofen and Morphine prices', 'List drug names and prices from the price of Nurofen to the price of Morphine, including both endpoints. Sort by price descending, then name ascending. Try two different approaches.'],
    4: ['medium', 'Priciest medicines', 'Show the name and price of every drug tied for the highest price. Sort by drug name ascending.'],
    5: ['medium', 'Below-average medicines', 'Show names and prices of drugs costing less than the average drug price. Sort by price descending, then name ascending.'],
    6: ['medium', 'Doctor-directed dosages', 'Show names and prices of drugs cheaper than every drug whose dosage is “As prescribed by doctor”. Sort by price descending, then name ascending.'],
    7: ['hard', 'Panadol or Nurofen recipients', 'List patient ID, first name and last name once per patient prescribed Panadol or Nurofen. Sort by patient ID ascending.'],
    8: ['exam', 'Largest Panadol prescription', 'Who received the largest single prescription of Panadol (D1486032)? Show the first and last names of all qualifying patients, once per patient. Sort by first name, then last name.'],
    9: ['exam', 'Charts with the most prescriptions', 'For each chart tied for the most prescriptions, show patient ID, chart ID and number of prescriptions. Sort by patient ID, then chart ID ascending.'],
    10: ['hard', 'Vitamin C prescriptions', 'For every chart with a Vitamin C prescription, show patient ID, chart ID, admission date and diagnosis. Sort by admission date descending, then patient ID, chart ID and diagnosis ascending.'],
    11: ['hard', 'Drugs at the latest admission', 'Show the name and description of each drug prescribed on charts with the latest admission date. Sort by name, then description ascending.']
  },
  ed10: {
    1: ['medium', 'Oral medicines and their charts', 'List every drug with method “Oral use with water” and each chart that includes it. Keep drugs with no chart. Show DrugNo, DrugName, DrugMethod and PatCID. Sort by DrugNo, then PatCID. Try two different approaches.'],
    2: ['exam', 'Full chart and oral medicine audit', 'Match charts to the “Oral use with water” drugs prescribed on them. Keep every chart, even those without a qualifying drug, and every qualifying drug, even those never prescribed. Show PatID, PatCID, DrugNo, DrugName and DrugMethod. Sort by PatID, PatCID, then DrugNo.'],
    3: ['medium', 'Drugs absent from patient charts', 'Which drugs appear on no patient chart? Show DrugNo and DrugName, sorted alphabetically by DrugName.'],
    4: ['medium', 'Medicines never prescribed', 'Find drugs that have never appeared on a patient chart. Show DrugNo and DrugName, sorted alphabetically by DrugName.'],
    5: ['hard', 'Largest prescriptions per medicine', 'For each prescribed drug, show DrugNo and PatCID for every chart with its largest single prescription amount. Keep ties and show each pair once. Sort by DrugNo, then PatCID ascending.'],
    6: ['medium', 'Medicines shared across charts', 'Show DrugNo once for every drug prescribed on more than one different chart. Sort by DrugNo ascending.']
  },
  edbonus: {
    1: ['easy', 'Complete product catalogue'],
    2: ['easy', 'Product finishes and prices'],
    3: ['easy', 'Products within budget'],
    4: ['easy', 'Budget range by price'],
    5: ['easy', 'Product line sizes', 'Show each productlineid and the number of products it contains as product_count.'],
    6: ['medium', 'Multi-product lines', 'Show productlineid and product_count for each line containing more than one product.'],
    7: ['medium', 'Multi-product lines by ID', 'Show productlineid and product_count for lines containing more than one product. Sort by productlineid ascending.'],
    8: ['medium', 'Price ranges by line', 'For each productlineid, show the lowest and highest standard prices and the difference between them. Name these columns lowest, highest and difference.'],
    9: ['hard', 'Widest price ranges', 'For each line with more than one product, show productlineid, lowest, highest and difference for its standard prices. Put the widest price range first.'],
    10: ['easy', 'Product line values', 'Show each productlineid and the total standard price of all its products as total.'],
    11: ['medium', 'Product lines worth at least $400', 'Show productlineid and the total standard price of each line’s products as total. Keep totals of at least $400, largest first.'],
    12: ['medium', 'Typical price per product line', 'For each productlineid, show the number of products as product_count and their average standard price as average_price, rounded to two decimal places.'],
    13: ['exam', 'Premium product lines', 'Keep lines whose unrounded average standard price is at least $200. Show productlineid, product_count and average_price rounded to two decimal places. Sort by the unrounded average, highest first.']
  },
  fluency: {
    1: ['easy', 'Products beginning with P'],
    2: ['easy', 'Mid-priced coffees'],
    3: ['easy', 'Missing customer cities'],
    4: ['easy', 'Paid January orders'],
    5: ['easy', 'Milk-heavy recipes'],
    6: ['easy', 'Home department sale'],
    7: ['easy', 'Coffee origins outside Italy'],
    8: ['easy', 'Unsettled orders'],
    9: ['easy', 'Department price ranges'],
    10: ['easy', 'Menu overview'],
    11: ['medium', 'Buyers on paid orders'],
    12: ['medium', 'Plant ingredients in bulk', 'Return drink_name, ingredient and amount for plant ingredients used in quantities of at least 10.'],
    13: ['medium', 'Cities with several customers'],
    14: ['medium', 'Teas above a coffee price'],
    15: ['medium', 'Large paid orders'],
    16: ['medium', 'Unrated offers'],
    17: ['medium', 'Baskets across departments'],
    18: ['medium', 'Products priced like Mug'],
    19: ['medium', 'Offers and reviews directory'],
    20: ['medium', 'Popular ingredients'],
    21: ['hard', 'Every customer’s spending'],
    22: ['hard', 'Department bargains'],
    23: ['hard', 'Premium coffees without milk'],
    24: ['hard', 'Cancelled sales'],
    25: ['hard', 'Best-selling products'],
    26: ['hard', 'International price matches'],
    27: ['hard', 'Latest paid orders'],
    28: ['hard', 'Offers and ratings overview'],
    29: ['hard', 'Repeat Office buyers'],
    30: ['hard', 'Recipe labels'],
    31: ['exam', 'Top two department prices'],
    32: ['exam', 'Above-average paid orders'],
    33: ['exam', 'First purchase per customer'],
    34: ['exam', 'Complete Office collections'],
    35: ['exam', 'Department revenue shares'],
    36: ['hard', 'Coffee-only ingredients'],
    37: ['hard', 'Discount audit'],
    38: ['exam', 'Second-largest coffee quantities'],
    39: ['exam', 'Top spenders in each city'],
    40: ['exam', 'Frequently paired products']
  },
  cinema: {
    1: ['easy', 'Movie catalogue'],
    2: ['easy', 'Science fiction night'],
    3: ['easy', 'Short films'],
    4: ['easy', 'Paid group bookings'],
    5: ['easy', 'Unsettled bookings'],
    6: ['easy', 'Titles beginning with P'],
    7: ['easy', 'Missing home cities'],
    8: ['easy', 'Cities on the mailing list'],
    9: ['easy', 'Four priciest screenings'],
    10: ['easy', 'January sign-ups'],
    11: ['easy', 'February screenings'],
    12: ['easy', 'Member ticket prices'],
    13: ['easy', 'Member locations'],
    14: ['easy', 'Paid bookings and seats'],
    15: ['medium', 'Movie ratings'],
    16: ['medium', 'Gold room schedule'],
    17: ['medium', 'Group ticket costs'],
    18: ['medium', 'Five-star reviews'],
    19: ['medium', 'Screening sales overview'],
    20: ['medium', 'Movies in multiple rooms'],
    21: ['medium', 'Audience picks'],
    22: ['medium', 'Ticket sales by genre'],
    23: ['medium', 'Fans of several films'],
    24: ['medium', 'Movies awaiting a slot'],
    25: ['medium', 'Members yet to pay'],
    26: ['hard', 'Seats still available'],
    27: ['hard', 'Room sales by status'],
    28: ['medium', 'Preview invitations'],
    29: ['medium', 'Films of equal length'],
    30: ['medium', 'Preview contact list', 'Find members with a pending booking or a five-star review they wrote. Show member_id and member_name once per member, even if both conditions apply. Sort by member_id ascending.'],
    31: ['medium', 'Longer than every comedy', 'Find non-comedy movies longer than every comedy. Return movie_id, title and minutes. Sort by minutes descending, then movie_id ascending.'],
    32: ['hard', 'Room price premiums'],
    33: ['hard', 'Missing reviews'],
    34: ['hard', 'Longest films by genre'],
    35: ['hard', 'Red and Blue regulars'],
    36: ['hard', 'Personal favourites'],
    37: ['hard', 'Bookings without sales'],
    38: ['hard', 'Return visits'],
    39: ['hard', 'Earliest paid screening'],
    40: ['exam', 'Spending above the city average'],
    41: ['exam', 'Record low ticket prices'],
    42: ['hard', 'Above-average audiences'],
    43: ['hard', 'Tough critics'],
    44: ['exam', 'Regular pairs'],
    45: ['exam', 'Mixed demand'],
    46: ['hard', 'Room running order'],
    47: ['hard', 'Feature lengths by genre'],
    48: ['hard', 'Ticket price changes'],
    49: ['exam', 'Room turnaround times'],
    50: ['exam', 'Daily box office'],
    51: ['exam', 'Three-show attendance average'],
    52: ['exam', 'Room bestsellers'],
    53: ['exam', 'Members’ shares of a show'],
    54: ['exam', 'Visitors to every room'],
    55: ['exam', 'Drama completists'],
    56: ['hard', 'Genre club invitations', 'Find members who paid for both Drama and Comedy but never Sci-Fi. Return member_id once per qualifying member, sorted ascending.'],
    57: ['exam', 'Consecutive show days'],
    58: ['exam', 'Movie sales and reviews'],
    59: ['hard', 'Room price midpoint'],
    60: ['exam', 'The booking that fills a show']
  },
  lecture07: {
    1: ['easy', 'Full drinks menu'],
    2: ['easy', 'Drink origins'],
    3: ['easy', 'Italian drinks'],
    4: ['easy', 'Drinks under six'],
    5: ['easy', 'Tea selection'],
    6: ['easy', 'Premium Italian and Australian drinks'],
    7: ['easy', 'Italian and Japanese drinks'],
    8: ['easy', 'Names containing a lowercase a'],
    9: ['easy', 'Short names ending in t'],
    10: ['easy', 'Specials without notes', 'Show drink_name for specials with a missing note.'],
    11: ['easy', 'Countries on the menu'],
    12: ['easy', 'Mid-priced drinks'],
    13: ['easy', 'Menu price increase'],
    14: ['easy', 'Menu price summary'],
    15: ['easy', 'Notes on specials'],
    16: ['easy', 'Typical price by country'],
    17: ['medium', 'Countries with several drinks'],
    18: ['medium', 'Countries with budget options'],
    19: ['easy', 'Coffees above five', 'From coffee_menu, return drink_name and price for coffees priced above 5. Show the cheapest first, then sort by name ascending.'],
    20: ['hard', 'Countries with premium coffees']
  },
  lecture08: {
    1: ['easy', 'Latte recipe'],
    2: ['easy', 'Dairy inventory'],
    3: ['medium', 'Recipe lines and prices'],
    4: ['medium', 'Ingredient details by recipe'],
    5: ['medium', 'Inside a mocha', 'Show ingredient and type for every ingredient in a mocha.'],
    6: ['medium', 'Dairy in coffee recipes'],
    7: ['medium', 'Dairy drinks by name'],
    8: ['medium', 'Tea tasting combinations'],
    9: ['medium', 'Complete recipe directory'],
    10: ['medium', 'Recipe size for every drink'],
    11: ['medium', 'Ingredients without recipes', 'Return ingredient for every ingredient missing from all recipes.'],
    12: ['medium', 'Milk in each drink'],
    13: ['hard', 'Offers and customer ratings'],
    14: ['hard', 'Drinks with a common origin'],
    15: ['hard', 'Drinks with matching prices'],
    16: ['medium', 'Plant ingredients by drink', 'Return drink_name and ingredient for every plant ingredient in each recipe.'],
    17: ['medium', 'Menu and ingredient index'],
    18: ['medium', 'Offer and rating entries', 'Return a single drink_name column with one entry for each offer and one for each rating. Keep every occurrence.'],
    19: ['hard', 'Recipe coverage by country'],
    20: ['exam', 'Ingredient use in coffee']
  },
  lecture09: {
    1: ['easy', 'Flat white’s origin'],
    2: ['easy', 'Typical menu price'],
    3: ['medium', 'Drinks above the menu average'],
    4: ['medium', 'Drinks from flat white’s country'],
    5: ['medium', 'Highest-priced drinks'],
    6: ['medium', 'Drinks made with milk', 'Return drink_name and price for drinks containing milk.'],
    7: ['medium', 'Dairy on the menu', 'Return drink_name once per drink containing at least one dairy ingredient.'],
    8: ['medium', 'Drinks awaiting recipes', 'Return drink_name for drinks with no recorded recipe.'],
    9: ['hard', 'Unblocked drinks', 'The blocklist has a missing drink name. Return drink_name for every drink except those explicitly named on the blocklist.'],
    10: ['medium', 'Above Italian prices'],
    11: ['medium', 'Drinks cheaper than a tea'],
    12: ['medium', 'Inside the tea price range'],
    13: ['hard', 'Icelandic price comparison', 'Return drink_name for drinks more expensive than every drink from Iceland. A drink qualifies if no Icelandic drink costs as much or more, even when Iceland has no drinks.'],
    14: ['hard', 'Countries above the menu average'],
    15: ['hard', 'Average recipe size'],
    16: ['hard', 'Recipes with the most ingredients'],
    17: ['medium', 'Countries with tea and coffee'],
    18: ['medium', 'Latte to mocha prices'],
    19: ['hard', 'Milk coffees above tea prices'],
    20: ['exam', 'Premium dairy drinks abroad', 'Find drinks containing dairy that cost more than every tea. Exclude the country of flat white. Return drink_name and price once per drink. Sort by price descending, then drink_name ascending.']
  },
  lecture10: {
    1: ['easy', 'Italian menu average'],
    2: ['easy', 'Mocha recipe size'],
    3: ['medium', 'Recipe lines per drink', 'Return drink_name and the number of recipe lines as line_count for every drink. Include zero for drinks without recipes.'],
    4: ['medium', 'Drinks and local prices'],
    5: ['medium', 'Drinks with recipes', 'Return drink_name once per drink with at least one recipe line.'],
    6: ['hard', 'Drinks above local prices'],
    7: ['medium', 'Unused ingredients', 'Return ingredient for each ingredient that no drink uses.'],
    8: ['medium', 'Recipes containing dairy', 'Return drink_name once for each drink whose recipe includes a dairy ingredient.'],
    9: ['hard', 'Recipes without milk'],
    10: ['medium', 'Drinks sharing a price'],
    11: ['hard', 'Country price leaders'],
    12: ['hard', 'Largest ingredient quantities'],
    13: ['hard', 'Category price leaders', 'Return category and drink_name for the most expensive drinks in each category. Include every tie.'],
    14: ['medium', 'Country prices beside each drink', 'For every drink, return drink_name, country and local_mean, the unrounded average price of all drinks from that country.'],
    15: ['medium', 'Recipe availability', 'Return drink_name and status for every drink. Set status to “listed” for drinks with a recipe and “missing” for the rest.'],
    16: ['hard', 'Local price bands'],
    17: ['hard', 'Coffee recipes per ingredient', 'For every ingredient, return ingredient and the number of coffee drinks using it as coffee_count. Include ingredients used in zero coffees.'],
    18: ['exam', 'The complete dairy range', 'Return drink_name for drinks containing every dairy ingredient in the inventory.'],
    19: ['exam', 'Largest quantities in coffee'],
    20: ['exam', 'Most generous coffee recipes']
  }
}

export function mixedInfo(setId, id) {
  const entry = catalog[setId]?.[id]
  if (!Array.isArray(entry)) return
  const [level, title, question] = entry
  return {level, title, question}
}

export const levels = {all: 'All levels', easy: 'Easy', medium: 'Medium', hard: 'Hard', exam: 'Exam'}

// Different lessons sometimes ask for the same result using different techniques.
const variants = [
  ['ed10:3', 'ed10:4'], ['lecture08:7', 'lecture09:7', 'lecture10:8'],
  ['lecture08:10', 'lecture10:3'], ['lecture08:11', 'lecture10:7'],
  ['lecture08:13', 'fluency:28'], ['edbonus:3', 'edbonus:4'], ['edbonus:6', 'edbonus:7']
]
const family = new Map(variants.flatMap((ids, i) => ids.map(id => [id, i])))

export function makeBank(sets) {
  const bank = new Map()
  for (const set of sets) for (const q of set.questions) {
    if (!q.id) continue
    const key = set.id + ':' + q.id
    const info = mixedInfo(set.id, q.id)
    bank.set(key, {key, set, q, level: info.level, title: info.title, question: info.question || q.question})
  }
  return bank
}

// Draw without replacement. Prefer a different source and keep near-duplicates apart.
export function shuffle(keys, previous = [], random = Math.random) {
  const pool = [...keys], order = [], recent = previous.slice(-8)
  while (pool.length) {
    const last = recent.at(-1)
    const available = pool.filter(k => k !== last && (!family.has(k) || !recent.some(r => family.get(r) === family.get(k))))
    const other = available.filter(k => k.split(':')[0] !== last?.split(':')[0])
    const choices = other.length ? other : available.length ? available : pool
    const key = choices[Math.floor(random() * choices.length)]
    order.push(key)
    pool.splice(pool.indexOf(key), 1)
    recent.push(key)
    if (recent.length > 8) recent.shift()
  }
  return order
}

export function deckFor(bank, level, saved, nextLap = false) {
  const keys = [...bank.values()].filter(c => level === 'all' || c.level === level).map(c => c.key)
  if (!keys.length) throw new Error('No questions at this level.')
  const order = saved?.order
  const valid = saved?.level === level && Array.isArray(order) && order.length === keys.length &&
    new Set(order).size === keys.length && keys.every(k => order.includes(k)) &&
    Number.isInteger(saved.index) && saved.index >= 0 && saved.index < keys.length
  if (valid && !nextLap) return saved
  return {level, order: shuffle(keys, valid ? order : []), index: 0, lap: (saved?.lap || 0) + 1, marks: {}}
}

export function reshuffle(deck) {
  // Only shuffle from here forward. Already visited questions and their drafts stay accessible.
  const {index, order} = deck
  const rest = order.slice(index)
  if (rest.length < 2) return deck
  const head = order.slice(0, index)
  const tail = shuffle(rest.slice(1), head)
  tail.splice(1 + Math.floor(Math.random() * tail.length), 0, rest[0])
  return {...deck, order: [...head, ...tail]}
}

