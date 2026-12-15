'use strict';
const tracks=['Java','Part A','Part B'];
const glyphs=['cube','code','search','layers','console','text','shield','link','window','split','filter','pointer','plus','file','target'];
const colorOf=t=>['green','blue','violet'][tracks.indexOf(t)];
const lessons=COACH;
const questions=[];
lessons.forEach((l,i)=>{
  l.n=i+1;
  l.items=[...l.questions,...l.oral].map((q,j)=>({
    track:l.track,file:l.file,start:l.start,end:l.end,...q,id:l.id+'-'+j,lesson:l.id,title:l.title
  }));
  questions.push(...l.items);
});
const objectives=questions.filter(q=>!q.criteria);
const oral=questions.filter(q=>q.criteria);
for(const [type,items] of Object.entries(LABS)){
  items.forEach((q,i)=>Object.assign(q,{id:type+'-'+i,title:type==='gaps'?'Complete the code':'Demo rehearsal'}));
  questions.push(...items);
}

const key='java-coach-48024-v1';
let saved={scores:{},done:{},history:[]},storage=true;
try { Object.assign(saved,JSON.parse(localStorage.getItem(key))); }
catch { storage=false; }
function save(){
  try {localStorage.setItem(key,JSON.stringify(saved));}
  catch {storage=false;announce('Storage unavailable. Scores will last until you close this page.');}
}
function score(q,fraction){
  const prev=saved.scores[q.id]||{count:0,total:0};
  saved.scores[q.id]={count:prev.count+1,total:prev.total+fraction,last:fraction};
  save();
}
function stats(items){
  const s=items.map(q=>saved.scores[q.id]).filter(Boolean);
  const count=s.reduce((a,b)=>a+b.count,0);
  return {count,avg:count?percent(s.reduce((a,b)=>a+b.total,0)/count):'—',unique:s.length};
}
const weak=()=>questions.filter(q=>saved.scores[q.id]?.last<.8);
const done=()=>lessons.filter(l=>saved.done[l.id]).length;
const nextLesson=()=>lessons.find(l=>!saved.done[l.id]);
const getLesson=id=>lessons.find(l=>l.id===id);
function shuffled(items){
  const out=[...items];
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
function mix(pool,n,track='All'){
  // Cover all three tracks in a mixed session before repeating one.
  const grouped=shuffled(tracks.filter(t=>track==='All'||t===track)).map(t=>
    shuffled(pool.filter(q=>q.track===t)).sort((a,b)=>(saved.scores[a.id]?.count||0)-(saved.scores[b.id]?.count||0)));
  const out=[];
  while(out.length<n && grouped.some(g=>g.length)) {
    for(const g of grouped) if(g.length && out.length<n) out.push(g.shift());
  }
  return out;
}

let page='home',filter='All',focusTrack='All',minutes=5,lesson,run,timer;
const nav=[['home','Lessons','book'],['guide','Code guide','code'],['practice','Practice','quiz'],['mock','Mock interview','mic'],['progress','Progress','stats']];
function header(){
  document.documentElement.classList.toggle('dark',!!saved.dark);
  $('#bar').innerHTML=button('home','<img src="cup.svg" alt="">Java Coach','brand bare')+
    '<nav>'+nav.map(([id,label,ic])=>button(id,label,'nav '+(page===id?'active':''),ic,page===id?'aria-current="page"':'')).join('')+'</nav>'+
    `<div class="row tools">${small('theme',saved.dark?'sun':'moon',saved.dark?'Light mode':'Dark mode')}${small('help','help','How it works')}</div>`;
}
function paint(html,top=true) {
  header();
  app.innerHTML=html;
  if(!storage)app.insertAdjacentHTML('afterbegin','<p class="warn">Browser storage is unavailable. Scores only last in this tab.</p>');
  if(top) {window.scrollTo(0,0);app.focus({preventScroll:true});}
  document.title=(app.querySelector('h1')?.textContent||'QuestionBank')+' · Java Coach';
}
function tabs(options,selected,action){
  return `<div class="tabs">${options.map(t=>button(action+':'+t,t,'tab '+(selected===t?'chosen':''),'',`aria-pressed="${t===selected}"`)).join('')}</div>`;
}
function lessonRow(l){
  const finished=!!saved.done[l.id];
  const seen=stats(l.items).unique;
  return button('lesson:'+l.id,`${badge(glyphs[l.n-1],colorOf(l.track))}
  <span class="grow"><b>${esc(l.title)}</b><span class="sub">Lesson ${pad(l.n)} <i>·</i> ${l.track} <i>·</i> ${l.items.length} questions</span></span>
  ${finished?'<span class="complete">'+icon('check',16)+' Completed</span>':seen?'<span class="muted">'+seen+'/'+l.items.length+' tried</span>':''}${icon('next')}`,'lesson card');
}
function progressCard(){
  const count=done(),toReview=weak().length;
  return `<aside class="card summary">
  <div class="spread"><h2>Your progress</h2>${button('progress','Details '+icon('right',16),'link')}</div>
  <div class="row unit">${ring(count/lessons.length,percent(count/lessons.length))}<div><strong>${count} <span>/ ${lessons.length}</span></strong><p class="muted">Lessons completed</p></div></div>
  <div class="spread ruled">${icon('target')}<span class="grow">Quiz accuracy</span><b>${stats(questions.filter(q=>!q.criteria)).avg}</b></div>
  <div class="spread">${icon('replay')}<span class="grow">To review</span><b>${plural(toReview,'question')}</b></div>
  ${toReview?button('review','Review mistakes','secondary block','replay'):''}</aside>`;
}
function home(top=true) {
  const next=nextLesson();
  paint(`<section class="hero">
    <div class="hero-copy"><div class="eyebrow"><span></span>48024 &nbsp; / &nbsp; Programming 2</div>
    <h1>QuestionBank interview prep</h1>
    <p>Learn your Java code, test your understanding, and practice out loud.</p>
    <div class="actions">${forward('lesson:'+(next||lessons[0]).id,!next?'Revisit lessons':done()?'Continue learning':'Start learning')}${button('quick','Quick quiz','secondary','quiz')}${hosted?button('ai-practice','AI practice','secondary','target'):''}</div></div>
    <img src="study.svg" alt=""></section>
    <div class="layout">
    <section><div class="spread planhead"><h2>Study plan</h2>${tabs(['All',...tracks],filter,'filter')}</div>
    <div class="stack">${lessons.filter(l=>filter==='All'||l.track===filter).map(lessonRow).join('')}</div></section>
    <div class="stack side">${progressCard()}
    <aside class="card mockcard"><div class="row">${badge('mic','violet')}<h2>Mock interview</h2></div>
    <p>Practice explaining your code in 5, 7, or 10 minutes.</p>
    ${button('mock','Set up interview '+icon('right',17),'link')}</aside>
    ${adaptiveCard()}${coachCard()}
    <p class="footnote">Based on your QuestionBank source and <a href="../Specification-task/docs/assignment-spec-en.pdf#page=2" target="_blank" rel="noopener">spec v1.1</a>. Part B is provisional.</p></div>
    </div>`,top);
}
function openLesson(id){
  lesson=getLesson(id);
  page='home';
  const l=lesson;
  paint(`${button('home','Study plan','bare back','back')}
    <div class="kicker">${l.track} &nbsp; / &nbsp; Lesson ${pad(l.n)}</div>
    <h1>${esc(l.title)}</h1><p class="intro">${fmt(l.intro)}</p>
    <div class="split"><div class="sticky">${source(l,false,true)}${tipFor(l)}
    <div class="row tip">${icon('mic')}<span>Say what changes, why it matters, and what would happen if you changed a line.</span></div>
    </div><section class="card panel"><h2>Read the code</h2>${l.points.map(([term,body],i)=>`<div class="point"><span>${i+1}</span><div><h3>${fmt(term)}</h3><p>${fmt(body)}</p></div></div>`).join('')}
    <div class="actions">${forward('guided','Start practice')}<small>${l.questions.length} graded · ${l.oral.length} spoken</small></div>
    </section></div>`);
}
function practice(top=true){
  const card=(act,name,color,title,body,label,disabled=false)=>`<article class="panel card mode">${badge(name,color)}
    <h2>${title}</h2><p>${body}</p>${button(act,label+icon('right',17),'link','',disabled?'disabled':'')}</article>`;
  paint(`<div class="kicker">Practice</div><h1>What do you want to work on?</h1>
    <p class="intro">Try unseen questions first, get feedback after each answer, then revisit anything you missed.</p>
    <div class="row wrap"><b>Practice topic</b>${tabs(['All',...tracks],focusTrack,'focus')}</div>
    <section class="modes">${card('quick','quiz','green','Quick quiz','Five questions on your code. Choose an answer or predict the exact result.','Start quiz')}
    ${card('gaps','code','blue','Complete the code',`Restore a missing Java token or expression in ${focusTrack==='All'?'five':'four'} excerpts from your project.`,'Fill the gaps')}
    ${card('speak','mic','violet','Explain out loud','Three untimed questions. Compare your answer with a sample and grade the ideas you covered.','Start speaking')}</section>
    <h2>Focused practice</h2><section class="modes">
    ${card('review','replay','orange','Review mistakes',weak().length?plural(weak().length,'question')+' to revisit across all topics. Score 80% or more on each to clear it.':'When you miss a question in any topic, it will appear here.','Review all topics',!weak().length)}
    ${card('demo','window','blue','Part B demo','Rehearse section 4.5 in order with the supplied file. Predict the outcomes of the provisional JavaFX demo.','Start rehearsal')}
    ${card('mock','time','violet','Mock interview','Test yourself with a timer. See sample answers and score yourself at the end.','Set up interview')}</section>`,top);
}
const sizes={5:3,7:4,10:5};
function mock(top=true){
  paint(`<div class="kicker">Mock interview</div><h1>Practice under pressure</h1>
    <p class="intro">You’ll get one code excerpt at a time. Explain each answer as if your professor were listening.</p>
    <div class="layout"><section class="panel card"><h2>Choose your time limit</h2>
    <div class="lengths">${Object.entries(sizes).map(([m,n])=>button('length:'+m,`<b>${m} min</b><small>${n} questions</small>`,'length '+(+m===minutes?'chosen':''),'',`aria-pressed="${+m===minutes}"`)).join('')}</div>
    <h3>Topic</h3>${tabs(['All',...tracks],focusTrack,'focus')}
    <p class="note">${focusTrack==='All'?'A mix of Java, Part A, and Part B.':'Only questions from '+focusTrack+'.'} The timer runs for the whole interview. When it ends, your current answer counts and any remaining prompts score zero.</p>
    ${forward('begin','Start '+minutes+'-minute interview')}</section>
    <aside class="card panel"><div class="row">${badge('mic','violet')}<h2>How to answer</h2></div><p>Speak out loud. You can also type notes or record yourself for playback.</p><p>After the last prompt, compare your answer against each checklist. You mark what you covered.</p><small>Audio stays in this session. There is no automatic speech grading.</small></aside></div>`,top);
}
function progress(){
  const written=stats(questions.filter(q=>!q.criteria)),spoken=stats(oral);
  paint(`<div class="kicker">Progress</div><h1>Your practice record</h1>
  <p class="intro">${storage?'Saved in this browser on this device.':'Available for this tab only.'} Accuracy includes repeat attempts. You confirm spoken scores, with optional AI suggestions for typed answers.</p>
  <div class="layout"><div class="stack side"><section class="card panel"><h2>Lesson coverage</h2>
  ${tracks.map(t=>{
    const group=lessons.filter(l=>l.track===t),n=group.filter(l=>saved.done[l.id]).length;
    return `<div class="coverage"><div class="spread"><b>${t}</b><small>${n} / ${group.length} lessons</small></div>${bar(n/group.length,colorOf(t))}</div>`;
  }).join('')}</section>
  <section class="card panel"><h2>Needs review</h2>
  ${weak().length?weak().map(q=>`<div class="history"><span><small>${q.track} · ${esc(q.title)}</small><br>${fmt(q.prompt)}</span>${button('single:'+q.id,'Retry','link')}</div>`).join(''):'<p>Any missed question will appear here for another attempt.</p>'}</section>
  <section class="card panel"><h2>Recent sessions</h2>
  ${saved.history.map(h=>`<div class="history"><div><b>${esc(h.label)}</b><br><small>${new Date(h.date).toLocaleString()} · ${plural(h.n,'question')}</small></div><b>${percent(h.score)}</b></div>`).join('')||'<p>Finish your first session to see its score here.</p>'}</section></div>
  <div class="stack side">${progressCard()}${adaptiveCard()}${coachCard()}${transferControls()}<aside class="card panel"><h2>Practice totals</h2><p>${written.count} auto-graded answers</p><p>${spoken.count} spoken attempts</p><p>Spoken average &nbsp; <b>${spoken.avg}</b></p>${button('practice','Choose practice','secondary','quiz')}</aside></div></div>`);
}

const current=()=>run.items[run.index];
const finalItem=()=>run.index===run.items.length-1;
function start(items,label,options={}) {
  dispose();
  run={items,label,index:0,phase:'answer',results:[],notes:[],clips:[],...options};
  if(run.timed){
    run.deadline=Date.now()+minutes*60000;
    timer=setInterval(tick,250);
  }
  ask();
}
function tick(){
  if(!run?.deadline||run.phase!=='answer')return;
  const secs=Math.max(0,Math.ceil((run.deadline-Date.now())/1000));
  const el=$('#timer');
  if(el){
    el.textContent=pad(Math.floor(secs/60))+':'+pad(secs%60);
    el.classList.toggle('urgent',secs<=30);
  }
  if(!secs) {
    run.expired=true;
    modal.close();
    endTurn();
  }
}
function stage(body){
  const r=run,q=current();
  const marking=r.phase==='mark';
  const counter=r.timed && marking?'Score answer':'Question';
  paint(`<div class="spread sessionhead">${button('leave','Exit session','bare back','back')}
  <b>${esc(r.label)}</b>${r.timed&&!marking?`<div class="row clock">${icon('time')}<span id="timer"></span></div>`:`<span>${counter} ${r.index+1} of ${r.items.length}</span>`}</div>
  ${bar((r.index+(r.phase==='feedback'?1:0))/r.items.length)}
  <div class="kicker">${q.track} &nbsp; / &nbsp; ${q.gap?'Complete line '+q.line:q.criteria?'Spoken answer':q.accept?'Short answer':'Choose one'}${r.timed&&!marking?' · '+(r.index+1)+' of '+r.items.length:''}</div>
  <h1 class="prompt">${fmt(q.prompt)}</h1>
  <div class="split"><div class="sticky">${source(q)}</div><section class="panel card answer" id="answer">${body}</section></div>`);
  if(r.timed&&!marking)tick();
}
function ask(){
  const q=current();
  run.phase='answer';
  if(q.criteria){
    stage(`<div class="row"><span class="badge violet">${icon('mic',23)}</span><h2>${run.typed?'Explain this code':'Answer out loud'}</h2></div>
      <p>${run.typed?'Say your answer, then type it below. Choose Compare answer, then Get AI feedback if you want a paid review.':'Describe what happens and explain why. Use a concrete example.'}</p>
      <div id="recorder"></div><label class="field">${run.typed?'Your explanation':'Your answer (optional)'}
      <textarea id="notes" maxlength="4000" placeholder="Type your answer or jot down key points…"></textarea></label>
      <small>Notes and audio last for this session. ${hosted?'Type your explanation for optional AI feedback during scoring. Audio is never uploaded.':'Open Start Java Coach.cmd for optional AI feedback.'}</small>
      <div class="actions">${forward('endturn',run.timed?(finalItem()?'Finish interview':'Next question'):'Compare answer')}${button('skip','Skip','bare')}</div>`);
    recorderUI();
    return;
  }
  run.order=q.choices?shuffled(q.choices.map((_,i)=>i)):[];
  stage(`<form id="question"><fieldset><legend>${q.choices?'Choose your answer':q.gap?'Fill in the blank':'Your answer'}</legend>
    ${q.choices?run.order.map((n,i)=>`<label class="option"><input type="radio" required name="choice" value="${n}"><span>${String.fromCharCode(65+i)}</span><div>${fmt(q.choices[n])}</div></label>`).join(''):
      `<input id="textAnswer" maxlength="4000" name="text" type="text" aria-label="Your answer" required autocomplete="off" spellcheck="false" placeholder="Type here…"><small>Case-sensitive. Keep spaces inside the answer.</small>`}
    </fieldset><div class="actions"><button class="primary">Check answer ${icon('check')}</button>${button('skip','Skip','bare','','type="button"')}</div></form>`);
}
function commit(fraction,answer,skipped=false) {
  const q=current();
  run.results[run.index]={fraction,answer,skipped};
  score(q,fraction);
}
function check(skipped=false){
  const q=current();
  const form=new FormData($('#question'));
  const val=skipped?'':q.choices?Number(form.get('choice')):form.get('text').trim();
  if(!skipped && val===''){ $('#textAnswer').focus();return; }
  const right=!skipped && (q.choices?val===q.answer:q.accept.includes(val));
  const answer=skipped?'Skipped':q.choices?q.choices[val]:val;
  commit(+right,answer,skipped);
  run.phase='feedback';
  const correct=q.choices?fmt(q.choices[q.answer]):'<code>'+esc(q.accept[0])+'</code>';
  const feedback=`<div class="result ${right?'pass':'miss'}" role="status">
    <div class="row">${icon(right?'check':'replay')}<h2>${right?'Correct':skipped?'Skipped':'Not quite'}</h2></div>
    ${!right&&!skipped?`<p>Your answer &nbsp; ${q.choices?fmt(answer):'<code>'+esc(answer)+'</code>'}</p>`:''}
    <p><b>${right?'Answer':'Correct answer'}</b> &nbsp; ${correct}</p></div>
    <h3>Why it works</h3><p>${fmt(q.why)}</p>
    ${!right?'<small>Added to your review queue.</small>':''}
    ${skipped?'':coachSlot(answer)}
    <div class="actions">${forward('next',finalItem()?'See results':'Next question')}</div>`;
  $('#answer').innerHTML=feedback;
  $('#answer [data-act="next"]').focus({preventScroll:true});
  $('#answer').scrollIntoView({block:'nearest'});
}
function advance(){
  if(finalItem()) return finish();
  run.index++;
  if(run.timed && run.phase==='mark')mark();
  else ask();
}
function endTurn(skip=false){
  if(run.phase!=='answer')return;
  const r=run;
  r.phase='saving';
  const i=r.index;
  stopMic();
  r.notes[i]={text:$('#notes').value.trim(),skip};
  if(r.timed){
    if(!r.expired && !finalItem()){
      r.index++;
      ask();
      return;
    }
    clearInterval(timer);
    r.index=0;
  }
  mark();
}
function mark(){
  run.phase='mark';
  const r=run,q=current(),note=r.notes[r.index],missed=!note||note.skip;
  stage(`${r.expired&&r.index===0?'<p class="warn">Time is up. Score your interview below.</p>':''}
  ${missed?'<p class="warn">Skipped · 0 points</p>':''}
  ${note?.text?`<div class="note"><b>Your answer</b><p class="preserve">${esc(note.text)}</p></div>`:''}
  <div id="playback">${audioTag()}</div>
  ${missed?'':coachSlot(note?.text)}
  <h2>Sample answer</h2><p>${fmt(q.sample)}</p>
  ${missed?'':`<h3>Which points did you explain?</h3><small>Count only ideas you covered before seeing the answer.</small>`}
  <div class="rubric">${q.criteria.map(c=>`<label><input type="checkbox" ${missed?'disabled':''}><span>${fmt(c)}</span></label>`).join('')}</div>
  <div class="actions">${forward('grade',finalItem()?'See results':r.timed?'Score next answer':'Save & continue')}
  <b id="selfscore">0 / ${q.criteria.length} points</b></div>`);
}
const selected=()=>[...document.querySelectorAll('.rubric input')].map(c=>c.checked);
function grade(){
  const marks=selected(),note=run.notes[run.index];
  commit(marks.filter(Boolean).length/marks.length,marks,!note||note.skip);
  advance();
}
function finish(){
  const r=run;
  r.phase='done';
  const avg=r.results.reduce((s,x)=>s+x.fraction,0)/r.items.length;
  saved.history.unshift({label:r.label,score:avg,date:Date.now(),n:r.items.length});
  saved.history.length=Math.min(30,saved.history.length);
  if(r.lesson)saved.done[r.lesson]=true;
  save();
  const missed=r.items.filter((_,i)=>r.results[i].fraction<.8);
  const revisit=missed.find(q=>q.lesson)?.lesson;
  const next=r.lesson && (lessons[getLesson(r.lesson).n]||nextLesson());
  const tally=spoken=>{
    const rs=r.results.filter((_,i)=>!!r.items[i].criteria===spoken);
    if(!rs.length)return '';
    return `<div class="spread"><span>${spoken?(r.notes.some(n=>n?.assisted)?'AI-assisted spoken':'Spoken · self-assessed'):'Auto-graded'}</span><b>${spoken?percent(rs.reduce((s,x)=>s+x.fraction,0)/rs.length):rs.filter(x=>x.fraction===1).length+' / '+rs.length}</b></div>`;
  };
  paint(`<div class="kicker">${esc(r.label)}</div><h1>${r.lesson?'Lesson complete':'Session complete'}</h1>
    <div class="layout"><section class="card panel"><h2>Answer review</h2>
    <p>Expand a question to see the code and explanation.</p>
    ${r.items.map((q,i)=>{
      const result=r.results[i];
      return `<details><summary><span class="grow">${fmt(q.prompt)}</span><span class="${result.fraction>=.8?'good':'low'}">${result.skipped?'Skipped':percent(result.fraction)}</span></summary>
        ${source(q)}
        ${q.criteria?`${r.notes[i]?.text?'<p class="preserve">'+esc(r.notes[i].text)+'</p>':''}${audioTag(i)}
          <p>${fmt(q.sample)}</p>${q.criteria.map((c,j)=>`<p class="row">${icon(result.answer[j]?'check':'close',16)}${fmt(c)}</p>`).join('')}`:
          `<p>Your answer &nbsp; ${q.choices?fmt(result.answer):esc(result.answer)}</p><p>Correct &nbsp; ${q.choices?fmt(q.choices[q.answer]):esc(q.accept[0])}</p><p>${fmt(q.why)}</p>`}
        <div class="ai-recap" id="recap${i}">${r.feedback?.[i]?feedbackCard(q,r.feedback[i]):''}</div>
      </details>`;
    }).join('')}</section>
    <aside class="card panel scorebox"><div class="row">${ring(avg,percent(avg))}<h2>Overall score</h2></div>
    ${tally(false)}${tally(true)}
    <small>Each question counts equally. ${missed.length?plural(missed.length,'question')+' to revisit.':'All questions at 80% or better.'}</small>
    ${missed.length?button('retry','Retry missed questions','primary','replay'):''}
    ${revisit?button('lesson:'+revisit,'Revisit '+getLesson(revisit).title,'link','book'):''}
    ${next?forward('lesson:'+next.id,'Next lesson'):button('practice','More practice','secondary','quiz')}
    ${r.items.some(q=>q.criteria)?button('copy','Copy for coaching','secondary','copy'):''}
    ${button('home','Study plan','link','book')}</aside></div>`);
  app.querySelectorAll('details [data-act=source]').forEach((b,i)=>b.dataset.act='source:'+i);
}
async function copyAnswers(){
  const r=run;
  const text=['Coach me for a Java oral exam. Grade each response I typed below out of 5 for correctness, reasoning and clarity. Point out concrete omissions and ask one follow-up at a time. If I gave no typed answer, ask me that question before grading.'];
  r.items.forEach((q,i)=>{
    if(q.criteria)text.push(q.prompt.replaceAll('\x60','')+'\n'+q.file+'\n'+SOURCES[q.file].slice(q.start-1,q.end).join('\n')+'\nMy answer: '+(r.notes[i]?.text||'(no typed answer)'));
  });
  const body=text.join('\n\n');
  try {await navigator.clipboard.writeText(body);announce('Copied code, prompts and notes. Paste them into your coaching chat.');}
  catch {dialog('Copy for coaching',`<p>Copy the selected text into your coaching chat.</p><textarea readonly>${esc(body)}</textarea>`);modal.querySelector('textarea').select();}
}


// The microphone is opt-in. A late permission response cannot start a new turn.
let recording,requestId=0;
function audioTag(i=run.index) {
  return run.clips[i]?`<audio controls src="${run.clips[i]}"></audio>`:'';
}
function recorderUI(){
  const el=$('#recorder');
  if(!el)return;
  const enabled=navigator.mediaDevices?.getUserMedia && window.MediaRecorder;
  el.innerHTML=recording?button('stop','Stop recording','secondary low','stop'):
    audioTag()+(enabled?button('record',run.clips[run.index]?'Record again':'Record answer','secondary','mic'):'<small>Recording unavailable in this browser. Speak or type your answer.</small>');
}
function stopMic(){
  requestId++;
  if(!recording)return;
  const {rec,stream}=recording;
  recording=null;
  if(rec.state!=='inactive')rec.stop();
  stream.getTracks().forEach(track=>track.stop());
}
async function record(){
  if(recording||run.phase!=='answer')return;
  const id=++requestId,r=run,i=r.index;
  $('#recorder').innerHTML='<small>Waiting for microphone permission…</small>';
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(requestId!==id||r!==run||r.index!==i||r.phase!=='answer'){
      stream.getTracks().forEach(t=>t.stop());return;
    }
    const rec=new MediaRecorder(stream),chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    rec.onstop=()=>{
      if(recording?.rec===rec)stopMic();
      if(r!==run)return;
      if(chunks.length){
        if(r.clips[i])URL.revokeObjectURL(r.clips[i]);
        r.clips[i]=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));
      }
      if(r.index===i){
        if($('#playback'))$('#playback').innerHTML=audioTag();
        recorderUI();
      }
    };
    rec.start();
    recording={rec,stream};
    recorderUI();
  }catch{
    stream?.getTracks().forEach(t=>t.stop());
    if(requestId===id){
      recorderUI();
      announce('Microphone unavailable. Speak aloud or type your answer.');
    }
  }
}
function dispose(){
  clearInterval(timer);
  stopMic();
  run?.clips.forEach(url=>URL.revokeObjectURL(url));
  run=null;
}
function go(id){
  dispose();
  page=id;
  ({home,guide,practice,mock,progress})[id]();
}
function dispatch(value){
  const [action,arg]=value.split(':');
  if(action==='leave')return dispatch(page);
  if(['home','guide','practice','mock','progress','lesson'].includes(action)){
    if(run && run.phase!=='done'){
      dialog('Leave this session?',`<p>Graded answers are saved. This ends the session and discards its notes and recordings.</p>
      <div class="actions">${button('close','Keep practicing')}${button('exit:'+action,'Leave session','secondary')}</div>`);
      return;
    }
    if(action==='lesson'){dispose();return openLesson(arg);}
    return go(action);
  }
  switch(action){
    case 'close':return modal.close();
    case 'exit':modal.close();return go(arg);
    case 'ai-practice':return start(mix(oral,3,page==='home'?filter:'All'),'AI practice',{typed:true});
    case 'ai-stop':return stopLocalCoach();
    case 'ai-info':return coachInfo();
    case 'ai-review':return requestCoach();
    case 'ai-apply':return applyChecks();
    case 'adaptive':return start(adaptivePool().items,'Personalized practice');
    case 'export':return exportScores();
    case 'import':return $('#scoresFile').click();
    case 'help':return explain();
    case 'theme':saved.dark=!saved.dark;save();return header();
    case 'filter':filter=arg;return home(false);
    case 'focus':focusTrack=arg;return page==='mock'?mock(false):practice(false);
    case 'length':minutes=Number(arg);return mock(false);
    case 'source':return openSource(run?(arg===undefined?current():run.items[+arg]):page==='guide'?guideSnippet():lesson);
    case 'guideMode':guideMode=arg;step=0;return guide();
    case 'term':return define(decodeURIComponent(arg));
    case 'step':step=+arg;return guide();
    case 'guided':return start(lesson.items,lesson.title,{lesson:lesson.id});
    case 'begin':return start(mix(oral,sizes[minutes],focusTrack),minutes+'-minute interview',{timed:true});
    case 'quick':return start(mix(objectives,5,page==='home'?filter:focusTrack),'Quick quiz');
    case 'gaps':return start(mix(LABS.gaps,5,focusTrack),'Complete the code');
    case 'demo':return start(LABS.demo,'Part B demo');
    case 'speak':return start(mix(oral,3,focusTrack),'Explain out loud');
    case 'single':return start([questions.find(q=>q.id===arg)],'Retry');
    case 'review':return start(weak(),'Review mistakes');
    case 'record':return record();
    case 'stop':stopMic();return recorderUI();
    case 'endturn':if(run.typed&&!$('#notes').value.trim()){announce('Type an explanation for AI practice or choose Skip.');$('#notes').focus();return;}return endTurn();
    case 'skip':return current().criteria?endTurn(true):check(true);
    case 'grade':return grade();
    case 'next':return advance();
    case 'retry':return start(run.items.filter((q,i)=>run.results[i].fraction<.8),'Retry missed questions');
    case 'copy':return copyAnswers();
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-act]');
  if(btn&&!btn.disabled)dispatch(btn.dataset.act);
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='question' && run.phase==='answer') check();
});
document.addEventListener('change',e=>{
  if(e.target.closest('.rubric'))$('#selfscore').textContent=selected().filter(Boolean).length+' / '+current().criteria.length+' points';
});
window.addEventListener('pagehide',stopMic);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopMic();recorderUI();}
  else tick();
});
home();
refreshCoach();
