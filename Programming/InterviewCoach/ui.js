'use strict';
const $ = s => document.querySelector(s);
const app = $('#app'), modal = $('#modal');
const paths = {
  book:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  quiz:'M14 2 4 14h7l-1 8L20 9h-7z',
  mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6',
  stats:'M4 20V10m8 10V4m8 16v-7',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1',
  right:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',next:'m9 6 6 6-6 6',
  cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
  layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  console:'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',text:'M4 4h16v4m-8-4v16m-4 0h8M4 4v4',
  check:'m4 12 5 5L20 6',shield:'M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3zm-4 10 3 3 5-6',
  link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  window:'M2 4h20v16H2zM2 9h20m-15 0v11',
  split:'M12 3v8M4 21v-7q0-3 3-3h10q3 0 3 3v7M1 18l3 3 3-3m10 0 3 3 3-3',
  filter:'M2 4h20l-8 9v6l-4 2v-8z',pointer:'m4 4 17 7-7 3-3 7zM14 14l7 7',
  plus:'M4 4h16v16H4zM12 8v8m-4-4h8',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5',
  replay:'M3 10a9 9 0 1 1 1 7m-1-7V4m0 6h6',
  close:'M6 6l12 12M6 18 18 6',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  target:'M22 12a10 10 0 1 1-10-10m6 10a6 6 0 1 1-6-6m0 6L22 2m-4 0v4h4',
  list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  stop:'M5 5h14v14H5z',copy:'M8 8h13v13H8zM16 5V3H3v13h2',
};
const icon = (name,size=19) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt = s => esc(s).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replaceAll('\n','<br>');
const button = (act,label,cls='primary',glyph='',extra='') =>
  `<button class="${cls}" data-act="${act}" ${extra}>${glyph ? icon(glyph) : ''}${label}</button>`;
const forward = (act,label,extra='') => button(act,label+icon('right'),'primary','',extra);
const small = (act,name,title) => button(act,icon(name),'bare square','',`title="${title}" aria-label="${title}"`);
const badge = (name,color='green') => `<span class="badge ${color}">${icon(name,23)}</span>`;
const plural = (n,word) => n+' '+word+(n===1?'':'s');
const pad = n => String(n).padStart(2,'0');
const percent = n => Math.round(n*100)+'%';
const bar = (n,color='green') => `<div class="meter ${color}"><i style="width:${percent(n)}"></i></div>`;
function ring(n,label) {
  return `<div class="ring" style="--angle:${n*360}deg"><b>${label}</b></div>`;
}
function announce(msg){
  $('#announcement').textContent=msg;
  clearTimeout(announce.timer);
  announce.timer=setTimeout(()=>$('#announcement').textContent='',3200);
}
function dialog(title,html,big=false){
  modal.className=big?'large':'';
  modal.innerHTML=`<div class="spread"><h2>${title}</h2>${small('close','close','Close')}</div>${html}`;
  modal.showModal();
}
function highlight(line,interactive) {
  const re = /(\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@\w+|->|\+\+|<>|[=!<>]=|&&|\|\||[+\-!?=<>]|\b(?:class|public|private|abstract|protected|extends|implements|final|static|boolean|int|void|char|new|if|for|while|else|return|throw|throws|try|catch|break|switch|case|default|continue|this|super|null|true|false|enum|import|package|instanceof)\b|\b[A-Z][\w]*\b|\b\d+\b|[a-zA-Z_$][\w$]*)/g;
  if (/^\s*(\*|\/\*)/.test(line)) return '<span class="comment">'+esc(line)+'</span>';
  return line.split(re).map((s,i)=>{
    if (i%2===0) return esc(s);
    const cls = s.startsWith('//')?'comment':/^['"]/.test(s)?'str':/^[A-Z]/.test(s)?'type':/^\d/.test(s)?'num':/^(@|class$|public$|private$|abstract$|protected$|extends$|implements$|final$|static$|boolean$|int$|void$|char$|new$|if$|for$|while$|else$|return$|throw$|throws$|try$|catch$|break$|switch$|case$|default$|continue$|this$|super$|null$|true$|false$|enum$|import$|package$|instanceof$)/.test(s)?'kw':'';
    if(interactive && Object.hasOwn(TERMS,s))return button('term:'+encodeURIComponent(s),esc(s),'token '+cls,'','title="'+esc(TERMS[s][0])+'"');
    return `<span class="${cls}">${esc(s)}</span>`;
  }).join('');
}
function source(q,full=false,interactive=false){
  const lines=SOURCES[q.file], {start,end}=q;
  const base=full?1:start;
  const code=lines.slice(base-1,full?lines.length:end).map((s,i)=>{
    const n=base+i;
    if(q.gap && n===q.line) s=s.replace(q.gap,'____');
    return `<div class="line ${full && n>=start && n<=end?'marked':''}"><span class="ln">${n}</span>${highlight(s,interactive && q.file.endsWith('.java'))}</div>`;
  }).join('');
  return `<div class="source"><div class="sourcehead">${icon('file',16)}<b>${esc(q.file.split('/').pop())}</b><span>${start}–${end}</span>${full?'':small('source','expand','Open full source')}</div><pre tabindex="0" aria-label="Source code">${code}</pre></div>`;
}
function openSource(q) {
  dialog(esc(q.file),source(q,true),true);
  const line=$('.marked');
  if(line) modal.querySelector('pre').scrollTop=line.offsetTop-90;
}
function explain() {
  dialog('How to use Java Coach',`<p>Start a lesson, read the excerpt, then hide the explanation by moving into practice. Predict what will happen before you check each answer.</p>
  <h3>What counts toward your score?</h3>
  <p>Choices and short responses are graded automatically. Text answers ignore outer spaces but keep case and internal spacing. Code gaps check the requested token, without compiling your input.</p>
  <p>For spoken answers, check only the ideas you actually explained. Each prompt earns the fraction of its checklist you covered. The mock interview waits until the end to show answers. Skipped prompts earn zero.</p>
  <p>Finish all the questions in a guided lesson to complete it. A missed drill or spoken score below 80% goes into review until you pass that question.</p>
  <h3>Where your work goes</h3>
  <p>Scores stay in this browser on this device when storage is available. Recordings stay on this device. Notes and feedback last for this session. If you choose paid AI feedback, your answer, question, code excerpt, marking guide, style and attempt count are sent to OpenAI. Only you can apply the suggested marks.</p>
  <p>Examples use your local QuestionBank source and <a href="../Specification-task/docs/assignment-spec-en.pdf#page=2" target="_blank" rel="noopener">specification v1.1</a>. Its Part B demo is provisional. Timings and scores are for practice.</p>`);
}
