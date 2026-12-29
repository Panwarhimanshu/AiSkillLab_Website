// Real Gmail for test accounts. Permissions: read, and add messages. The lab cannot send, change or delete mail.
// It reads only the practice emails it added, plus sent mail that matches the practice addresses or subject.
import {mail} from './mail.mjs';
export const GMAIL_SCOPES=['https://www.googleapis.com/auth/gmail.readonly','https://www.googleapis.com/auth/gmail.insert'];
const base='https://gmail.googleapis.com/gmail/v1/users/me';
const seeds=mail.data.messages,send=mail.tasks.find(t=>t.rule.kind==='mail_send').rule;
const domains=[...new Set([...seeds.map(m=>m.from),...send.to,...send.cc].map(a=>a.split('@')[1]))];
const addresses=v=>[...String(v??'').matchAll(/[^\s<>,;"]+@[^\s<>,;"]+/g)].map(m=>m[0].toLowerCase());
const b64=s=>Buffer.from(s,'utf8').toString('base64url');
export function rawMessage(m,{address,session,date}){
 const boundary='academy-'+session,body=Buffer.from(m.body.replace(/\n/g,'\r\n'),'utf8').toString('base64').replace(/.{76}/g,'$&\r\n');
 return b64([`From: "${m.name}" <${m.from}>`,`To: ${address}`,`Subject: ${m.subject}`,`Date: ${date.toUTCString().replace('GMT','+0000')}`,`Message-ID: <${m.id}.${session}@academy.example>`,`X-Academy-Practice: ${session}`,'MIME-Version: 1.0',`Content-Type: multipart/mixed; boundary="${boundary}"`,'',`--${boundary}`,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',body,
  ...(m.attachment?[`--${boundary}`,`Content-Type: text/plain; name="${m.attachment}.txt"`,`Content-Disposition: attachment; filename="${m.attachment}.txt"`,'','Practice attachment.']:[]),`--${boundary}--`,''].join('\r\n'));
}
function plain(part){if(!part)return '';if(part.mimeType==='text/plain'&&part.body?.data&&!part.filename)return Buffer.from(part.body.data,'base64url').toString('utf8');for(const p of part.parts??[]){const t=plain(p);if(t)return t}return ''}
// Only what the learner typed: quoted text from the original email must not count.
export const typed=text=>{const lines=text.replace(/\r/g,'').split('\n'),q=lines.findIndex(l=>l.startsWith('>')||/^-{5,} ?Forwarded message/.test(l));const own=q<0?lines:lines.slice(0,q);for(let i=0;q>0&&i<3;i++)while(own.length&&(own.at(-1).trim()===''||/@[^\s>]+>|:\s*$/.test(own.at(-1))))own.pop();return own.join('\n').trim()};
const folder=l=>l.includes('TRASH')?'trash':l.includes('SPAM')?'spam':l.includes('INBOX')?'inbox':'archive';
export function gmailAdapter(request,fetcher){
 const headers=token=>({authorization:'Bearer '+token,'content-type':'application/json'}),get=(token,path)=>request(fetcher,base+path,{headers:headers(token)});
 const profile=async token=>String((await get(token,'/profile')).emailAddress??'').toLowerCase();
 const labels=async token=>((await get(token,'/labels')).labels??[]).filter(l=>l.type==='user');
 // Adds the practice emails and remembers their ids. Existing label ids are kept so old labels are never commented on.
 async function setup(token,{address,session}){
  const known=(await labels(token)).map(l=>l.id),ids={},now=Date.now();
  for(const [i,m] of [...seeds.entries()].reverse()){const r=await request(fetcher,base+'/messages?internalDateSource=dateHeader',{method:'POST',headers:headers(token),body:JSON.stringify({raw:rawMessage(m,{address,session,date:new Date(now-(i+1)*60000)}),labelIds:['INBOX',...(m.read?[]:['UNREAD'])]})});ids[m.id]={id:r.id,thread:r.threadId}}
  return {ids,known,since:Math.floor(now/1000)-5};
 }
 async function read(token,box,cache=new Map()){
  const q=`in:sent after:${box.since} {${domains.flatMap(d=>['to:'+d,'cc:'+d]).join(' ')} subject:"${send.subject}"}`;
  const [names,list,...current]=await Promise.all([labels(token),get(token,'/messages?maxResults=20&q='+encodeURIComponent(q)),...seeds.map(m=>get(token,`/messages/${box.ids[m.id].id}?format=minimal`).catch(e=>{if(e.status===404)return {labelIds:['TRASH']};throw e}))]);
  const byId=new Map(names.map(l=>[l.id,l.name])),wanted=mail.tasks.filter(t=>t.rule.label).map(t=>t.rule.label.toLowerCase());
  await Promise.all((list.messages??[]).filter(m=>!cache.has(m.id)).map(async({id})=>{
   const m=await get(token,`/messages/${id}?format=full`),h=n=>m.payload?.headers?.find(x=>x.name.toLowerCase()===n)?.value,subject=h('subject')??'',ref=seeds.find(s=>box.ids[s.id].thread===m.threadId)?.id;
   cache.set(id,{id,name:'You',from:'you',to:addresses(h('to')),cc:addresses(h('cc')),subject,body:typed(plain(m.payload)),at:Number(m.internalDate),folder:'sent',starred:false,labels:[],...(ref?/^\s*(fwd?|fw):/i.test(subject)?{forwardOf:ref}:{replyTo:ref}:{})});
  }));
  const sent=(list.messages??[]).map(m=>cache.get(m.id)).filter(Boolean).sort((a,b)=>b.at-a.at);
  return {mail:{labels:[...mail.data.labels,...names.filter(l=>!box.known.includes(l.id)||wanted.includes(l.name.toLowerCase())).map(l=>l.name)],messages:[...sent,...seeds.map((s,i)=>{const l=current[i].labelIds??[];return {...s,read:!l.includes('UNREAD'),starred:l.includes('STARRED'),folder:folder(l),labels:l.map(x=>byId.get(x)).filter(Boolean)}})]}};
 }
 return {profile,setup,read};
}
// What the learner did between two reads, for the activity log. Kinds only, never contents.
export function mailChanges(before,after){
 const out=[],old=new Map(before.mail.messages.map(m=>[m.id,m]));
 for(const m of after.mail.messages){const o=old.get(m.id);
  if(m.folder==='sent'){if(!o)out.push(m.replyTo?'reply':m.forwardOf?'forward':'send');continue}
  if(!o)continue;if(!o.read&&m.read)out.push('open');if(o.starred!==m.starred)out.push('star');if(o.labels.join()!==m.labels.join())out.push('label');if(o.folder!==m.folder)out.push(m.folder)}
 return out.slice(0,10).map(kind=>({kind}));
}
