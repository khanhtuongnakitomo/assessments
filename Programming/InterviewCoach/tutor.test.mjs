import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Budget} from './budget.mjs';
import {coachServer} from './server.mjs';
import {prepare,review,model} from './tutor.mjs';

const payload={id:'bank-constructor-4',style:'examiner',answer:'final keeps the list reference fixed',attempts:2};
const key='dummy-test-only';
function response(body){
  const obj=JSON.parse(body);
  const keys=Object.keys(obj.response_format.json_schema.schema.properties.checks.properties);
  const checks=Object.fromEntries(keys.map((k,i)=>[k,i===0]));
  const content=JSON.stringify({checks,strength:'Final reference',correction:'Discuss null',improved:'Initialize the list.',followUp:'Can we add?',hint:'Yes.'});
  return Response.json({choices:[{finish_reason:'stop',message:{content}}],usage:{prompt_tokens:1000,completion_tokens:500}});
}
test('server chooses real snippets, question keys and price-bounded model',()=>{
  for(const id of [payload.id,'bank-constructor-0','fx-defense-7','demo-9','gaps-11']){
    const {body}=prepare({...payload,id,model:'other',code:'bogus'});
    assert.ok(!body.includes('bogus'));
    const req=JSON.parse(body);
    assert.equal(req.model,model);
    assert.equal(req.store,false);
    assert.equal(req.max_completion_tokens,1800);
    const info=JSON.parse(req.messages[1].content);
    assert.ok(info.code.length && info.expected.length);
  }
  for(const extra of [{id:'bad'}, {answer:' '},{answer:'x'.repeat(4001)},{style:'toString'},{answer:'sk-'+'x'.repeat(30)}])
    assert.throws(()=>prepare({...payload,...extra}));
});
test('success, rejected requests and uncertain billing take different paths',async t=>{
  const budget=new Budget(':memory:');
  t.after(()=>budget.close());
  const args={key,payload,budget};
  const data=await review({...args,send:async(url,init)=>{
    assert.equal(url,'https://api.openai.com/v1/chat/completions');
    assert.equal(init.headers.Authorization,'Bearer '+key);
    return response(init.body);
  }});
  assert.equal(data.cost,.003);
  assert.equal(data.checks.filter(Boolean).length,1);
  for(const status of [400,401,403,404,429]){
    await assert.rejects(review({...args,send:async()=>new Response(key,{status})}),e=>!e.message.includes(key));
  }
  assert.equal(budget.status().held,0);
  for(const send of [async()=>{throw new Error(key);},async()=>Response.json({}),async()=>new Response(key,{status:500})])
    await assert.rejects(review({...args,send}),e=>!e.message.includes(key));
  assert.equal(budget.status().held,.09);
  await assert.rejects(review({...args,send:async()=>Response.json({usage:{prompt_tokens:1000,completion_tokens:500}})}));
  assert.equal(budget.status().spent,.006);
  assert.equal(budget.status().held,.09);
  let sent=false;
  await assert.rejects(review({...args,budget:{reserve:()=>null},send:async()=>{sent=true;}}),e=>e.status===402);
  assert.equal(sent,false);
});
test('loopback, public assets only, same-origin POST, one paid call at a time',async t=>{
  const budget=new Budget(':memory:');
  let finish,begin;
  const started=new Promise(r=>{begin=r;});
  const server=coachServer({budget,getKey:()=>key,send:async(url,{body})=>{
    begin();await new Promise(r=>{finish=r;});return response(body);
  }});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>{server.close();budget.close();});
  const origin='http://127.0.0.1:'+server.address().port;
  const status=await (await fetch(origin+'/api/status')).json();
  assert.ok(!JSON.stringify(status).includes(key));
  assert.equal((await fetch(origin+'/')).status,200);
  for(const path of ['/.env','/server.mjs','/usage.sqlite','/%2eenv','/content/../.env','/.git/config'])
    assert.equal((await fetch(origin+path)).status,404);
  const post=(extra={})=>fetch(origin+'/api/review',{method:'POST',headers:{origin,'content-type':'application/json','x-coach-token':status.token,...extra},body:JSON.stringify(payload)});
  assert.equal((await post({origin:'https://example.org'})).status,403);
  assert.equal((await post({'x-coach-token':'incorrect'})).status,403);
  const first=post();
  await started;
  assert.equal((await post()).status,409);
  finish();
  const result=await (await first).json();
  assert.equal(result.cost,.003);
  assert.equal(result.budget.held,0);
});
