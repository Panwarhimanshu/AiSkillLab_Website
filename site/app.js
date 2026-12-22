// Vector paths for the illustrated workshop covers.
const marks = {"openai":"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z","canva":"M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zM6.962 7.68c.754 0 1.337.549 1.405 1.2.069.583-.171 1.097-.822 1.406-.343.171-.48.172-.549.069-.034-.069 0-.137.069-.206.617-.514.617-.926.548-1.508-.034-.378-.308-.618-.583-.618-1.2 0-2.914 2.674-2.674 4.629.103.754.549 1.646 1.509 1.646.308 0 .65-.103.96-.24.5-.264.799-.47 1.097-.8-.073-.885.704-2.046 1.851-2.046.515 0 .926.205.96.583.068.514-.377.582-.514.582s-.378-.034-.378-.17c-.034-.138.309-.07.275-.378-.035-.206-.24-.274-.446-.274-.72 0-1.131.994-1.029 1.611.035.275.172.549.447.549.205 0 .514-.31.617-.755.068-.308.343-.514.583-.514.102 0 .17.034.205.171v.138c-.034.137-.137.548-.102.651 0 .069.034.171.17.171.092 0 .436-.18.777-.459.117-.59.253-1.298.253-1.357.034-.24.137-.48.617-.48.103 0 .171.034.205.171v.138l-.136.617c.445-.583 1.097-.994 1.508-.994.172 0 .309.102.309.274 0 .103 0 .274-.069.446-.137.377-.309.96-.412 1.474 0 .137.035.274.207.274.171 0 .685-.206 1.096-.754l.007-.004c-.002-.068-.007-.134-.007-.202 0-.411.035-.754.104-.994.068-.274.411-.514.617-.514.103 0 .205.069.205.171 0 .035 0 .103-.034.137-.137.446-.24.857-.24 1.269 0 .24.034.582.102.788 0 .034.035.069.07.069.068 0 .548-.445.89-1.028-.308-.206-.48-.549-.48-.96 0-.72.446-1.097.858-1.097.343 0 .617.24.617.72 0 .308-.103.65-.274.96h.102a.77.77 0 0 0 .584-.24.293.293 0 0 1 .134-.117c.335-.425.83-.74 1.41-.74.48 0 .924.205.959.582.068.515-.378.618-.515.618l-.002-.002c-.138 0-.377-.035-.377-.172 0-.137.309-.068.274-.376-.034-.206-.24-.275-.446-.275-.686 0-1.13.891-1.028 1.611.034.275.171.583.445.583.206 0 .515-.308.652-.754.068-.274.343-.514.583-.514.103 0 .17.034.205.171 0 .069 0 .206-.137.652-.17.308-.171.48-.137.617.034.274.171.48.309.583.034.034.068.102.068.102 0 .069-.034.138-.137.138-.034 0-.068 0-.103-.035-.514-.205-.72-.548-.789-.891-.205.24-.445.377-.72.377-.445 0-.89-.411-.96-.926a1.609 1.609 0 0 1 .075-.649c-.203.13-.422.203-.623.203h-.17c-.447.652-.927 1.098-1.27 1.303a.896.896 0 0 1-.377.104c-.068 0-.171-.035-.205-.104-.095-.152-.156-.392-.193-.667-.481.527-1.145.805-1.453.805-.343 0-.548-.206-.582-.55v-.376c.102-.754.377-1.2.377-1.337a.074.074 0 0 0-.069-.07c-.24 0-1.028.824-1.166 1.373l-.103.445c-.068.309-.377.515-.582.515-.103 0-.172-.035-.206-.172v-.137l.046-.233c-.435.31-.87.508-1.075.508-.308 0-.48-.172-.514-.412-.206.274-.445.412-.754.412-.352 0-.696-.24-.862-.593-.244.275-.523.553-.852.764-.48.309-1.028.549-1.68.549-.582 0-1.097-.309-1.371-.583-.412-.377-.651-.96-.686-1.509-.205-1.68.823-3.84 2.4-4.8.378-.205.755-.343 1.132-.343zm9.77 3.291c-.104 0-.172.172-.172.343 0 .274.137.583.309.755a1.74 1.74 0 0 0 .102-.583c0-.343-.137-.515-.24-.515z","linkedin":"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z","sheets":"M5 0h9v6h6v16q0 2-2 2H4q-2 0-2-2V2q0-2 2-2Zm11 0 5 5h-5ZM5 10v10h12V10Zm1.5 1.5h4v2.75h-4Zm5.5 0h3.5v2.75H12Zm-5.5 4.25h4v2.75h-4Zm5.5 0h3.5v2.75H12Z"};
(() => {
  'use strict';
  const lab = window.LAB;
  const $ = s => document.querySelector(s);
  const courses = [...lab.workshops].sort((a,b) => Number(a.track === 'ai') - Number(b.track === 'ai'));
  const tracks = ['digital','ai'].filter(t => courses.some(c => c.track === t));
  const count = t => courses.filter(c => c.track === t).length;
  const nums = {digital:0,ai:0};
  const code = courses.map(c => (c.track === 'ai' ? 'A' : '') + (++nums[c.track]));
  const escapeText = v => String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const e = escapeText;
  const trackName = t => e(lab[t+'Name']);
  const badge = i => '<span class="badge '+courses[i].track+'">'+code[i]+'</span>';
  const graphics = {
    arrow:'M4 12h16m-6-6 6 6-6 6', up:'M5 19 19 5M5 5h14v14',
    down:'M5 9l7 7 7-7', left:'M20 12H4m6-6-6 6 6 6', menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M19 5 5 19',
    search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
    save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
    time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3.5 2',
    list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
    file:'M6 2h9l5 5v14H4V2h2M14 2v6h6M8 12h8M8 16h6',
    print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
    work:'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V4q0-1 1-1h6q1 0 1 1v3M2 11q10 5 20 0M12 12v3',
    cap:'M2 9 12 4l10 5-10 5ZM6 11v6q6 5 12 0v-6M22 9v7',
    check:'M4 12l5 5L20 6', layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V8', mail:'M2 5h20v14H2ZM2 6l10 8 10-8',
    chat:'M4 4h16q2 0 2 2v10q0 2-2 2h-9l-6 4v-4H4q-2 0-2-2V6q0-2 2-2ZM7 9h10M7 13h6',
    people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20q1-6 8-6t8 6M17 5q6 4 0 7M19 15q3 1 3 5',
    calendar:'M3 5h18v16H3ZM7 2v6m10-6v6M3 11h18M7 15h1m4 0h1m4 0h1',
    video:'M3 6h12v12H3ZM15 10l7-4v12l-7-4Z',
    presentation:'M3 4h18v13H3ZM12 17v4m-4 0h8M7 12l3-3 3 2 4-4',
    integrity:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM8 12l3 3 5-6',
    pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10'
  };
  const icon = (key, size=19, fill='none') => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${graphics[key]}"/></svg>`;
  const otherIcons = {presentation:'presentation',gmail:'mail',forms:'list',calendar:'calendar',meet:'video',dashboards:'chart',whatsapp:'chat',crm:'people',erp:'cube',lms:'cap',business:'pin',workspace:'layers',prompting:'chat',notebooklm:'book',research:'search',job:'work',nocode:'layers',integrity:'integrity'};

  const toolLogos = {
    gmail: '<path fill="#4285F4" d="M2 7v14h5V11z"/><path fill="#34A853" d="M17 11v10h5V7z"/><path fill="#EA4335" d="M2 7V4q0-2 2-1l8 6 8-6q2-1 2 1v3l-10 8z"/><path fill="#FBBC04" d="M17 11l5-4V4q0-2-2-1l-3 2z"/><path fill="#C5221F" d="M2 7l5 4V5L4 3Q2 2 2 4z"/>',
    presentation:'<path fill="#f9ab00" d="M5 1h10l5 5v17H5z"/><path fill="#ffe29b" d="M15 1v5h5z"/><rect x="8" y="10" width="9" height="8" rx=".8" fill="white"/><rect x="9.5" y="11.5" width="6" height="5" rx=".3" fill="#f9ab00"/>',
    forms:'<path fill="#7248bd" d="M5 1h10l5 5v17H5z"/><path fill="#b39ddb" d="M15 1v5h5z"/><g fill="white"><circle cx="9" cy="10" r=".9"/><circle cx="9" cy="14" r=".9"/><circle cx="9" cy="18" r=".9"/><rect x="11" y="9.3" width="6" height="1.4" rx=".5"/><rect x="11" y="13.3" width="6" height="1.4" rx=".5"/><rect x="11" y="17.3" width="6" height="1.4" rx=".5"/></g>',
    calendar:'<path fill="#4285F4" d="M2 2h20v20H2z"/><path fill="#fff" d="M6 6h12v12H6z"/><path fill="#34a853" d="M2 18h16v4H2z"/><path fill="#fbbc04" d="M18 6h4v12h-4z"/><path fill="#ea4335" d="M18 18h4l-4 4z"/><text x="12" y="15" fill="#4285f4" text-anchor="middle" font-size="8" font-weight="800" font-family="Arial">31</text>',
    meet:'<path fill="#4285f4" d="M2 5h13v14H2z"/><path fill="#34a853" d="M2 15h13v4H2zM15 9l7-5v16l-7-5z"/><path fill="#fbbc04" d="M10 5h5v5h-5z"/><path fill="#ea4335" d="M2 5h5v5H2z"/><rect x="6" y="9" width="5" height="6" rx=".4" fill="white"/>',
    whatsapp:'<circle cx="12" cy="11.5" r="10" fill="#25d366"/><path fill="#25d366" d="M3 17 1.5 23l6-2z"/><path fill="white" d="M7 6c-2 1-1 5 1 8s6 4 8 3l2-2-4-2-1.5 2c-2-1-3.5-2-4-4l1.5-1z"/>',
    business:'<path fill="#4285f4" d="M3 8h18v14H3z"/><path fill="#f1f3f4" d="M6 12h12v10H6z"/><path fill="#4285f4" d="M10 15h4v7h-4z"/><path fill="#1a73e8" d="M4 2h16l3 7H1z"/><path fill="#8ab4f8" d="M7 2h3L9 9H5zM14 2h3l2 7h-4z"/><path fill="#4285f4" d="M1 9h22v2H1z"/>',
    workspace:'<rect x="2" y="2" width="9" height="9" rx="2" fill="#4285f4"/><rect x="13" y="2" width="9" height="9" rx="2" fill="#ea4335"/><rect x="2" y="13" width="9" height="9" rx="2" fill="#34a853"/><rect x="13" y="13" width="9" height="9" rx="2" fill="#fbbc04"/>',
    notebooklm:'<rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#26252b"/><path d="M6 17V7l12 10V7M9 17V10m6 4V7" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    dashboards:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#6e50e3"/><path d="M6 17h12M8 15v-4m4 4V7m4 8v-6" stroke="white" stroke-width="2" stroke-linecap="round"/>',
    crm:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#e16f47"/><g fill="white"><circle cx="12" cy="8.5" r="3"/><path d="M5.5 18a6.5 6.5 0 0 1 13 0z"/></g>',
    erp:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#167c8b"/><path d="m12 5 7 4-7 4-7-4zm-7 4v7l7 4 7-4V9m-7 4v7" stroke="white" fill="none" stroke-linejoin="round" stroke-width="1.5"/>',
    lms:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#3360d8"/><path fill="white" d="m4 10 8-4 8 4-8 4zM7 13l5 3 5-3v4q-5 4-10 0z"/>',
    prompting:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#8458db"/><path d="M6 7l5 5-5 5m7 0h5" stroke="white" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    research:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#058c92"/><circle cx="10" cy="10" r="4" stroke="white" stroke-width="2" fill="none"/><path d="m13 13 5 5" stroke="white" stroke-width="2" stroke-linecap="round"/>',
    job:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#df8d28"/><path d="M5 10h14v8H5zM9 10V7h6v3M5 13h14" stroke="white" fill="none" stroke-width="1.7" stroke-linejoin="round"/>',
    nocode:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#8a4ecc"/><path fill="white" d="M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z"/>',
    integrity:'<rect x="2" y="2" width="20" height="20" rx="5" fill="#16865b"/><path d="m12 5 6 2v5q0 5-6 7-6-2-6-7V7zm-3 7 2 2 4-4" stroke="white" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'
  };
  function logoFor(id) {
    if(id==='meet') return `<svg viewBox="0 0 36 24" aria-hidden="true"><g transform="translate(0 2) scale(.83)">${toolLogos.meet}</g><g transform="translate(19 4)"><rect width="16" height="16" rx="4" fill="#2d8cff"/><rect x="3" y="5" width="7" height="6" rx="1.4" fill="white"/><path d="m10 7 3-2v6l-3-2z" fill="white"/></g></svg>`;
    if(toolLogos[id]) return `<svg viewBox="0 0 24 24" aria-hidden="true">${toolLogos[id]}</svg>`;
    if(marks[id]) return `<svg viewBox="0 0 24 24" aria-hidden="true" fill-rule="evenodd" fill="currentColor"><path d="${marks[id]}"/></svg>`;
    return icon(otherIcons[id]||'cube',32);
  }
  const logoTone={linkedin:'#0a66c2',canva:'#6554dd',sheets:'#0f9d58',openai:'#087c66'};
  function skillLogo(i){const id=courses[i].id;return `<span class="skillLogo" style="color:${logoTone[id]||'#252b42'}">${logoFor(id)}</span>`}
  const palettes = [
    ['#c9e6ff','#0965c5'],['#ffeac4','#e48c0c'],['#e4dcff','#7650e6'],['#ffe1de','#d84b40'],
    ['#e7dcff','#723bc4'],['#dce6ff','#2461e0'],['#cceefd','#067bc6'],['#d4f5e2','#07985d'],
    ['#d7ddff','#4e59c9'],['#d6f4de','#04804c'],['#fee5d3','#df661b'],['#dfebff','#2958bc'],
    ['#cfefed','#068c86'],['#fff0c5','#d38a0e'],['#dbeaff','#1674ce'],['#c4f3e6','#098972']
  ];
  function cover(i) {
    const c = courses[i], id = c.id;
    const [bg,tone] = palettes[i % palettes.length];
    const mark = Object.hasOwn(marks,id) ? marks[id] : null;
    const logo = logoFor(id);
    const backdrop = [
      '<path d="M-15 91Q28 46 62 76T147 74T235 60T340 39M-10 92Q48 139 95 106T200 80T335 128"/><circle cx="160" cy="83" r="111"/><circle cx="160" cy="83" r="84"/>',
      Array.from({length:8},(_,k)=>'<path transform="translate(0 '+(k*9-32)+')" d="M-20 42C45 39 40 129 120 100S208 20 256 65S310 124 350 84"/>').join(''),
      '<g transform="rotate(-19 160 80)"><rect x="48" y="15" width="225" height="132" rx="12"/><rect x="73" y="28" width="175" height="104" rx="10"/><path d="M48-5V170M273-5V170M0 15H320M0 147H320"/></g>',
      '<path d="M-2 31H325M-2 63H325M-2 95H325M-2 127H325M27 0V160M69 0V160M111 0V160M153 0V160M195 0V160M237 0V160M279 0V160"/>'
    ];
    const type = ({linkedin:0,openai:1,canva:2,sheets:3})[id] ?? (i%4);
    const elements = [
      '<g fill="white" stroke="none"><circle cx="55" cy="64" r="16"/><circle cx="253" cy="105" r="12"/></g><g fill="currentColor" stroke="none"><circle cx="55" cy="61" r="4"/><path d="M47 72q8-14 16 0Z"/><circle cx="253" cy="102" r="3"/><path d="M247 111q6-11 12 0Z"/><circle cx="219" cy="29" r="4"/><circle cx="90" cy="129" r="4"/></g>',
      '<g stroke="none" fill="white" transform="translate(45 49) rotate(-11)"><rect width="40" height="24" rx="9"/><path d="M8 20v10l9-8"/><g fill="currentColor"><circle cx="11" cy="12" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="29" cy="12" r="2"/></g></g><path d="M234 94h32v18h-6v6l-9-6h-17z" fill="currentColor" opacity=".45"/>',
      '<path d="M55 44l28-10 5 26z" fill="#ffae42" stroke="none"/><circle cx="238" cy="110" r="10" fill="#fd6695" stroke="none"/><path d="M77 119l-6-24 22 15-10 1Z" stroke="white" stroke-width="1.6" fill="currentColor"/><rect x="217" y="34" width="15" height="15" rx="3" fill="#11bdd8" transform="rotate(22 224 41)" stroke="none"/>',
      '<g fill="currentColor" stroke="none" opacity=".5"><rect x="222" y="90" width="10" height="21" rx="2"/><rect x="236" y="74" width="10" height="37" rx="2"/><rect x="250" y="56" width="10" height="55" rx="2"/></g><path d="M26 100 53 76 71 83 104 48" stroke-width="2.8"/><circle cx="53" cy="76" r="4" fill="white"/><circle cx="71" cy="83" r="4" fill="white"/>'
    ];
    return `<div class="cover art${type} ${mark?'mark-'+e(id):''}" aria-hidden="true" style="--wash:${bg};--tone:${tone}">
      <svg class="pattern" viewBox="0 0 320 160" fill="none" stroke="currentColor" preserveAspectRatio="xMidYMid slice">
        <g opacity=".19">${backdrop[type]}</g><g opacity=".75">${elements[type]}</g>
      </svg>
      <span class="coverLogo">${logo}</span>
    </div>`;
  }
  const main = $('main');
  const image = $('#art').content.querySelector('img');
  if (/^data:image\/(webp|png|jpeg);base64,/i.test(lab.image)) image.src = lab.image;
  for (const [key,value] of Object.entries(lab.colors)) {
    if (/^#[a-f0-9]{6}$/i.test(value)) document.body.style.setProperty('--'+key,value);
  }
  $('.brand span').textContent = lab.name;
  $('.searchShortcut').innerHTML = icon('search',21);
  $('.library').innerHTML = icon('book') + '<span>My learning</span>';
  const accountLink = document.querySelector('.accountLink');
  $('#menu').innerHTML = icon('menu',23);
  $('.foot').innerHTML = `<a class="brand" href="#home">${$('.brand').innerHTML}</a>
    <div><a href="#workshops">Workshops</a><a href="#tracks">Learning tracks</a>
    <a href="#syllabus-view">Syllabus</a><a href="#about">About the lab</a></div>
    <a class="toTop" href="#home" data-scroll>Back to top ↑</a>`;
  const storageKey = 'skill-lab-bookmarks-v1', progressKey = 'skill-lab-steps-v1';
  let saved = new Set(), progress = {}, temporary = false;
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) || '[]');
    saved = new Set(ids.filter(id => courses.some(c=>c.id===id)));
    progress = JSON.parse(localStorage.getItem(progressKey) || '{}') || {};
  } catch {temporary = true;}
  let tier='guest', advanced={};
  try { const value=localStorage.getItem('skill-lab-demo-tier'); if(['free','premium'].includes(value))tier=value; advanced=JSON.parse(localStorage.getItem('skill-lab-advanced-v2')||'{}'); } catch{}
  let afterLogin='learning', pendingSave=null;
  const isGuest=()=>tier==='guest';
  function updateAccount(){
    accountLink.textContent=isGuest()?'Log in':tier==='premium'?'Premium':'My account';
    accountLink.href=isGuest()?'#login':'#account';
    document.querySelector('.library').style.display=isGuest()?'none':'';
  }
  function setTier(value){tier=value;try{localStorage.setItem('skill-lab-demo-tier',tier)}catch{}updateAccount()}
  updateAccount();
  function go(hash){if(window.top!==window || location.hash==='#'+hash)navigate(hash);else location.hash=hash}
  function persist() {
    try {
      localStorage.setItem(storageKey,JSON.stringify([...saved]));
      localStorage.setItem(progressKey,JSON.stringify(progress));
    } catch {temporary=true;}
  }
  const done = c => c.steps.filter((s,j)=>progress[c.id]?.[j]).length;
  let timeout;
  function toast(text) {
    clearTimeout(timeout);
    $('#toast').textContent = text;
    timeout=setTimeout(()=>$('#toast').textContent='',2600);
  }
  function saveButton(i,large=false) {
    const c=courses[i], active=saved.has(c.id);
    return `<button class="save${large?' secondary btn':''}" data-save="${i}" aria-label="${active?'Remove from saved':'Save workshop'} · ${e(c.tool)}" aria-pressed="${active}">
      ${icon('save',18,active?'currentColor':'none')}${large?(active?'Saved':'Save workshop'):''}</button>`;
  }
  const topic = i => `<span class="kicker ${courses[i].track}">${courses[i].track==='ai'?'AI &amp; academic':'Digital &amp; workplace'}</span>`;
  const clock = c => `<span class="clock">${icon('time',15)} ${e(c.time)} min</span>`;
  function cards(indices,from) {
    return `<div class="cards">${indices.map(i=>{
      const c=courses[i], completed=done(c);
      return `<article class="card">
        <a href="#workshop/${i}/${from}">
          ${cover(i)}
          <div class="info">
            <div class="meta">${topic(i)}${clock(c)}</div>
            <h3>${e(c.tool)}</h3><p>${e(c.title)}</p>
            ${completed?`<div class="miniProgress">${completed===c.steps.length?'Completed':completed+' of '+c.steps.length+' steps'}<progress value="${completed}" max="${c.steps.length}"></progress></div>`:''}
          </div>
        </a>${saveButton(i)}</article>`;
    }).join('')}</div>`;
  }
  function trackCards(){
    return `<div class="tracks">${tracks.map(t=>`
      <a class="track ${t}" href="#workshops/${t}">
        <div class="trackTop">${icon(t==='ai'?'cap':'work',28)} ${count(t)} workshops</div>
        <h3>${trackName(t)}</h3><p>${e(lab[t+'Intro'])}</p>
        <span class="trackLink">Explore track ${icon('arrow')}</span>
      </a>`).join('')}</div>`;
  }
  const heroButtons = () => `<div class="heroActions"><a class="btn" href="#workshops">${e(lab.cta)} ${icon('arrow')}</a><a class="secondary btn" href="#plans">Compare plans</a></div>`;
  const demoQuestions=[
    {q:'Which prompt will get you a better answer from AI?',choices:['Write an email.','Write a polite 100-word email asking a professor for deadline feedback.','Do my assignment.'],answer:1,why:'Specific context, a clear task and a constraint make it easier for AI to produce a useful response.'},
    {q:'AI gives you a statistic for an assignment. What should you do?',choices:['Verify it with the original source.','Copy it because it sounds right.','Ask AI to make it sound more certain.'],answer:0,why:'AI can invent information. Checking the original source is a key research skill.'},
    {q:'Which task is a good use of AI as a learning partner?',choices:['Submit generated homework without checking.','Share someone’s private details.','Ask for feedback on your own draft.'],answer:2,why:'Feedback helps you improve your own work while retaining ownership and protecting privacy.'}
  ];
  let demoIndex=0,demoChoice=null,demoCorrect=0,demoFinished=false;
  function demoMarkup(){
    if(demoFinished)return `<div class="demoDone"><div class="doneMark">✓</div><h3>Nice start!</h3><p>You got ${demoCorrect} of ${demoQuestions.length} questions right. Put those skills into practice with a real project.</p><a class="btn" href="#workshop/${Math.max(0,courses.findIndex(c=>c.id==='openai'))}/home">Try a ChatGPT workshop ${icon('arrow')}</a><button class="plain" data-demo-restart>Try again</button></div>`;
    const q=demoQuestions[demoIndex];
    return `<div class="demoHead"><div class="demoIcon">${logoFor('openai')}</div><div><strong>AI quick challenge</strong><small>Question ${demoIndex+1} of ${demoQuestions.length}</small></div><span class="demoFree">Free practice</span></div><div class="demoProgress">${demoQuestions.map((_,i)=>`<span class="${i<=demoIndex?'filled':''}"></span>`).join('')}</div><h3>${q.q}</h3><div class="answers">${q.choices.map((a,i)=>`<button data-answer="${i}" ${demoChoice!==null?'disabled':''} class="answer ${demoChoice!==null&&i===q.answer?'correct':''} ${demoChoice===i&&i!==q.answer?'incorrect':''}"><span>${String.fromCharCode(65+i)}</span>${e(a)}${demoChoice!==null&&i===q.answer?'<b>✓</b>':''}</button>`).join('')}</div>${demoChoice!==null?`<div class="demoFeedback" role="status"><strong>${demoChoice===q.answer?'Correct!':'Good try.'}</strong> ${q.why}</div><button class="btn demoNext" data-demo-next>${demoIndex===demoQuestions.length-1?'See result':'Next question'} ${icon('arrow',16)}</button>`:'<p class="demoHint">Select an answer to get instant feedback.</p>'}`;
  }
  function planCards(full=false){
    const plans=[
      {kind:'guest',name:'Explore',price:'Free',desc:'Start now, without an account.',bullets:['Try the interactive quick challenge','See all '+courses.length+' workshop logos and goals','Try the first step of every workshop'],action:'Start learning',href:'#workshops'},
      {kind:'free',name:'Free account',price:'Free',desc:'Build skills at your own pace.',bullets:['Complete all '+courses.length+' core workshops','Save workshops and track progress','Follow both learning tracks'],action:isGuest()?'Create free account':'My learning',href:isGuest()?'#login':'#learning'},
      {kind:'premium',name:'Premium',price:'Price to be announced',desc:'Go further with more practice.',bullets:['Everything in Free account','Advanced challenge for every workshop','Save practice notes and mark bonus tasks complete'],action:tier==='premium'?'Open my learning':'Preview Premium',href:tier==='premium'?'#learning':'#premium'}
    ];
    return `<div class="planGrid">${plans.map((p,i)=>`<article class="plan ${p.kind}"><div class="planName">${icon(['book','chart','layers'][i],23)} ${p.name}</div><h3>${p.price}</h3><p>${p.desc}</p><ul>${p.bullets.map(b=>`<li>${icon('check',17)}<span>${b}</span></li>`).join('')}</ul><a class="btn ${i===0?'secondary':''}" href="${p.href}">${p.action} ${icon('arrow',17)}</a></article>`).join('')}</div>`;
  }
  function logoGrid(){return `<div class="logoGrid">${courses.map((c,i)=>`<a class="logoTile" href="#workshop/${i}/home">${skillLogo(i)}<span>${e(c.tool)}</span>${icon('arrow',15)}</a>`).join('')}</div>`}
  function home(){
    const featured=['openai','canva','linkedin','sheets'].map(id=>courses.findIndex(c=>c.id===id)).filter(i=>i!==-1);
    main.innerHTML=`
      <section class="hero"><div class="wrap heroGrid"><div class="heroText">
        <div class="eyebrow"><span></span> AI &amp; digital skills for students</div>
        <h1>${e(lab.headline)}<br><b>${e(lab.highlight)}</b></h1>
        <p>${e(lab.intro)}</p>${heroButtons()}
        <div class="heroProof"><span>${icon('check',17)} No account needed to start</span><span>${icon('check',17)} ${courses.length} hands-on workshops</span></div>
      </div><div class="demoFrame"><div id="quickDemo" class="quickDemo">${demoMarkup()}</div></div></div></section>
      ${lab.image&&/^data:image\/(webp|png|jpeg);base64,/i.test(lab.image)?`<section class="wrap optionalArt"><img src="${e(lab.image)}" alt="AI Skill Lab artwork"></section>`:''}
      <section class="wrap toolSection"><div class="sectionHead"><div><h2>Choose a tool. Start learning.</h2><p>Explore the complete library of ${courses.length} skills.</p></div><a href="#workshops">Browse courses ${icon('arrow',18)}</a></div>${logoGrid()}</section>
      <section class="wrap accessSection" id="access"><div class="sectionHead"><div><h2>Learn your way</h2><p>Begin freely. Create an account when you're ready to do more.</p></div><a href="#plans">Compare access ${icon('arrow',18)}</a></div>${planCards()}</section>
      <section class="wrap feature"><div class="sectionHead"><div><h2>Popular starting points</h2><p>Learn by completing useful projects.</p></div><a href="#workshops">All workshops ${icon('arrow',18)}</a></div>${cards(featured,'home')}</section>
      <section class="wrap paths"><div class="sectionHead"><h2>Follow a learning track</h2><a href="#tracks">Compare tracks ${icon('arrow',18)}</a></div>${trackCards()}</section>`;
  }
  function plans(){main.innerHTML=`<section class="wrap page plansPage">${heading('Choose how you learn','Build a skill today. Upgrade only when you want extra practice.')}${planCards(true)}<p class="demoDisclosure">Prototype only: account access and Premium are simulated on this device. Pricing and payment are not connected.</p><a class="back" href="#syllabus-view">${icon('file',17)} View full syllabus</a></section>`}
  function accountPage(kind){
    if(kind==='login'&&!isGuest()){go('account');return}
    const prem=kind==='premium';
    if(kind==='account'){
      main.innerHTML=`<section class="wrap page accountPage"><div class="accountBox"><div class="accountArt">${icon('people',34)}</div><h1>My account</h1><p>You're exploring with ${tier==='premium'?'Premium':'a free account'} demo access on this device.</p><a class="btn" href="#learning">My learning ${icon('arrow')}</a><a class="btn secondary" href="#plans">Compare plans</a><button class="plain" data-sign-out>Return to guest mode</button><small>This prototype does not authenticate or sync an account.</small></div></section>`; return;
    }
    main.innerHTML=`<section class="wrap page accountPage"><div class="accountBox"><div class="accountArt">${icon(prem?'layers':'people',36)}</div><h1>${prem?'Try Premium':'Learn more for free'}</h1><p>${prem?'Preview the extra challenges and practice notes available in the Premium experience.':'Create a demo free account to unlock all workshop steps, progress and bookmarks.'}</p><div class="accountPerks">${(prem?['All core workshops','Advanced challenges','Practice notes']:['Full workshop access','Save your progress','Build your own learning list']).map(b=>`<span>${icon('check',17)} ${b}</span>`).join('')}</div><button class="btn" data-enter-tier="${prem?'premium':'free'}">${prem?'Activate Premium preview':'Continue with free demo account'} ${icon('arrow')}</button><a class="plain" href="#workshops">Continue as guest</a><small>Demo access only. No personal details, real login, payment or subscription required.</small></div></section>`;
  }
  const state = {q:'',page:0,filter:'all',duration:'all',sort:'default'};
  const all = () => [...courses.keys()];
  const heading = (title,sub) => `<div class="heading"><h1>${title}</h1><p>${sub}</p></div>`;
  function filters() {
    return `<div class="filterGroup"><button data-filter="all">All workshops</button>${tracks.map(t=>`<button data-filter="${t}">${trackName(t)}</button>`).join('')}</div>`;
  }
  function catalog(route){
    if(route!=='return') Object.assign(state,{q:'',page:0,filter:tracks.includes(route)?route:'all',duration:'all',sort:'default'});
    main.innerHTML = `<section class="wrap page catalog">
      <div class="pageTitle">${heading('Workshops','Find a tool or skill to practice, then follow the steps to complete a project.')}
      <a class="btn secondary" href="#syllabus-view">${icon('file')} View syllabus</a></div>
      <div class="searchRow"><label>${icon('search',20)}<input type="search" aria-label="Search workshops" placeholder="Search by tool, topic or workshop code…" value="${e(state.q)}"></label>
      <select id="duration" aria-label="Filter by length"><option value="all">Any duration</option><option value="short">30 min or less</option><option value="long">Over 30 min</option></select>
      <select id="sort" aria-label="Sort by"><option value="default">Syllabus order</option><option value="name">Name A–Z</option><option value="time">Shortest first</option></select></div>
      <div class="filterLine">${filters()}<span id="match" role="status"></span></div>
      <div id="display"></div></section>`;
    $('#duration').value=state.duration;
    $('#sort').value=state.sort;
    for(const [selector,key] of [['input','q'],['#duration','duration'],['#sort','sort']]){
      $(selector).oninput=event=>{state[key]=event.target.value;state.page=0;results()};
    }
    results();
    if(route==='search') $('input').focus({preventScroll:true});
  }
  function results(){
    const q=state.q.trim().toLowerCase();
    const ids=all().filter(i=>{
      const c=courses[i];
      if(state.filter!=='all' && state.filter!==c.track) return false;
      if(state.duration!=='all' && (c.time<=30)!==(state.duration==='short'))return false;
      if(/^a?\d+$/.test(q))return code[i].toLowerCase()===q;
      const hay=[c.title,c.tool,c.task,c.goal,...c.steps].join(' ').toLowerCase();
      return q.split(/\s+/).every(s=>hay.includes(s));
    });
    if(state.sort==='name')ids.sort((a,b)=>courses[a].tool.localeCompare(courses[b].tool));
    if(state.sort==='time')ids.sort((a,b)=>courses[a].time-courses[b].time);
    const size=24, pages=Math.ceil(ids.length/size);
    state.page=Math.max(0,Math.min(state.page,pages-1));
    const offset=state.page*size;
    $('#match').textContent=ids.length+' workshop'+(ids.length===1?'':'s');
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===state.filter));
    $('#display').innerHTML=ids.length?cards(ids.slice(offset,offset+size),'catalog')+(pages>1?`<div class="pages">${Array.from({length:pages},(_,n)=>`<button data-page="${n}" aria-label="Page ${n+1}" aria-pressed="${n===state.page}">${n+1}</button>`).join('')}</div>`:''):`<div class="empty"><h3>No workshops found</h3><p>Try a different word or remove the filters.</p><button class="btn" data-clear>Clear filters</button></div>`;
  }
  function syllabus(mode) {
    const print=mode==='syllabus-view';
    const title=print?'Workshop syllabus':'Learning tracks';
    const sub=print?'Browse all '+courses.length+' workshops in order. Times are estimates for each exercise.':'Follow a suggested starting sequence or explore the full set of workshops in each track.';
    const action=print?(window.self===window.top?`<button class="btn secondary" data-print>${icon('print')}Print syllabus</button>`:''):`<a class="btn secondary" href="#workshops">All workshops ${icon('arrow')}</a>`;
    main.innerHTML=`<section class="wrap page">
      <div class="pageTitle">${heading(title,sub)}${action}</div>
      <div class="${print?'outline':'compare'}">${tracks.map(t=>{
        const ids=all().filter(i=>courses[i].track===t);
        const picks=t==='digital'?['linkedin','presentation','sheets']:['integrity','openai','prompting'];
        const list=print?ids:[...new Set([...picks.map(id=>ids.find(i=>courses[i].id===id)).filter(i=>i!=null),...ids])].slice(0,3);
        const lines=list.map(i=>`<a class="lineItem" href="#workshop/${i}/${mode}">${skillLogo(i)}<span><strong>${e(courses[i].tool)}</strong><small>${e(courses[i].title)}</small></span>${clock(courses[i])}${icon('arrow',16)}</a>`).join('');
        return print?`<section class="${t}"><div class="outlineTitle"><h2>${trackName(t)}</h2><span>${count(t)} workshops</span></div><div class="outlineGrid">${lines}</div></section>`:
        `<section class="trackPanel ${t}">
          <div class="track"><div class="trackTop">${icon(t==='ai'?'cap':'work',28)} ${count(t)} workshops</div>
          <h2>${trackName(t)}</h2><p>${e(lab[t+'Intro'])}</p></div>
          <div class="starters"><div class="eyebrow">Start here</div>${lines}
          <a class="trackLink" href="#workshops/${t}">Explore all ${ids.length} workshops ${icon('arrow')}</a></div>
        </section>`;
      }).join('')}</div></section>`;
  }
  const stretch={linkedin:'Tailor your profile headline and project description to two different internship roles. Explain which evidence you changed and why.',presentation:'Prepare a 60-second version of your pitch for a different audience. Compare which details you removed and which evidence you kept.',canva:'Create a second poster for a different audience. Test the two variants with a classmate and record what they noticed first.',gmail:'Draft a professional follow-up for a mentor who did not respond. Compare two subject lines and choose the clearer one.',forms:'Add a branching question, test three different paths, and explain how you would avoid biased responses.',calendar:'Build a week of recurring study blocks and deadlines. Reschedule two conflicting events without losing the reminders.',meet:'Plan a group meeting agenda, assign roles, and write a short post-meeting action summary.',sheets:'Add a second sheet with a summary formula or chart and test how it changes when the source records change.',dashboards:'Create a second view for a different decision-maker. Explain why each selected metric is useful.',whatsapp:'Draft three appropriate business replies for different customer needs, then decide when a human should take over.',crm:'Create ten fictional leads, define a follow-up rule, and identify the records that need action first.',erp:'Draw the path of one fictional purchase from request to receipt. Identify one control to prevent an incorrect entry.',lms:'Design a small learning module with a learning objective, a knowledge check and a completion rule.',business:'Create a fictional business profile update and propose a response to a difficult but reasonable customer review.',workspace:'Build a collaborative workflow using a shared folder, a document and a task schedule. Review the sharing permissions.',openai:'Try two different prompt approaches on the same task. Compare accuracy, usefulness and what still needs verification.',prompting:'Refine a weak prompt in three iterations. Show what you changed and which version met your constraints best.',notebooklm:'Test a question across two sources, find a conflict and explain how the original sources resolve it.',research:'Compare two credible sources on a claim, identify any gaps and write a sourced summary in your own words.',job:'Tailor a fictional résumé to two openings and explain which evidence matches each requirement without inventing experience.',nocode:'Build a second automation path that handles a missing input. Test it with fictional data and note how you recover.',integrity:'Write a short decision guide for when AI assistance is appropriate, with an example of proper disclosure and verification.'};
  function lesson(i,from){
    const c=courses[i];
    const back=({home:['home','Home'],tracks:['tracks','Learning tracks'],catalog:['workshops/return','Workshops'],learning:['learning','My learning'],'syllabus-view':['syllabus-view','Workshop syllabus']})[from]||['workshops','Workshops'];
    const link=c.url && /^https:\/\//i.test(c.url) ? `<a href="${e(c.url)}" target="_blank" rel="noopener noreferrer" class="btn">${e(c.linkLabel||'Open '+c.tool)} ${icon('up',18)}</a>`:'';
    main.innerHTML=`<section class="wrap page lesson">
      <a href="#${back[0]}" class="back">${icon('left',17)} ${back[1]}</a>
      <div class="lessonGrid">
        <div><div class="lessonTag">${badge(i)} ${trackName(c.track)} <span>·</span> ${clock(c)}</div>
          <div class="lessonHeading">${skillLogo(i)}${heading(e(c.tool),e(c.goal))}</div>
          <section class="steps">
            <div class="eyebrow">Practice project</div>
            <h2>${e(c.title)}</h2>
            ${c.steps.map((s,j)=>isGuest()&&j>0?`<div class="step lockedStep"><span class="lockSymbol">${icon('integrity',20)}</span><span><b>Step ${j+1} · Free account</b>Unlock this step by creating a free account.</span></div>`:`<label class="step"><input type="checkbox" data-step="${j}" data-course="${i}" ${progress[c.id]?.[j]?'checked':''}><span><b>Step ${j+1}</b>${e(s)}</span></label>`).join('')}
            ${isGuest()?`<div class="unlockBox"><h3>Keep going — it's free.</h3><p>Unlock the remaining project steps, save your progress and explore every course.</p><button class="btn" data-unlock="${i}">Create free demo account ${icon('arrow',17)}</button></div>`:''}
            ${!isGuest()?`<div class="advancedBox"><div class="advancedTitle"><h3>Advanced practice</h3><span>Premium</span></div>${tier==='premium'?`<p>${e(stretch[c.id]||'Try the project again with a different scenario and reflect on what changed.')}</p><label class="notesLabel">Your practice notes<textarea data-notes="${i}" rows="4" placeholder="What did you try? What would you improve?">${e(advanced[c.id]?.notes||'')}</textarea></label><label class="step"><input type="checkbox" data-advanced="${i}" ${advanced[c.id]?.done?'checked':''}><span>Mark advanced challenge complete</span></label><p class="smallNote">Notes save locally on this device.</p>`:`<p>Take the project one step further with an additional challenge and reflection space.</p><button class="btn secondary" data-premium-course="${i}">Preview Premium ${icon('arrow',17)}</button>`}</div>`:''}
          </section>
        </div>
        <aside class="projectCard">
          ${cover(i)}
          <div class="projectInfo">
            <div id="completion" role="status"></div>
            <h3>What you’ll make</h3><p>${e(c.task)}</p>
            ${link}${saveButton(i,true)}
            <a class="next" href="#workshop/${(i+1)%courses.length}/${e(from)}">${i===courses.length-1?'First':'Next'} workshop ${icon('arrow',17)}</a>
          </div>
        </aside>
      </div></section>`;
    updateProgress(i);
  }
  function updateProgress(i){
    const c=courses[i], n=done(c);
    $('#completion').innerHTML=`<div>${n===c.steps.length?'Workshop complete':n+' of '+c.steps.length+' steps complete'}<span>${Math.round(100*n/c.steps.length)}%</span></div><progress max="${c.steps.length}" value="${n}"></progress>`;
  }
  let category='current';
  function learning(){
    if(isGuest()){afterLogin='learning';accountPage('login');return;}
    const groups={current:all().filter(i=>done(courses[i])>0&&done(courses[i])<courses[i].steps.length),saved:all().filter(i=>saved.has(courses[i].id)),complete:all().filter(i=>done(courses[i])===courses[i].steps.length)};
    const tabs={current:'In progress',saved:'Saved',complete:'Completed'};
    const msg={current:['Start your first step','Check off a project step and you can pick up here later.'],saved:['Keep a workshop for later','Use the bookmark on a workshop to add it here.'],complete:['Finish a project','Check off every step of a workshop to see it here.']};
    main.innerHTML=`<section class="wrap page">
      ${heading('My learning',temporary?'Progress and saved workshops are available for this session.':'Your progress and saved workshops stay in this browser.')}
      ${tier==='premium'?`<div class="premiumSummary"><strong>Premium practice</strong><span>${courses.filter(c=>advanced[c.id]?.done).length} of ${courses.length} advanced challenges complete</span></div>`:''}
      <div class="filterGroup mine">${Object.keys(groups).map(k=>`<button data-group="${k}" aria-pressed="${k===category}">${tabs[k]} (${groups[k].length})</button>`).join('')}</div>
      ${groups[category].length?cards(groups[category],'learning'):`<div class="empty">${icon(category==='saved'?'save':'book',36)}<h3>${msg[category][0]}</h3><p>${msg[category][1]}</p><a class="btn" href="#workshops">Explore workshops ${icon('arrow')}</a></div>`}</section>`;
  }
  function about(){
    main.innerHTML=`<section class="wrap page about">
      <div><div class="eyebrow"><span></span>About the lab</div><h1>${e(lab.name)}</h1>
      <p>${e(lab.about)}</p>${heroButtons()}</div>
      <aside><h2>Student questions</h2>
      ${[['Where should I start?','Pick a goal in the workshop catalog. Every workshop has a project you can try on its own.'],['What do I need?','Use a browser and the tool named in your workshop. Some services require an account. You can practice business workflows with the sample records provided in the steps.'],['Can I use AI for coursework?','Check your instructor’s rules before using any AI tool. Verify claims in the original sources and protect private information.'],['Where is my work saved?','My learning, demo access and practice notes are stored in your browser where storage is available. Save the project itself in the tool you used to create it.']].map(([q,a])=>`<details><summary>${q}${icon('down')}</summary><p>${a}</p></details>`).join('')}
      </aside></section>`;
  }
  let current='', scrollBefore=0;
  function toggleMenu(open) {
    $('#navigation').classList.toggle('open',open);
    $('#menu').setAttribute('aria-expanded',open);
    $('#menu').innerHTML=icon(open?'close':'menu',23);
  }
  function navigate(hash) {
    toggleMenu(false);
    const [page,param,from] = (hash || 'home').split('/');
    const old=current;
    current=page;
    if(page==='workshop' && old!=='workshop') scrollBefore=window.scrollY;
    const key=page==='workshop'||page==='search'||page==='syllabus-view'?'workshops':page;
    for(const a of document.querySelectorAll('header a[href]')){
      if(a.hash==='#'+key)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    main.focus({preventScroll:true});
    if(page==='workshops'||page==='search')catalog(page==='search'?'search':old==='workshop'?'return':param);
    else if(page==='workshop' && Number.isInteger(+param) && courses[+param]) lesson(+param,from||'catalog');
    else if(page==='tracks'||page==='syllabus-view')syllabus(page);
    else if(page==='learning'){
      if(old!=='workshop')category=courses.some(c=>done(c)>0&&done(c)<c.steps.length)?'current':saved.size?'saved':courses.some(c=>done(c)>0)?'complete':'current';
      learning();
    }
    else if(page==='plans') plans();
    else if(['login','premium','account'].includes(page))accountPage(page);
    else if(page==='about') about();
    else home();
    document.title=lab.name+' | '+(main.querySelector('h1')?.innerText.replace(/\n/g,' ') || 'Home');
    window.scrollTo(0,old==='workshop'&&['home','workshops','tracks','syllabus-view','learning'].includes(page)?scrollBefore:0);
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a');
    if(a?.hasAttribute('data-scroll')){event.preventDefault();window.scrollTo(0,0);return}
    if(a?.getAttribute('href')?.startsWith('#') && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      const hash=a.getAttribute('href').slice(1);
      if(window.top!==window || location.hash==='#'+hash)navigate(hash);
      else location.hash=hash;
      return;
    }
    const b=event.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(b.id==='menu')toggleMenu(!$('#navigation').classList.contains('open'));
    if(d.answer!=null && demoChoice===null){demoChoice=+d.answer;if(demoChoice===demoQuestions[demoIndex].answer)demoCorrect++;$('#quickDemo').innerHTML=demoMarkup()}
    if(d.demoNext!=null){if(demoIndex===demoQuestions.length-1)demoFinished=true;else{demoIndex++;demoChoice=null;}$('#quickDemo').innerHTML=demoMarkup()}
    if(d.demoRestart!=null){demoIndex=0;demoChoice=null;demoFinished=false;demoCorrect=0;$('#quickDemo').innerHTML=demoMarkup()}
    if(d.unlock!=null){afterLogin='workshop/'+d.unlock+'/catalog';go('login')}
    if(d.premiumCourse!=null){afterLogin='workshop/'+d.premiumCourse+'/catalog';go('premium')}
    if(d.enterTier){setTier(d.enterTier);if(pendingSave){saved.add(pendingSave);pendingSave=null;persist()}const next=afterLogin;afterLogin='learning';go(next);toast(d.enterTier==='premium'?'Premium preview activated':'Free demo account activated')}
    if(d.signOut!=null){pendingSave=null;setTier('guest');go('home');toast('Returned to guest mode')}
    if(d.filter){state.filter=d.filter;state.page=0;results()}
    if(d.group){category=d.group;learning()}
    if(d.clear!=null)catalog();
    if(d.page!=null){state.page=+d.page;results();$('.filterLine').scrollIntoView({block:'start'})}
    if(d.print!=null)window.print();
    if(d.save!=null){
      const i=+d.save, c=courses[i];
      if(isGuest()){pendingSave=c.id;afterLogin='workshop/'+i+'/catalog';go('login');return;}
      if(saved.has(c.id))saved.delete(c.id);else saved.add(c.id);
      persist();
      if(current==='learning')learning();
      else {
        const parent=b.parentElement;
        b.outerHTML=saveButton(i,b.classList.contains('btn'));
        parent.querySelector('[data-save]').focus({preventScroll:true});
      }
      toast(saved.has(c.id)?(temporary?'Saved for this session':'Saved to My learning'):'Removed from saved');
    }
  });
  document.addEventListener('change',event=>{
    const d=event.target.dataset;
    if(d.advanced!=null){const c=courses[+d.advanced];advanced[c.id]??={};advanced[c.id].done=event.target.checked;try{localStorage.setItem('skill-lab-advanced-v2',JSON.stringify(advanced))}catch{};return;}
    if(d.step==null)return;
    const i=+d.course,c=courses[i];
    if(!Array.isArray(progress[c.id]))progress[c.id]=[];
    progress[c.id][+d.step]=event.target.checked;
    persist();
    updateProgress(i);
    if(done(c)===c.steps.length)toast('Workshop complete');
  });
  document.addEventListener('input',event=>{const i=event.target.dataset.notes;if(i==null)return;const c=courses[+i];advanced[c.id]??={};advanced[c.id].notes=event.target.value;try{localStorage.setItem('skill-lab-advanced-v2',JSON.stringify(advanced))}catch{}});
  document.addEventListener('keydown' ,event=>{if(event.key==='Escape')toggleMenu(false)});
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
  navigate(location.hash.slice(1));
  function makeSyllabus() {
    const pages = [];
    for (const t of tracks) {
      const indices = courses.map((_,i) => i).filter(i => courses[i].track === t);
      const amount = Math.ceil(indices.length / Math.ceil(indices.length / 8));
      while (indices.length) pages.push({t, entries: indices.splice(0,amount)});
    }
    const print = document.createElement('div');
    print.id = 'syllabus';
    print.innerHTML = pages.map(({t,entries},n) => `
      <section class="sheet ${t}">
        <div class="printHead"><span class="brand">${$('.brand').innerHTML}</span><span>WORKSHOP SYLLABUS</span></div>
        <h2>${trackName(t)}</h2>
        <p class="outlineIntro">${escapeText(lab[t + 'Intro'])}</p>
        <div class="columns"><span>WORKSHOP &amp; PRACTICE PROJECT</span><span>WHAT YOU’LL MAKE</span></div>
        ${entries.map(i => `
          <div class="unit">
            ${badge(i)}
            <div><strong>${escapeText(courses[i].tool)}</strong><p>${escapeText(courses[i].title)}</p></div>
            <p>${escapeText(courses[i].task)}</p>
          </div>`).join('')}
        <div class="printFoot"><span>${courses.length} workshops &nbsp; / &nbsp; ${code[entries[0]]} – ${code[entries.at(-1)]}</span><span>${n+1} / ${pages.length}</span></div>
      </section>`).join('');
    document.body.append(print);
  }
  makeSyllabus();
})();
