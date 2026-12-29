// Sends tracked events to a learning record store (xAPI 1.0.3). Statement id = event id, so retries never duplicate.
import {describeEvent} from './activity-log.mjs';
export function toStatement(e,origin){
 const d=describeEvent(e,e.task_title);if(!d)return null;const base=origin+'/xapi/',activity=base+'activities/'+(e.activity_id??e.app),m=e.metadata??{};
 const ext=Object.fromEntries(Object.entries(m).map(([k,v])=>[base+'ext/'+k,v]));
 return {id:e.event_id,actor:{objectType:'Agent',account:{homePage:origin,name:e.user_id}},verb:{id:d.verb[0],display:{'en-US':d.verb[1]}},
  object:{objectType:'Activity',id:e.task_id?activity+'/'+e.task_id:activity,definition:{name:{'en-US':e.task_title??e.activity_title},description:{'en-US':d.text}}},...(d.result?{result:d.result}:{}),
  context:{registration:e.session_id,platform:e.mode==='gmail'?'Gmail':e.mode==='official'?'Google Sheets':e.app==='mail'?'Practice mail':'Practice sheet',contextActivities:{parent:[{objectType:'Activity',id:activity,definition:{name:{'en-US':e.activity_title}}}]},...(Object.keys(ext).length?{extensions:ext}:{})},timestamp:new Date(e.received_at).toISOString()};
}
export function createExporter({lab,cfg,fetcher=fetch}){
 const x=cfg.xapi;if(!x?.endpoint)return {enabled:false,state:()=>null,step:async()=>0};
 const u=new URL(x.endpoint);if(u.protocol!=='https:'&&!['127.0.0.1','localhost'].includes(u.hostname))throw Error('XAPI_ENDPOINT must use HTTPS, except on this computer');
 let ok=null,wait=0,at=0;const auth='Basic '+Buffer.from(x.key+':'+x.secret).toString('base64');
 async function step(now=Date.now()){
  if(now<at)return 0;const rows=await lab.unexported(50);if(!rows.length){at=now+3000;return 0}
  try{
   const r=await fetcher(x.endpoint.replace(/\/$/,'')+'/statements',{method:'POST',headers:{authorization:auth,'content-type':'application/json','x-experience-api-version':'1.0.3'},body:JSON.stringify(rows.map(e=>toStatement(e,cfg.origin)).filter(Boolean)),signal:AbortSignal.timeout(10000)});
   if(!r.ok&&r.status!==409)throw Error('HTTP '+r.status);
   await lab.markExported(rows.map(e=>e.event_id));if(ok!==true)console.log('Activity records: connected');ok=true;wait=0;at=0;return rows.length;
  }catch(e){if(ok!==false)console.log('Activity records: waiting for the tracking tool ('+(e.message||e.name)+')');ok=false;wait=Math.min(60000,(wait||2500)*2);at=now+wait;return 0}
 }
 return {enabled:true,state:()=>ok===true?'connected':'waiting',step};
}
