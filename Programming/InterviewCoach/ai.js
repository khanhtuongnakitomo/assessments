'use strict';
const hosted=location.protocol==='http:'&&location.hostname==='127.0.0.1';
let coachStatus,coachPending=false;
const money=x=>'$'+x.toFixed(5);
const coachStyles={simple:'Plain English',examiner:'Strict professor',deeper:'Technical detail'};
let coachStyle='simple';

function budgetLine(){
  if(!hosted)return 'Open Start Java Coach.cmd to enable AI feedback. Offline grading still works.';
  if(!coachStatus)return 'Local coach unavailable. Check that the launcher is still running.';
  const b=coachStatus.budget;
  const state=!coachStatus.configured?'Check the API key in .env. ':b.blocked?'AI spending paused. ':'';
  return state+money(b.spent)+' estimated of $100'+(b.held?' · $'+b.held.toFixed(2)+' held':'');
}
async function refreshCoach(){
  if(!hosted)return;
  try{
    const res=await fetch('/api/status',{cache:'no-store',signal:AbortSignal.timeout(3500)});
    if(!res.ok)throw new Error();
    coachStatus=await res.json();
  }catch{coachStatus=null;}
  document.querySelectorAll('.ai-budget').forEach(e=>e.textContent=budgetLine());
}
function coachCard(){
  return `<aside class="card summary"><div class="spread"><h2>AI coach</h2>${button('ai-info','How it works','link')}</div>
    <p class="coach-copy">Type your explanation, then choose AI feedback to see what you missed and try a follow-up.</p>
    <small class="ai-budget">${budgetLine()}</small>
    ${hosted?button('ai-practice','Try a spoken question','secondary block','mic'):''}</aside>`;
}
function coachInfo(){
  dialog('AI coach & spending',`<p>${hosted?'Type an answer in a spoken round, then choose <b>Compare answer</b>. In a mock interview, wait until the scoring phase. For written exercises, check your answer first.':'Start <b>Start Java Coach.cmd</b> in the InterviewCoach folder. The launcher opens the local AI version in your browser. Keep its window open while studying.'}</p>
    <h3>When you choose AI feedback</h3>
    <p>One paid request sends your typed or selected answer, its question, the relevant course code excerpt, marking guide, coaching style and attempt count to OpenAI. Audio stays on the device. Do not enter secrets or private details.</p>
    <p>The model suggests feedback and a follow-up. Check its reasoning against your code. You decide whether to apply the suggested checklist. Written scores always use the original answer key.</p>
    <h3>Local spending guard</h3><p class="ai-budget">${budgetLine()}</p>
    <p>Each review reserves $0.03 before sending. Java Coach estimates cost from reported usage at standard GPT-5.4 mini rates, including cached input at full price. Unconfirmed requests keep the reserve. The app stops when it cannot reserve another review.</p>
    <p>Only this installation’s estimated spending is tracked. This is separate from your OpenAI account balance, previous usage, taxes or other apps. Prices can change.</p>
    <small>The offline file and local server have separate browser progress. Transfer scores from Progress. No AI requests run automatically.</small>
    ${hosted?button('ai-stop','Stop local server','secondary block'):''}`);
  refreshCoach();
}
function coachSlot(answer){
  if(!hosted||!answer)return '';
  return `<section class="coach-slot" id="coachSlot" aria-live="polite">${coachForm()}</section>`;
}
function coachForm(){
  return `<div class="spread"><h3>AI feedback</h3>${button('ai-info','Cost & privacy','link')}</div>
    <small>Sends this answer, question, code excerpt, rubric, style and attempt count to OpenAI. No audio.</small>
    <div class="coach-actions"><select id="aiStyle" aria-label="Coaching style">
    ${Object.entries(coachStyles).map(([value,label])=>`<option value="${value}" ${coachStyle===value?'selected':''}>${label}</option>`).join('')}</select>
    ${button('ai-review','Get AI feedback','primary','target')}</div>
    <small>Paid · $0.03 reserved per review</small>
    <small class="ai-budget">${budgetLine()}</small>`;
}
function feedbackCard(q,data,apply=false){
  const points=data.checks.filter(Boolean).length;
  return `<div class="spread"><h3>${q.criteria?'AI score · '+points+' / '+data.checks.length:'AI explanation'}</h3><small>${money(data.cost)} est.</small></div>
    ${q.criteria?`<ul class="ai-checks">${q.criteria.map((s,i)=>`<li><span class="${data.checks[i]?'good':'low'}">${data.checks[i]?'Met':'Missed'}</span><div>${fmt(s)}</div></li>`).join('')}</ul>`:''}
    ${apply && q.criteria?button('ai-apply','Apply to checklist','secondary','check'):''}
    <p><b>What you got right</b><br>${fmt(data.strength)}</p>
    <p><b>What to improve</b><br>${fmt(data.correction)}</p>
    <p><b>How to say it</b><br>${fmt(data.improved)}</p>
    <div class="note"><b>Professor’s follow-up</b><p>${fmt(data.followUp)}</p>
    <details><summary>Check your reasoning</summary>${fmt(data.hint)}</details></div>
    <small>AI suggestions can be wrong. Compare them with the source.</small>`;
}
async function requestCoach(){
  const slot=$('#coachSlot');
  if(!hosted||!slot||!run||run.feedback?.[run.index])return;
  if(coachPending){announce('Wait for the current review to finish.');return;}
  const r=run,i=r.index,q=current();
  const answer=q.criteria?r.notes[i]?.text:r.results[i]?.answer;
  if(!answer)return;
  coachStyle=$('#aiStyle').value;
  const payload={id:q.id,answer,style:coachStyle,correct:r.results[i]?.fraction===1,
    attempts:(saved.scores[q.id]?.count||0)+(q.criteria?1:0)};
  coachPending=true;
  slot.innerHTML='<b>Reviewing your answer…</b><small>You can continue. Your feedback will also appear in the session results.</small>';
  try{
    await refreshCoach();
    if(r!==run)return;
    if(!coachStatus?.configured || coachStatus.budget.blocked){
      slot.innerHTML=coachForm();return;
    }
    const response=await fetch('/api/review',{method:'POST',headers:{'Content-Type':'application/json',
      'X-Coach-Token':coachStatus.token},body:JSON.stringify(payload),signal:AbortSignal.timeout(55000)});
    const data=await response.json();
    if(!response.ok){
      if(slot.isConnected)slot.innerHTML=`<p class="warn">${esc(data.error)}</p>`+coachForm();
      else if(run===r)announce(data.error);
      return;
    }
    if(run!==r)return;
    r.feedback??=[];
    r.feedback[i]=data;
    if(slot.isConnected)slot.innerHTML=feedbackCard(q,data,true);
    const recap=$('#recap'+i);
    if(recap)recap.innerHTML=feedbackCard(q,data);
  }catch{
    const message='Review unavailable. Check the local launcher and spending guard. No automatic retry.';
    if(slot.isConnected)slot.innerHTML=`<p class="warn">${message}</p>`+coachForm();
    else if(run===r)announce(message);
  }finally{
    coachPending=false;
    refreshCoach();
  }
}
function applyChecks(){
  const data=run.feedback?.[run.index];
  if(!data||run.phase!=='mark')return;
  document.querySelectorAll('.rubric input').forEach((c,i)=>{c.checked=data.checks[i];});
  $('#selfscore').textContent=data.checks.filter(Boolean).length+' / '+data.checks.length+' points';
  $('#selfscore').scrollIntoView({block:'center'});
  run.notes[run.index].assisted=true;
  announce('Checklist filled. Check each point before saving.');
}

// Score-based personalization stays local, including when no API key is available.
function adaptivePool(){
  const ranked=lessons.map(l=>{
    const seen=l.items.filter(q=>saved.scores[q.id]);
    const missing=seen.filter(q=>saved.scores[q.id].last<.8);
    return {l,missing,seen,loss:seen.reduce((v,q)=>v+1-saved.scores[q.id].last,0)/Math.max(1,seen.length)};
  }).filter(a=>a.missing.length).sort((a,b)=>b.loss-a.loss);
  if(!ranked.length)return null;
  const {l,missing}=ranked[0];
  const other=l.items.filter(q=>!missing.includes(q));
  const oralQuestion=missing.find(q=>q.criteria)||other.find(q=>q.criteria);
  const quiz=[...missing,...other].filter(q=>!q.criteria).slice(0,2);
  return {lesson:l,items:[...quiz,oralQuestion]};
}
function adaptiveCard(){
  const plan=adaptivePool();
  if(!plan)return '';
  return `<aside class="panel card adaptive"><div class="kicker">Recommended for you</div>
    <h2>${esc(plan.lesson.title)}</h2><p>This lesson has the largest gap in your latest scores. Try two drills and one spoken answer. No API call needed.</p>
    ${button('adaptive','Practice these three','link','target')}</aside>`;
}
function exportScores(){
  const a=document.createElement('a');
  const {scores,done,history}=saved;
  a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,scores,done,history})],{type:'application/json'}));
  a.download='java-coach-scores.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
async function importScores(file){
  if(!file)return;
  try{
    if(file.size>200000)throw new Error();
    const data=JSON.parse(await file.text());
    if(data.version!==1||!data.scores||!data.done||!Array.isArray(data.history))throw new Error();
    const fraction=x=>Number.isFinite(x)&&x>=0&&x<=1;
    for(const q of questions){
      const item=data.scores[q.id];
      if(item&&(!Number.isSafeInteger(item.count)||item.count<1||!fraction(item.last)||!fraction(item.total/item.count)))throw new Error();
    }
    for(const q of questions){
      const item=data.scores[q.id];
      if(item&&!saved.scores[q.id])saved.scores[q.id]={count:item.count,total:item.total,last:item.last};
    }
    for(const l of lessons)if(data.done[l.id]===true)saved.done[l.id]=true;
    if(!saved.history.length)saved.history=data.history.slice(0,30).filter(h=>h&&typeof h.label==='string'&&Number.isFinite(h.date)&&Number.isSafeInteger(h.n)&&fraction(h.score)).map(({label,date,n,score})=>({label,date,n,score}));
    save();if(page==='progress'&&!run)progress();
    announce('Imported missing scores. Existing attempts were kept.');
  }catch{announce('Choose a score file exported from Java Coach.');}
}
function transferControls(){
  return `<aside class="card panel"><h2>Transfer scores</h2><p>Move progress between the offline file and local app. Import adds missing scores and keeps current attempts. No notes or audio.</p>
    <div class="actions">${button('export','Export scores','link')}${button('import','Import scores','link')}</div>
    <input type="file" id="scoresFile" hidden accept=".json"></aside>`;
}
document.addEventListener('change',e=>{if(e.target.id==='scoresFile')importScores(e.target.files[0]);});
async function stopLocalCoach(){
  if(!hosted||coachPending){modal.close();announce('Wait for feedback to finish first.');return;}
  await refreshCoach();
  try{
    const response=await fetch('/api/stop',{method:'POST',headers:{'Content-Type':'application/json','X-Coach-Token':coachStatus.token},body:'{}'});
    if(!response.ok)throw new Error();
    coachStatus=null;
    document.querySelectorAll('.ai-budget').forEach(e=>e.textContent=budgetLine());
    dialog('Local server stopped','<p>Run Start Java Coach.cmd to enable AI again. Your saved scores and budget are still on this device.</p>');
  }catch{modal.close();announce('Could not stop the local server. Check the launcher.');}
}
