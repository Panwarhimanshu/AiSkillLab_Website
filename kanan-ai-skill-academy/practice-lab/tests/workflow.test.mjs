import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const folder=new URL('../workflows/',import.meta.url);
test('n8n workflow artifacts contain manual/scheduled triggers, valid graph references and no embedded credentials',async()=>{
 const files=(await readdir(folder)).filter(f=>f.endsWith('.json'));
 assert.equal(files.length,3);
 for(const f of files){
  const w=JSON.parse(await readFile(new URL(f,folder),'utf8'));
  assert.equal(w.active,false);
  const names=new Set(w.nodes.map(n=>n.name));assert.equal(names.size,w.nodes.length);
  assert.ok(w.nodes.some(n=>n.type==='n8n-nodes-base.scheduleTrigger'));
  assert.ok(w.nodes.some(n=>n.type==='n8n-nodes-base.manualTrigger'));
  for(const [from,edges] of Object.entries(w.connections)){
   assert.ok(names.has(from));for(const edge of edges.main.flat())assert.ok(names.has(edge.node));
  }
  for(const node of w.nodes.filter(n=>n.type==='n8n-nodes-base.httpRequest')){
   assert.equal(node.parameters.method,'POST');assert.equal(node.parameters.authentication,'genericCredentialType');
   assert.equal(node.parameters.genericAuthType,'httpHeaderAuth');assert.ok(node.parameters.url.includes('http://127.0.0.1:4000/internal/'));
   assert.equal(node.credentials,undefined);assert.equal(node.parameters.headerParameters,undefined);
  }
  assert.equal(w.settings.saveDataSuccessExecution,'none');
 }
 const workflow=JSON.parse(await readFile(new URL('W02-validate-sheets.json',folder),'utf8'));
 assert.ok(workflow.nodes.find(n=>n.name==='Read and validate evidence').parameters.jsonBody.includes('lease_token'));
 assert.equal(workflow.connections['Job available?'].main[0][0].node,'Read and validate evidence');
});
