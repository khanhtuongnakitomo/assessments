import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {homedir} from 'node:os';
import {createHash,randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {Budget} from './budget.mjs';
import {readKey,review,CoachError,model} from './tutor.mjs';

const files=['index.html','style.css','cup.svg','study.svg','guide.js','ui.js','app.js','ai.js',
  ...['source','foundations','parta','partb','labs','java-terms','console-terms','fx-terms'].map(f=>'content/'+f+'.js')];
const types={css:'text/css',svg:'image/svg+xml',js:'text/javascript',html:'text/html'};
const assets=new Map(files.map(file=>['/'+file,[types[file.split('.').pop()],new URL(file,import.meta.url)]]));
assets.set('/',assets.get('/index.html'));
assets.set('/Specification-task/docs/assignment-spec-en.pdf',['application/pdf',new URL('../Specification-task/docs/assignment-spec-en.pdf',import.meta.url)]);
const init=createHash('sha256').update('window.COACH = [];').digest('base64');
const policy=`default-src 'none'; script-src 'self' 'sha256-${init}'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self'; media-src blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`;

async function readJson(req){
  const chunks=[];
  let size=0;
  for await(const chunk of req){
    size+=chunk.length;
    if(size>26000)throw new CoachError('Answer too long.',413);
    chunks.push(chunk);
  }
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
  catch{throw new CoachError('Invalid request.');}
}

export function coachServer({budget,getKey=readKey,send=fetch}){
  let busy=false;
  const token=randomUUID();
  const info=()=>({configured:Boolean(getKey()),budget:budget.status(),model});
  const server=createServer(async(req,res)=>{
    const host='127.0.0.1:'+server.address().port;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',policy);
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    const json=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
    if(req.headers.host!==host)return json(403,{error:'Local access only.'});
    try{
      const path=req.url.split('?')[0];
      if(req.method==='GET'){
        if(path==='/api/status')return json(200,{...info(),token});
        const asset=assets.get(path);
        if(!asset)return json(404,{error:'Not found.'});
        const [type,url]=asset;
        const data=readFileSync(url);
        res.writeHead(200,{'Content-Type':type});res.end(data);return;
      }
      if(!['/api/review','/api/stop'].includes(path)||req.method!=='POST')return json(405,{error:'Unsupported request.'});
      if(req.headers.origin!=='http://'+host || req.headers['x-coach-token']!==token ||
        req.headers['content-type']!=='application/json')return json(403,{error:'Open the local app again to refresh this session.'});
      const payload=await readJson(req);
      if(busy)throw new CoachError('Another answer is being reviewed. Wait for it to finish.',409);
      if(path==='/api/stop'){
        json(200,{stopped:true});
        server.close();
        return;
      }
      busy=true;
      try{
        const result=await review({payload,key:getKey(),budget,send});
        return json(200,{...result,budget:budget.status()});
      }finally{busy=false;}
    }catch(e){
      if(e instanceof CoachError)return json(e.status,{error:e.message});
      return json(500,{error:'The local coach could not complete the request. Check the budget before trying again.'});
    }
  });
  server.requestTimeout=15000;
  server.headersTimeout=10000;
  return server;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=join(process.env.LOCALAPPDATA||homedir(),'JavaCoach-48024');
  mkdirSync(dir,{recursive:true});
  const budget=new Budget(join(dir,'usage.sqlite'));
  const server=coachServer({budget});
  const port=48724,origin='http://127.0.0.1:'+port;
  function open(){
    if(process.argv.includes('--open') && process.platform==='win32')
      execFile('explorer.exe',[origin],{windowsHide:true},()=>{});
  }
  server.on('error',async e=>{
    budget.close();
    if(e.code==='EADDRINUSE'){
      try{
        const status=await fetch(origin+'/api/status',{signal:AbortSignal.timeout(2000),redirect:'error'});
        if((await status.json()).model===model){open();return;}
      }catch{}
    }
    console.error('Cannot start Java Coach. Check whether port 48724 is available.');
    process.exitCode=1;
  });
  server.listen(port,'127.0.0.1',()=>{
    console.log('Java Coach is ready at '+origin+'\nKeep this window open during practice. Press Ctrl+C to stop.');
    open();
  });
}
