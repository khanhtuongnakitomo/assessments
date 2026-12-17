// Each image belongs to a database and a set of tables, independent of deck order.
const database = {
  ed07: 'hospital', ed08: 'hospital', ed09: 'hospital', ed10: 'hospital',
  edfurniture: 'pvfc', edclass: 'classroom', edbonus: 'pvfc', lecture07: 'menu', lecture08: 'cafe', lecture09: 'cafe',
  lecture10: 'cafe', fluency: 'fluency', cinema: 'cinema',
}

export function imageName(set, question) {
  const db = database[set.id]
  if (!db || (question.id && !question.uses?.length)) throw new Error('Missing ERD for ' + set.id + '/' + question.id)
  const focus = [...(question.uses || [])].sort().join('-') || 'all'
  return db + '--' + focus + '.png'
}
