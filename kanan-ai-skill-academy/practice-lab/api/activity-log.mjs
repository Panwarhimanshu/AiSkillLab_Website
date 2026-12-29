// One plain-language description per tracked event, shared by the lab's log and the xAPI export.
const V='http://adlnet.gov/expapi/verbs/';
const MADE={cell:'Edited cell',style:'Formatted',chart:'Changed a chart',format:'Changed conditional formatting',source_restored:'Tried to change the practice data',open:'Opened an email',search:'Searched the mailbox',star:'Changed a star',reply:'Sent a reply',send:'Sent a new email',forward:'Forwarded an email',label:'Changed labels',archive:'Archived an email',spam:'Reported spam',trash:'Deleted an email',inbox:'Moved an email to the inbox'};
export const ACTIONS=new Set(Object.keys(MADE));
export const HOW={formula:'Typed a formula in',value:'Typed a value in',cleared:'Cleared'};
const CELL=/^[A-Z]{1,2}\d{1,4}$/,NAME=/^[\p{L}\p{N} >&()'’+.,:/%-]{1,85}$/u,whole=(v,max)=>Number.isFinite(v)?Math.min(max,Math.max(0,Math.floor(v))):0;
// Accepts only names of controls, cell addresses and counts; anything else is dropped.
export function cleanAction(a){
 if(['menu','toolbar','shortcut','context'].includes(a?.g))return typeof a.name==='string'&&NAME.test(a.name)?{g:a.g,name:a.name}:null;
 if(a?.g!=='input')return null;const clicks=whole(a.clicks,500),keys=whole(a.keys,2000);if(!clicks&&!keys)return null;
 const cells=Object.fromEntries(Object.entries(a.cells??{}).filter(([k,v])=>CELL.test(k)&&whole(v,500)>0).slice(0,20).map(([k,v])=>[k,whole(v,500)]));return {g:'input',clicks,keys,...(Object.keys(cells).length?{cells}:{})};
}
function actionText(m){
 if(m.g==='menu')return m.name.includes(' > ')?'Chose '+m.name:`Opened the ${m.name} menu`;if(m.g==='toolbar')return 'Used toolbar: '+m.name;if(m.g==='shortcut')return 'Used shortcut: '+m.name;if(m.g==='context')return 'Chose from right-click menu: '+m.name;
 const n=(v,one,many)=>v+' '+(v===1?one:many);return [m.clicks&&n(m.clicks,'click','clicks'),m.keys&&n(m.keys,'key press','key presses')].filter(Boolean).join(' and ');
}
export function describeEvent(e,title){
 const m=e.metadata??{},task=title??'the activity';
 switch(e.event_type){
  case 'sheet_edit':return {verb:[V+'interacted','interacted with'],text:m.kind==='cell'&&HOW[m.how]?HOW[m.how]+' '+m.cell:(MADE[m.kind]??'Made a change')+(m.cell?' '+m.cell:'')+(m.cells>1?` and ${m.cells-1} more`:'')+(m.name?': '+m.name:'')};
  case 'ui_action':return {verb:[V+'interacted','interacted with'],text:actionText(m)};
  case 'hint_shown':return {verb:['urn:academy:verb:received-hint','received a hint for'],text:`Got hint ${m.level??''} for ${task}`+({asked:' (asked for it)',mistake:' (after a mistake)',stuck:' (no progress for a while)'}[m.trigger]??'')};
  case 'hint_requested':return {verb:['urn:academy:verb:received-hint','received a hint for'],text:'Asked for a hint for '+task};
  case 'task_passed':return {verb:[V+'passed','passed'],text:'Completed '+task,result:{success:true,completion:true,score:{scaled:1}}};
  case 'task_attempted':return {verb:[V+'failed','failed'],text:'Made an attempt at '+task+' that was not correct yet',result:{success:false,score:{scaled:0}}};
  case 'task_focus':return {verb:[V+'attempted','attempted'],text:'Opened '+task};
  case 'viewer_connected':return {verb:[V+'initialized','initialized'],text:'Opened the workspace'};
  case 'viewer_disconnected':return {verb:[V+'suspended','suspended'],text:'Left the workspace'};
  default:return null;
 }
}
