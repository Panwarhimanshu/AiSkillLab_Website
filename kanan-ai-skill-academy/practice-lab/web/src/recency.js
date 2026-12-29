// The three ages used wherever tracked changes are shown: green, golden and sky blue.
export const AGES=[['recent','Recent','last 15 minutes'],['old','Old','earlier today'],['past','Past','before today']];
export const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
export const ageOf=(at,now=Date.now())=>now-new Date(at)<=15*60000?'recent':dayKey(at)===dayKey(now)?'old':'past';
export const ago=(at,now=Date.now())=>{const m=Math.max(0,Math.floor((now-new Date(at))/60000));return m<1?'just now':m<60?m+' min ago':dayKey(at)===dayKey(now)?new Date(at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):new Date(at).toLocaleString([],{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})};
export const plural=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
