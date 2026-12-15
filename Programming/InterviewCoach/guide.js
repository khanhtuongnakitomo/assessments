'use strict';
const traces=[
  {
    title:'Part A',name:'Trace a console command',
    intro:'Assume a course exists and the marker sends `find Q9` through standard input. Follow the call from the scanner to the printed result.',
    steps:[
      ['Read the input','App.java',47,55,'The loop reads one whole line. `continue` would skip an empty line. Here `executeCommand` receives `find Q9`.'],
      ['Choose a handler','App.java',354,360,'The command has two words. `words[0]` is `find`, so the switch takes this branch. It passes `words[1]`, the ID `Q9`, to `printQuestion`.'],
      ['Ask the model','App.java',491,498,'`printQuestion` asks the bank to look up the ID. Pause here. Execution moves into `lookup` and returns with either a question reference or `null`.'],
      ['Search the list','QuestionBank.java',54,61,'The enhanced `for` loop visits each stored MCQ until one matches. The first `return` ends the method immediately. With no match, the loop ends and the last `return` supplies `null`.'],
      ['Compare the ID','McqQuestion.java',31,33,'Each question checks its own ID with `equals`. Two different String objects can hold the same text, so an identity comparison with `==` could miss a match.'],
      ['Print the result','App.java',491,498,'The sample has Q1 and Q2 but no Q9. The caller receives `null` and prints `NOT FOUND`. For Q1 it would call `toDetailLine()` instead. The bank itself never prints.']
    ],lesson:'part-a-flow'
  },
  {
    title:'Part B',name:'Trace Remove through MVC',
    intro:'Start with all six questions loaded and the filter clear. Select `design.isa.1.0100`. Which objects change when you press Remove?',
    steps:[
      ['View · main.fxml','view/main.fxml',48,53,'The view describes the button. `fx:id` connects it to the controller field. `onAction` identifies the controller method JavaFX calls when you press it.'],
      ['Controller · selection','controller/MainController.java',58,64,'When the selected row changes, a listener sends the new question to `showQuestion`. A separate binding disables Remove when the selection is null.'],
      ['Controller · action','controller/MainController.java',110,118,'The controller reads the selected object and checks for null. For our row it passes only the ID into `bank.removeQuestion`. The method call inside `showStatus` must finish first.'],
      ['Model · removal','model/QuestionBank.java',149,156,'The bank searches by ID. If it finds the question it removes that object from its list and returns `OK`. No method removes the topic or CLO.'],
      ['Model · observation','model/QuestionBank.java',14,20,'The list is observable. The bank owns it and can change it. A read-only view still reports changes to listeners.'],
      ['View · refresh','controller/MainController.java',75,80,'The controller connected this table at startup. Its `FilteredList` forwards changes from the source. Five rows remain and the controller displays `OK`. No second file load or manual table refresh is required.']
    ],lesson:'fx-selection'
  }
];
let guideMode='Part A',step=0;
const guideSnippet=()=>{
  const trace=traces.find(t=>t.title===guideMode);
  const [,rel,start,end]=trace.steps[step];
  return {file:(guideMode==='Part A'?'Part A/':'Part B/questionbank/')+rel,start,end};
};
function guide(top=true){
  const glossary=guideMode==='Glossary';
  const trace=traces.find(t=>t.title===guideMode);
  const heading=glossary?'Java glossary':trace.name;
  let main;
  if(glossary){
    main=`<input id="searchTerms" type="search" placeholder="Search a symbol, keyword, or concept…" aria-label="Search glossary">
      <div class="definitions" id="matches"></div>`;
  }else{
    const [name,,,,body]=trace.steps[step];
    main=`<div class="split explore">
      <section class="card panel"><div class="kicker">Step ${step+1} of ${trace.steps.length}</div>
      <h2>${esc(name)}</h2><p>${fmt(body)}</p>
      <div class="actions">${button('step:'+(step-1),'Back','bare','back',step===0?'disabled':'')}
      ${step+1===trace.steps.length?forward('lesson:'+trace.lesson,'Study this lesson'):forward('step:'+(step+1),'Next step')}</div></section>
      <section>${source(guideSnippet(),false,true)}${tipFor(guideSnippet())}</section></div>
      <section class="card panel route"><h2>Jump to a step</h2>
      ${trace.steps.map(([name],i)=>button('step:'+i,pad(i+1)+' &nbsp; '+esc(name),'jump '+(step===i?'active':''))).join('')}</section>`;
  }
  paint(`<div class="kicker">Code guide</div><h1>${heading}</h1>
    <p class="intro">${glossary?'Explore '+Object.keys(TERMS).length+' Java and JavaFX terms with examples from QuestionBank.':fmt(trace.intro)}</p>
    ${tabs(['Part A','Part B','Glossary'],guideMode,'guideMode')}${main}`,top);
  if(glossary)searchTerms('');
}
const tipFor=q=>q.file.endsWith('.java')?`<div class="row tip">${icon('pointer')}<span>Select an underlined word or symbol for a definition and example.</span></div>`:'';
function searchTerms(query){
  const s=query.toLowerCase().trim();
  const results=Object.keys(TERMS).filter(k=>[k,...TERMS[k]].some(v=>v.toLowerCase().includes(s)))
    .sort((a,b)=>Number(b.toLowerCase()===s)-Number(a.toLowerCase()===s)||Number(b.toLowerCase().startsWith(s))-Number(a.toLowerCase().startsWith(s))||a.localeCompare(b));
  $('#matches').innerHTML=results.map(k=>button('term:'+encodeURIComponent(k),`<code>${esc(k)}</code><span class="grow">${esc(TERMS[k][0])}</span>${icon('next',15)}`,'definition card')).join('')||'<p>No matching term. Try a shorter word.</p>';
}
function define(key){
  const [label,body,example]=TERMS[key];
  dialog(`<code>${esc(key)}</code>`,`<h2>${esc(label)}</h2><p>${fmt(body)}</p><h3>In QuestionBank</h3><p>${fmt(example)}</p>`);
}
document.addEventListener('input',e=>{if(e.target.id==='searchTerms')searchTerms(e.target.value);});
