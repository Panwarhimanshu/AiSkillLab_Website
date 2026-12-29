// The built-in email activity: fictional messages, tasks, checks and hints. No real mailbox is involved.
const m=(id,name,from,subject,time,body,extra={})=>({id,name,from,to:['you@academy.example'],cc:[],subject,time,body,folder:'inbox',read:false,starred:false,labels:[],...extra});
const messages=[
 m('m1','Omar Haddad','omar@academy.example','Team meeting on Thursday','10:24 AM','Hi,\n\nWe are meeting on Thursday at 3 PM in Room 2 to plan the open day. Can you attend?\n\nPlease let me know today.\n\nOmar'),
 m('m2','Priya Shah','priya@academy.example','Budget approval needed by Friday','9:42 AM','Hello,\n\nThe open day budget needs your approval by Friday. I have attached the summary.\n\nThanks,\nPriya',{attachment:'budget-summary.pdf'}),
 m('m3','Mailbox Support','support@mailbox-verify.example','URGENT: your mailbox closes today','9:15 AM','Dear user,\n\nYour mailbox will be closed today. Send us your password now to keep your account.\n\nMailbox Support Team'),
 m('m4','City Power Billing','billing@citypower.example','Your December invoice','8:50 AM','Dear customer,\n\nYour invoice for December is ready. The amount due is 2,450. Please pay by 10 January.\n\nCity Power',{attachment:'invoice-december.pdf'}),
 m('m5','Daily Deals','news@dailydeals.example','50 offers you will love this week','8:05 AM','This week: shoes, bags, headphones and more. Offers end on Sunday.\n\nYou receive this newsletter because you signed up at Daily Deals.'),
 m('m6','Lena Fischer','lena@academy.example','Photos from the workshop','Yesterday','Hi all,\n\nThe workshop photos are in the shared folder. Thank you for coming!\n\nLena',{read:true}),
 m('m7','Academy Library','library@academy.example','Book due next week','Yesterday','Hello,\n\n"Spreadsheets Made Simple" is due next Wednesday. You can renew it once.\n\nAcademy Library',{read:true})];
const get=id=>messages.find(x=>x.id===id);
const task=(id,title,target,instructions,rule)=>({id,title,type:'Email',target,instructions,rule});
export const mail={id:'mail',app:'mail',title:'Email essentials',data:{messages,labels:['Work']},cells:[],tasks:[
 task('EM_STAR_01','Star an important email','Inbox','Priya needs a budget approval. Star her email so you can find it later.',{kind:'mail_star',message:'m2'}),
 task('EM_REPLY_02','Reply to an email','Inbox','Reply to Omar about Thursday\'s meeting. Say that you will attend.',{kind:'mail_reply',message:'m1',words:['attend','will be there','i will come','see you'],say:'that you will attend'}),
 task('EM_SEND_03','Write a new email','Compose','Write a new email to hr@academy.example and copy (Cc) omar@academy.example. Use the subject "Leave request" and ask for a day off.',{kind:'mail_send',to:['hr@academy.example'],cc:['omar@academy.example'],subject:'Leave request',words:['day off','leave','day'],say:'the day off'}),
 task('EM_LABEL_04','Organise with a label','Labels','Create a label called "Invoices" and add it to the City Power invoice.',{kind:'mail_label',message:'m4',label:'Invoices'}),
 task('EM_ARCHIVE_05','Archive a newsletter','Inbox','You have read the Daily Deals newsletter. Archive it, so it leaves the inbox but is not deleted.',{kind:'mail_move',message:'m5',folder:'archive'}),
 task('EM_SPAM_06','Report a suspicious email','Inbox','One email asks for your password. Report it as spam.',{kind:'mail_move',message:'m3',folder:'spam',secret:true})]};
const FOLDER={inbox:'Inbox',archive:'Archive',spam:'Spam',trash:'Bin'},ACTION={archive:'Archive',spam:'Report spam'};
const norm=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
const list=a=>[...new Set((a??[]).map(norm))].sort().join(',');
const has=(body,words)=>words.some(w=>norm(body).includes(w));
const res=(sig,code,text)=>({ok:code==='OK',sig,code,text});
const none=res('','NOT_STARTED',null);
const CHECKS={
 mail_star(r,{messages:all}){
  if(all.find(x=>x.id===r.message)?.starred)return res('ok','OK',null);
  const other=all.filter(x=>x.starred).map(x=>x.id);return other.length?res(other.join(),'WRONG_MESSAGE',`You starred a different email. Star the one from ${get(r.message).name}: "${get(r.message).subject}".`):none;
 },
 mail_reply(r,{messages:all}){
  const src=get(r.message),sent=all.filter(x=>x.folder==='sent'),replies=sent.filter(x=>x.replyTo===r.message);
  if(replies.some(x=>has(x.body,r.words)&&list(x.to).includes(src.from)))return res('ok','OK',null);
  const last=replies[0];if(last)return list(last.to).includes(src.from)?res(last.id,'REPLY_TEXT',`Your reply was sent, but it does not say ${r.say}. Reply again and include that.`):res(last.id,'REPLY_TO',`Your reply did not go to ${src.name}. Keep the address in the To box.`);
  const fresh=sent.find(x=>!x.replyTo&&!x.forwardOf&&list(x.to)===src.from);if(fresh)return res(fresh.id,'NOT_A_REPLY',`You wrote a new email. Open ${src.name}'s email and use Reply, so the conversation stays together.`);
  const fwd=sent.find(x=>x.forwardOf===r.message);return fwd?res(fwd.id,'FORWARDED','You forwarded the email. Use Reply to answer the sender.'):none;
 },
 mail_send(r,{messages:all}){
  const known=new Set(messages.map(x=>x.from)),sent=all.filter(x=>x.folder==='sent'&&!x.replyTo&&!x.forwardOf&&(list(x.to)===list(r.to)||!x.to.every(a=>known.has(norm(a)))));
  const look=x=>{
   if(list(x.to)!==list(r.to))return res(x.id,'TO',`The email went to ${x.to.join(', ').slice(0,60)}. Send it to ${r.to.join(', ')}.`);
   if(list(x.cc)!==list(r.cc))return res(x.id,'CC',x.cc.length?`Check the Cc box. It should contain only ${r.cc.join(', ')}.`:`Nobody was copied. Add ${r.cc.join(', ')} in the Cc box.`);
   if(norm(x.subject)!==norm(r.subject))return res(x.id,'SUBJECT',x.subject.trim()?`The subject should be "${r.subject}".`:`The subject was empty. Use "${r.subject}".`);
   if(!has(x.body,r.words))return res(x.id,'BODY',`Your message does not mention ${r.say}. Say what you are asking for.`);
   return res('ok','OK',null)};
  if(!sent.length)return none;const seen=sent.map(look);return seen.find(x=>x.ok)??seen[0]; // newest first
 },
 mail_label(r,{messages:all,labels}){
  const want=norm(r.label),src=get(r.message);if(all.find(x=>x.id===r.message)?.labels.some(l=>norm(l)===want))return res('ok','OK',null);
  const wrong=all.find(x=>x.id!==r.message&&x.labels.some(l=>norm(l)===want));if(wrong)return res(wrong.id,'WRONG_MESSAGE',`The label is on "${wrong.subject}". Add it to the email from ${src.name}.`);
  if(labels.some(l=>norm(l)===want))return res('moved:label','NOT_APPLIED',`The label is ready. Now add it to the email from ${src.name}.`);
  const made=labels.find(l=>!mail.data.labels.includes(l));return made?res('made:'+made,'LABEL_NAME',`You created "${made}". The label should be called "${r.label}".`):none;
 },
 mail_move(r,{messages:all}){
  const now=all.find(x=>x.id===r.message)?.folder;if(now===r.folder)return res('ok','OK',null);
  if(now!=='inbox')return res('at:'+now,'WRONG_FOLDER',`That email is now in ${FOLDER[now]??now}. Open it there, move it to the inbox, then choose ${ACTION[r.folder]}.`);
  const other=all.filter(x=>x.folder===r.folder).map(x=>x.id);return other.length?res(other.join(),'WRONG_MESSAGE',r.secret?'That was a normal email. Move it back to the inbox, and look for the one that asks for private information.':`You moved a different email. Look for the one from ${get(r.message).name}.`):none;
 }};
export const mailCheck=(rule,state)=>CHECKS[rule.kind](rule,state);
export function mailLadder(r,gmail=false){
 const s=r.message&&get(r.message);
 return {mail_star:()=>['Find the email in the inbox. The star is next to the sender\'s name.',`Look for the email from ${s.name} with the subject "${s.subject}".`,`Step by step: go to Inbox, find ${s.name}'s email, and click the star at the left of that row.`],
  mail_reply:()=>[`Open the email from ${s.name} first. The answer buttons are below the message.`,`Choose Reply, not Compose. Then write ${r.say}.`,`Step by step: open "${s.subject}", click Reply, type "I will attend." and click Send.`],
  mail_send:()=>['Start with the Compose button at the top left.','The main person goes in To. Anyone who only needs a copy goes in Cc.',`Step by step: click Compose, type ${r.to[0]} in To, ${gmail?'click Cc at the end of that line and type ':''}${r.cc[0]}${gmail?'':' in Cc'} and "${r.subject}" in Subject. Write a sentence asking for a day off, then click Send.`],
  mail_label:()=>['Labels are listed on the left. You can create a new one there.',`Click the + next to Labels and name it "${r.label}". Then open the email from ${s.name}.`,`Step by step: click +, type ${r.label}, press Enter. Open "${s.subject}", click ${gmail?'the label icon at the top':'Label'} and choose ${r.label}${gmail?', then Apply':''}.`],
  mail_move:()=>r.secret?['A real company never asks for your password by email. Read who sent each message.','Look for an email that says URGENT and pushes you to act today.',`Step by step: open "${s.subject}" and click Report spam at the top.`]:[`Find the email from ${s.name}. Archiving keeps an email but removes it from the inbox.`,'Open it and look at the buttons above the message.',`Step by step: open "${s.subject}" and click Archive at the top. Do not choose Delete.`]}[r.kind]();
}
