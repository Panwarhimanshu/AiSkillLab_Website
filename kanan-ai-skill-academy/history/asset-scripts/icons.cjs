const fs=require('fs');const L=p=>JSON.parse(fs.readFileSync(p+'/package/icons.json'));
const J={l:L('logos'),s:L('simple-icons')};
const get=(p,n)=>{const j=J[p],i=j.icons[n];if(!i)throw n;return{b:i.body,w:i.width||j.width||16,h:i.height||j.height||16}};
const mark=(p,n,c,x=8,y=8,s=24)=>{const i=get(p,n);return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 ${i.w} ${i.h}"${c?` color="${c}"`:''}>${i.b}</svg>`};
const tile=(inner,bg='#fff')=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 40 40"><rect width="40" height="40" fill="${bg}"/>${inner}</svg>`;
const g=(d,bg,extra='')=>tile(`<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>${extra}`,bg);
const T={
'gmail':tile(mark('l','google-gmail-2020')),'google-workspace':tile(mark('l','google-drive-2020')),
'google-forms':tile(mark('s','googleforms','#7248B9')),'google-sheets':tile(mark('s','googlesheets','#188038')),
'zoom-google-meet':tile(mark('l','zoom-icon',0,3.5,12,16)+mark('l','google-meet-2020',0,21,12,16)),
'canva':tile(mark('s','canva','#7D2AE8')),'linkedin':tile(mark('l','linkedin-icon')),
'whatsapp-business':tile(mark('l','whatsapp-icon',0,6,6,28)),'google-business-profile':tile(mark('s','googlemybusiness','#4285F4')),
'chatgpt-fundamentals':tile(mark('l','openai-icon','#111')),'claude-fundamentals':tile(mark('l','claude-icon')),
'google-gemini':tile(mark('l','google-gemini-icon')),'notebooklm':tile(mark('s','notebooklm','#111')),
'crm-fundamentals':g('','#2F74C8','<circle cx="19" cy="15.5" r="5" fill="#fff"/><path d="M10 30c0-5.5 4-8.500 9-8.500s9 3 9 8.500z" fill="#fff"/><circle cx="29.500" cy="11" r="3.500" fill="#8FE3BE"/>'),
'erp-fundamentals':g('<path d="M20 9.500l9.500 5.200v10.600L20 30.500l-9.500-5.200V14.700zM10.500 14.700l9.500 5.300 9.500-5.300M20 20v10.500"/>','#177F86'),
'lms-fundamentals':g('<path d="M31.500 17v7"/>','#2B589E','<path d="M20 10.500L6.500 17 20 23.500 33.500 17z" fill="#fff"/><path d="M12.500 22v4.800c2 2 4.600 3 7.500 3s5.500-1 7.500-3V22L20 25.600z" fill="#fff"/>'),
'prompt-engineering':g('<path d="M9.500 12h21v14h-12l-5 4v-4h-4z"/><path d="M14.500 16l3 3-3 3M20.500 22h5"/>','#5B4FC0'),
'ai-job-search':g('<path d="M16 14v-3h8v3"/>','#2470BE','<rect x="9.500" y="14" width="21" height="6" rx="1.500" fill="#fff"/><path d="M10.500 21.500h19V29h-19z" fill="#fff"/><circle cx="28" cy="27" r="4.500" fill="#8FE3BE" stroke="#2470BE" stroke-width="1.500"/><path d="M31.300 30.300l2.500 2.500" stroke="#8FE3BE" stroke-width="2.400" stroke-linecap="round"/>'),
'presentation-making':tile('<path d="M11 6h13l7 7v21H11z" fill="#F9AB00"/><path d="M24 6l7 7h-7z" fill="#D98E00"/><path d="M14.500 18.500h13v10h-13zm2.300 2.300v5.400h8.400v-5.400z" fill="#fff" fill-rule="evenodd"/>'),
'no-code-productivity':g('','#5272CC','<rect x="10" y="10" width="9" height="9" rx="1.800" fill="#fff"/><rect x="21" y="10" width="9" height="9" rx="1.800" fill="#fff"/><rect x="10" y="21" width="9" height="9" rx="1.800" fill="#fff"/><rect x="21" y="21" width="9" height="9" rx="1.800" fill="#8FE3BE"/>'),
'ai-visual-generation':g('','#1B7F93','<rect x="9" y="11" width="22" height="18" rx="2.500" fill="#fff"/><circle cx="15" cy="17" r="2.200" fill="#F4B740"/><path d="M11 27l6-6.500 4 4 3-3 5 5.500z" fill="#49B58A"/>'),
'ai-voice-audio':g('<path d="M10 18v4M14 15v10M18 11v18M22 14.500v11M26 12.500v15M30 18v4"/>','#2F68CC'),
'workflow-automation':g('<path d="M16 13h8M16 27h8M13 16v8M27 16c0 5-3 4-7 4"/><circle cx="13" cy="13" r="3"/><circle cx="27" cy="13" r="3"/><circle cx="13" cy="27" r="3"/><circle cx="27" cy="27" r="3"/>','#12805C'),
'ai-assisted-coding':g('<path d="M14.500 14.500L9 20l5.500 5.500M25.500 14.500L31 20l-5.500 5.500M22 13l-4 14"/>','#22447E')};
const enc=s=>'data:image/svg+xml,'+s.replace(/\s+/g,' ').replace(/"/g,"'").replace(/%/g,'%25').replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E');
fs.writeFileSync('../icons.js','const TOOL_ICONS = {\n'+Object.entries(T).map(([k,v])=>`  ${JSON.stringify(k)}: ${JSON.stringify(enc(v))}`).join(',\n')+'\n};\n');
fs.writeFileSync('prev.html','<body style="background:#dde">'+Object.entries(T).map(([k,v])=>`<div style="display:inline-block;width:110px;text-align:center;font:11px sans-serif;margin:6px"><img width=72 style="border-radius:16px" src="${enc(v)}"><br>${k}</div>`).join(''));
console.log(Object.keys(T).length,fs.statSync('../icons.js').size);
