// Optional fallback for local development only; real n8n workflows are supplied.
const base=process.env.PUBLIC_API_URL,key=process.env.N8N_INTERNAL_KEY;
if(!base||!key)throw Error('Configure .env');
async function post(path,data={}){const r=await fetch(base+path,{method:'POST',headers:{'content-type':'application/json','x-internal-key':key},body:JSON.stringify(data),signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('Internal HTTP '+r.status);return r.json()}
console.log('Node development worker active (not n8n). Stop it before enabling n8n.');
let alive=true;process.on('SIGINT',()=>{alive=false});process.on('SIGTERM',()=>{alive=false});
while(alive){try{const j=await post('/internal/jobs/claim');if(j.job_id)console.log('Validated:',(await post('/internal/jobs/'+j.job_id+'/run',{lease_token:j.lease_token})).status);await post('/internal/grades/sync');await post('/internal/maintenance')}catch(e){console.error(e.message)}await new Promise(r=>setTimeout(r,3000))}
