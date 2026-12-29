// Practice mailbox. Runs only in the server's headless browser, and never sends real email.
import './mail.css';
const $=id=>document.getElementById(id),notify=(type,data={})=>window.academyNotify?.({type,...data});
const el=(tag,props={},...kids)=>{const {aria,...rest}=props,n=Object.assign(document.createElement(tag),rest);for(const [k,v] of Object.entries(aria??{}))n.setAttribute('aria-'+k,v);n.append(...kids.filter(k=>k!=null&&k!==false));return n};
const FOLDERS=[['inbox','Inbox'],['starred','Starred'],['sent','Sent'],['archive','Archive'],['spam','Spam'],['trash','Bin']];
let S={messages:[],labels:[],seq:1},view={folder:'inbox',open:null,menu:false,naming:false},draft=null,query='',clip='';
const find=id=>S.messages.find(m=>m.id===id);
let timer;const changed=kind=>{render();notify('change',{edits:kind?[{kind}]:[]})};
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>{$('toast').hidden=true},3500)}
const shown=()=>S.messages.filter(m=>query?(m.name+m.from+m.to+m.subject+m.body).toLowerCase().includes(query)&&!['spam','trash'].includes(m.folder):view.folder.startsWith('label:')?m.labels.includes(view.folder.slice(6))&&m.folder!=='trash':view.folder==='starred'?m.starred&&m.folder!=='trash':m.folder===view.folder);
function go(folder){view={folder,open:null,menu:false,naming:false};query='';$('search').value='';render()}
function move(m,folder){m.folder=folder;view.open=null;view.menu=false;toast({archive:'Email archived',spam:'Reported as spam',trash:'Email moved to the bin',inbox:'Moved to the inbox'}[folder]);changed(folder)}
function star(m){m.starred=!m.starred;changed('star')}
function side(){
 const nav=(id,label,count)=>el('button',{className:'nav'+(view.folder===id&&!query?' on':''),onclick:()=>go(id)},el('span',{textContent:label}),count?String(count):'');
 const kids=[el('button',{className:'new',textContent:'Compose',onclick:()=>compose({kind:'send'})}),...FOLDERS.map(([id,label])=>nav(id,label,id==='inbox'?S.messages.filter(m=>m.folder==='inbox'&&!m.read).length:0)),
  el('div',{className:'head'},'Labels',el('button',{textContent:'+',title:'Create label',aria:{label:'Create label'},onclick:()=>{view.naming=true;render();$('side').querySelector('form input').focus()}}))];
 if(view.naming){const input=el('input',{maxLength:30,placeholder:'Label name',aria:{label:'Label name'}});kids.push(el('form',{onsubmit:e=>{e.preventDefault();const name=input.value.trim();if(!name)return;view.naming=false;if(S.labels.some(l=>l.toLowerCase()===name.toLowerCase())){toast('That label already exists');return render()}S.labels.push(name);toast('Label created');changed('label')}},input))}
 $('side').replaceChildren(...kids,...S.labels.map(l=>nav('label:'+l,l)));
}
const starButton=m=>el('button',{className:'star'+(m.starred?' on':''),textContent:m.starred?'★':'☆',title:m.starred?'Starred':'Not starred',aria:{label:'Star '+m.subject,pressed:m.starred},onclick:()=>star(m)});
function rows(){
 const all=shown();if(!all.length)return [el('p',{className:'empty',textContent:query?'No emails match your search.':'Nothing here.'})];
 return all.map(m=>el('div',{className:'row'+(m.read?'':' new-mail')},starButton(m),el('button',{className:'open',aria:{label:'Open '+m.subject},onclick:()=>{view.open=m.id;view.menu=false;m.read=true;$('main').scrollTop=0;changed('open')}},el('span',{textContent:m.folder==='sent'?'To: '+m.to.join(', '):m.name}),el('span',{},...m.labels.map(l=>el('span',{className:'chip',textContent:l})),m.subject||'(no subject)',el('i',{textContent:' – '+m.body.replace(/\s+/g,' ')})),el('time',{textContent:m.time}))));
}
function message(m){
 const b=(textContent,onclick)=>el('button',{textContent,onclick}),sent=m.folder==='sent',menu=el('div',{className:'menu'},b('Label',()=>{view.menu=!view.menu;render()}));
 if(view.menu)menu.append(el('div',{},...S.labels.map(l=>el('label',{},el('input',{type:'checkbox',checked:m.labels.includes(l),onchange:()=>{m.labels=m.labels.includes(l)?m.labels.filter(x=>x!==l):[...m.labels,l];changed('label')}}),l))));
 return [el('div',{className:'bar'},b('← Back',()=>{view.open=null;render()}),m.folder!=='inbox'&&!sent&&b('Move to inbox',()=>move(m,'inbox')),m.folder==='inbox'&&b('Archive',()=>move(m,'archive')),!sent&&m.folder!=='spam'&&b('Report spam',()=>move(m,'spam')),m.folder!=='trash'&&!sent&&b('Delete',()=>move(m,'trash')),menu),
  el('article',{},el('h1',{},m.subject||'(no subject)',' ',...m.labels.map(l=>el('span',{className:'chip',textContent:l}))),el('div',{className:'from'},el('span',{className:'face',textContent:m.name[0]}),el('div',{},el('b',{textContent:m.name}),el('small',{textContent:sent?`to ${m.to.join(', ')}${m.cc.length?', cc '+m.cc.join(', '):''}`:m.from})),el('time',{textContent:m.time}),starButton(m)),el('div',{className:'text',textContent:m.body}),m.attachment&&el('div',{className:'file',textContent:'📎 '+m.attachment}),
   !sent&&el('div',{className:'foot'},b('Reply',()=>compose({kind:'reply',ref:m.id,to:m.from,subject:'Re: '+m.subject})),b('Forward',()=>compose({kind:'forward',ref:m.id,subject:'Fwd: '+m.subject,body:`\n\n---------- Forwarded message ----------\nFrom: ${m.name}\nSubject: ${m.subject}\n\n${m.body}`}))))];
}
function render(){side();const m=view.open&&find(view.open);$('main').replaceChildren(...(m?message(m):rows()))}
function compose(d){draft={to:'',cc:'',subject:'',body:'',...d};box();$('compose').querySelector(d.kind==='reply'?'textarea':'input').focus()}
let saving;const keep=()=>{clearTimeout(saving);saving=setTimeout(()=>notify('change',{edits:[]}),800)};
function box(){
 if(!draft)return $('compose').replaceChildren();
 const field=(key,label)=>el('label',{},el('span',{textContent:label}),el('input',{value:draft[key],aria:{label},autocomplete:'off',oninput:e=>{draft[key]=e.target.value;keep()}})),bad=el('span',{className:'bad'});
 const close=()=>{draft=null;box();notify('change',{edits:[]})};
 const send=()=>{
  const parse=v=>v.split(/[,;]/).map(x=>x.trim()).filter(Boolean),to=parse(draft.to),cc=parse(draft.cc),wrong=[...to,...cc].find(a=>!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a));
  if(!to.length)return bad.textContent='Add at least one address in To.';if(wrong)return bad.textContent=`"${wrong.slice(0,40)}" is not an email address.`;
  S.messages.unshift({id:'s'+S.seq++,name:'You',from:'you@academy.example',to,cc,subject:draft.subject.trim(),body:draft.body,time:'Now',folder:'sent',read:true,starred:false,labels:[],...(draft.kind==='reply'?{replyTo:draft.ref}:draft.kind==='forward'?{forwardOf:draft.ref}:{})});
  const kind=draft.kind;draft=null;box();toast('Email sent (practice only)');changed(kind);
 };
 $('compose').replaceChildren(el('section',{className:'box',aria:{label:'Write email'}},el('h2',{},{reply:'Reply',forward:'Forward'}[draft.kind]??'New email',el('button',{textContent:'×',title:'Discard',aria:{label:'Close'},onclick:close})),field('to','To'),field('cc','Cc'),field('subject','Subject'),el('textarea',{value:draft.body,aria:{label:'Message'},maxLength:5000,oninput:e=>{draft.body=e.target.value;keep()}}),el('div',{className:'act'},el('button',{className:'send',textContent:'Send',onclick:send}),el('button',{className:'plain',textContent:'Discard',onclick:close}),bad)));
}
$('search').onkeydown=e=>{if(e.key==='Enter'){query=e.target.value.trim().toLowerCase();view.open=null;changed(query?'search':null)}};
let cursor='';document.addEventListener('mousemove',e=>{let c=getComputedStyle(e.target).cursor;if(c==='auto')c=/^(INPUT|TEXTAREA)$/.test(e.target.tagName)?'text':'default';if(c!==cursor){cursor=c;notify('cursor',{cursor:c})}},{passive:true});
const field=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)?document.activeElement:null;
window.academy={ready:true,
 load(state,activity){S=structuredClone(state?.mail??{messages:activity.data.messages,labels:activity.data.labels,seq:1});draft=state?.draft??null;view={folder:'inbox',open:null,menu:false,naming:false};render();box();return true},
 state:()=>({mail:S,draft}),evidence:()=>({mail:{messages:S.messages,labels:S.labels}}),select(){},editing:()=>!!field(),
 async copy(){const f=field();clip=f?f.value.slice(f.selectionStart,f.selectionEnd):String(getSelection());return clip},async paste(){}};
