import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fixtureDb,fixtureProvider,sampleConfig,authFixture,sampleToken,testTokenB,userA} from './fixture.mjs';
import {createServer} from '../api/server.mjs';
import {sheetChanges} from '../api/automation.mjs';
import {cleanAction,describeEvent} from '../api/activity-log.mjs';
test('only control names, cells and counts are accepted',()=>{
 assert.deepEqual(cleanAction({g:'menu',name:'File > Download',text:'secret'}),{g:'menu',name:'File > Download'});assert.deepEqual(cleanAction({g:'input',clicks:3,keys:12.7,cells:{E2:2,'=SUM(A1)':1,B3:'x'}}),{g:'input',clicks:3,keys:12,cells:{E2:2}});
 for(const bad of [null,{},{g:'typed',name:'hello'},{g:'menu',name:'<b>x</b>'},{g:'menu',name:'x'.repeat(90)},{g:'menu'},{g:'input',clicks:0,keys:0},{g:'input',clicks:-4}])assert.equal(cleanAction(bad),null,JSON.stringify(bad));
 const text=(event_type,metadata)=>describeEvent({event_type,metadata},'T').text;
 assert.equal(text('ui_action',{g:'menu',name:'File'}),'Opened the File menu');assert.equal(text('ui_action',{g:'input',clicks:1,keys:2}),'1 click and 2 key presses');assert.equal(text('sheet_edit',{kind:'cell',how:'formula',cell:'E2'}),'Typed a formula in E2');assert.equal(text('sheet_edit',{kind:'cell',how:'cleared',cell:'E2'}),'Cleared E2');assert.equal(text('sheet_edit',{kind:'cell',cell:'E2'}),'Edited cell E2');assert.equal(text('sheet_edit',{kind:'style',cell:'A1',cells:3,name:'Bold'}),'Formatted A1 and 2 more: Bold');
});
test('Google Sheets: kind of edit and formatting',()=>{
 const s=rows=>({sheets:[{properties:{sheetId:1},data:[{rowData:rows.map(values=>({values}))}]}]}),v=x=>({userEnteredValue:x}),bold={userEnteredFormat:{textFormat:{bold:true}}};
 assert.deepEqual(sheetChanges(s([[v({numberValue:1}),v({stringValue:'a'}),{}]]),s([[v({formulaValue:'=SUM(A2)'}),{},v({stringValue:'private'})]]),1),[{kind:'cell',cell:'A1',how:'formula'},{kind:'cell',cell:'B1',how:'cleared'},{kind:'cell',cell:'C1',how:'value'}]);
 assert.deepEqual(sheetChanges(s([[{},{}]]),s([[bold,bold]]),1),[{kind:'style',cell:'A1',name:'Bold',cells:2}]);assert.deepEqual(sheetChanges(s([[{}]]),s([[{userEnteredFormat:{textFormat:{bold:false}}}]]),1),[]);
});
test('browser tracker: own key, own open session, consent and limits',async t=>{
 const cfg=sampleConfig({demo:false}),db=await fixtureDb(cfg.box),provider=fixtureProvider(),app=createServer({cfg,db,google:provider.adapter,authenticate:authFixture});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));cfg.api='http://127.0.0.1:'+app.server.address().port;t.after(async()=>{await app.close();await db.close()});
 const post=async(path,body,h={})=>{const r=await fetch(cfg.api+path,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(body)});return {status:r.status,json:await r.json()}},as=(token,x={})=>({authorization:'Bearer '+token,...x});
 const s=(await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'official'},as(sampleToken,{'idempotency-key':randomUUID()}))).json,file=[...provider.files.keys()][0];
 assert.equal((await post('/v1/tracker/key',{})).status,401);const a=(await post('/v1/tracker/key',{},as(sampleToken))).json,b=(await post('/v1/tracker/key',{},as(testTokenB))).json,mine={'x-academy-tracker':a.key},theirs={'x-academy-tracker':b.key};assert.equal(a.user,userA);
 assert.equal((await db.query('SELECT count(*)::int n FROM academy_lab_poc.tracker_keys WHERE key_hash=$1',[Buffer.from(a.key)])).rows[0].n,0);
 assert.equal((await post('/tracker/status',{file},{'x-academy-tracker':'wrong'})).status,401);assert.equal((await post('/tracker/status',{file},mine)).json.active,true);assert.equal((await post('/tracker/status',{file:'some_private_file_id_123456'},mine)).json.active,false);assert.equal((await post('/tracker/status',{file},theirs)).json.active,false);
 assert.equal((await fetch(cfg.api+'/v1/me',{headers:mine})).status,401);
 assert.equal((await post('/tracker/events',{file,events:[{g:'menu',name:'Insert > Chart'},{g:'input',clicks:2,keys:9,cells:{E2:1}},{g:'keys',text:'my password'}]},mine)).json.saved,2);assert.equal((await post('/tracker/events',{file,events:[]},theirs)).status,409);
 const log=await (await fetch(cfg.api+'/v1/sessions/'+s.id+'/timeline',{headers:as(sampleToken)})).json();assert.deepEqual(log.events.map(e=>e.text).sort(),['2 clicks and 9 key presses','Chose Insert > Chart']);assert.ok(!JSON.stringify(log).includes('password'));
 await db.admin(pg=>pg.query('UPDATE academy_lab_poc.entitlements SET monitoring_allowed=false WHERE user_id=$1',[userA]));assert.equal((await post('/tracker/status',{file},mine)).json.active,false);await db.admin(pg=>pg.query('UPDATE academy_lab_poc.entitlements SET monitoring_allowed=true WHERE user_id=$1',[userA]));
 await post('/v1/sessions/'+s.id+'/end',{},as(sampleToken));assert.equal((await post('/tracker/status',{file},mine)).json.active,false);
});
test('extension asks only for the lab and Google Sheets',async()=>{
 const m=JSON.parse(await readFile(new URL('../extension/manifest.json',import.meta.url),'utf8'));assert.deepEqual(m.permissions,['storage']);assert.deepEqual(m.host_permissions,['http://127.0.0.1:4000/*']);assert.deepEqual(m.content_scripts.flatMap(c=>c.matches),['https://docs.google.com/spreadsheets/*','http://127.0.0.1:5173/*']);
});
test('dashboard totals belong to one learner and can be limited to a day',async t=>{
 const cfg=sampleConfig({demo:false}),db=await fixtureDb(cfg.box),provider=fixtureProvider(),app=createServer({cfg,db,google:provider.adapter,authenticate:authFixture});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const api='http://127.0.0.1:'+app.server.address().port;t.after(async()=>{await app.close();await db.close()});
 const call=async(path,token=sampleToken,body)=>{const r=await fetch(api+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'content-type':'application/json','idempotency-key':randomUUID()},body:body&&JSON.stringify(body)});return {status:r.status,json:await r.json()}};
 const s=(await call('/v1/labs/sheets-essentials-v1/sessions',sampleToken,{mode:'official'})).json;
 for(const [type,meta,age] of [['sheet_edit',{kind:'cell',how:'value',cell:'E2'},0],['sheet_edit',{kind:'cell',how:'formula',cell:'E2'},2],['ui_action',{g:'menu',name:'File'},0],['ui_action',{g:'input',clicks:3,keys:1},0],['hint_shown',{level:1},0]])await db.admin(pg=>pg.query("INSERT INTO academy_lab_poc.events (event_id,session_id,user_id,task_id,event_type,active_ms,metadata,received_at) VALUES($1,$2,$3,NULL,$4,0,$5,now()-$6*interval '1 day')",[randomUUID(),s.id,userA,type,JSON.stringify(meta),age]));
 const o=(await call('/v1/overview')).json,n=k=>o.blocks.filter(b=>b.kind===k).reduce((a,b)=>a+b.n,0);assert.deepEqual([n('edits'),n('controls'),n('hints')],[2,1,1]);assert.equal(o.recent.length,4);assert.equal(o.recent.at(-1).text,'Typed a formula in E2');assert.equal(o.recent[0].session_id,s.id);
 const from=new Date(Date.now()-3*86400000).toISOString(),to=new Date(Date.now()-86400000).toISOString(),old=(await call(`/v1/overview?from=${from}&to=${to}`)).json;assert.deepEqual(old.recent.map(e=>e.text),['Typed a formula in E2']);
 assert.equal((await call('/v1/overview?from=soon')).status,400);const other=(await call('/v1/overview',testTokenB)).json;assert.deepEqual([other.blocks.length,other.recent.length],[0,0]);assert.equal((await fetch(api+'/v1/overview')).status,401);
 const a=(await call('/v1/sessions/'+s.id+'/analytics')).json;assert.deepEqual(a.sheet.data[1],['Laptop',50000]);
});
