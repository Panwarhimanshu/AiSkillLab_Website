import type { CSSProperties } from "react";
import { marks } from "./marks";
import { courses } from "./courses";

// Ported unchanged from the prototype (app.js) so every icon, logo and cover renders identically.
export const graphics: Record<string, string> = {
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
export type IconKey = keyof typeof graphics;
export const iconHtml = (key: string, size = 19, fill = "none") => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${graphics[key]}"/></svg>`;
const otherIcons: Record<string, string> = {presentation:'presentation',gmail:'mail',forms:'list',calendar:'calendar',meet:'video',dashboards:'chart',whatsapp:'chat',crm:'people',erp:'cube',lms:'cap',business:'pin',workspace:'layers',prompting:'chat',notebooklm:'book',research:'search',job:'work',nocode:'layers',integrity:'integrity'};

const toolLogos: Record<string, string> = {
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
export function logoFor(id: string): string {
  if(id==='meet') return `<svg viewBox="0 0 36 24" aria-hidden="true"><g transform="translate(0 2) scale(.83)">${toolLogos.meet}</g><g transform="translate(19 4)"><rect width="16" height="16" rx="4" fill="#2d8cff"/><rect x="3" y="5" width="7" height="6" rx="1.4" fill="white"/><path d="m10 7 3-2v6l-3-2z" fill="white"/></g></svg>`;
  if(toolLogos[id]) return `<svg viewBox="0 0 24 24" aria-hidden="true">${toolLogos[id]}</svg>`;
  if(marks[id]) return `<svg viewBox="0 0 24 24" aria-hidden="true" fill-rule="evenodd" fill="currentColor"><path d="${marks[id]}"/></svg>`;
  return iconHtml(otherIcons[id]||'cube',32);
}
export const logoTone: Record<string, string> = {linkedin:'#0a66c2',canva:'#6554dd',sheets:'#0f9d58',openai:'#087c66'};
const palettes: [string, string][] = [
  ['#c9e6ff','#0965c5'],['#ffeac4','#e48c0c'],['#e4dcff','#7650e6'],['#ffe1de','#d84b40'],
  ['#e7dcff','#723bc4'],['#dce6ff','#2461e0'],['#cceefd','#067bc6'],['#d4f5e2','#07985d'],
  ['#d7ddff','#4e59c9'],['#d6f4de','#04804c'],['#fee5d3','#df661b'],['#dfebff','#2958bc'],
  ['#cfefed','#068c86'],['#fff0c5','#d38a0e'],['#dbeaff','#1674ce'],['#c4f3e6','#098972']
];

const backdrop = [
  '<path d="M-15 91Q28 46 62 76T147 74T235 60T340 39M-10 92Q48 139 95 106T200 80T335 128"/><circle cx="160" cy="83" r="111"/><circle cx="160" cy="83" r="84"/>',
  Array.from({length:8},(_,k)=>'<path transform="translate(0 '+(k*9-32)+')" d="M-20 42C45 39 40 129 120 100S208 20 256 65S310 124 350 84"/>').join(''),
  '<g transform="rotate(-19 160 80)"><rect x="48" y="15" width="225" height="132" rx="12"/><rect x="73" y="28" width="175" height="104" rx="10"/><path d="M48-5V170M273-5V170M0 15H320M0 147H320"/></g>',
  '<path d="M-2 31H325M-2 63H325M-2 95H325M-2 127H325M27 0V160M69 0V160M111 0V160M153 0V160M195 0V160M237 0V160M279 0V160"/>'
];
const elements = [
  '<g fill="white" stroke="none"><circle cx="55" cy="64" r="16"/><circle cx="253" cy="105" r="12"/></g><g fill="currentColor" stroke="none"><circle cx="55" cy="61" r="4"/><path d="M47 72q8-14 16 0Z"/><circle cx="253" cy="102" r="3"/><path d="M247 111q6-11 12 0Z"/><circle cx="219" cy="29" r="4"/><circle cx="90" cy="129" r="4"/></g>',
  '<g stroke="none" fill="white" transform="translate(45 49) rotate(-11)"><rect width="40" height="24" rx="9"/><path d="M8 20v10l9-8"/><g fill="currentColor"><circle cx="11" cy="12" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="29" cy="12" r="2"/></g></g><path d="M234 94h32v18h-6v6l-9-6h-17z" fill="currentColor" opacity=".45"/>',
  '<path d="M55 44l28-10 5 26z" fill="#ffae42" stroke="none"/><circle cx="238" cy="110" r="10" fill="#fd6695" stroke="none"/><path d="M77 119l-6-24 22 15-10 1Z" stroke="white" stroke-width="1.6" fill="currentColor"/><rect x="217" y="34" width="15" height="15" rx="3" fill="#11bdd8" transform="rotate(22 224 41)" stroke="none"/>',
  '<g fill="currentColor" stroke="none" opacity=".5"><rect x="222" y="90" width="10" height="21" rx="2"/><rect x="236" y="74" width="10" height="37" rx="2"/><rect x="250" y="56" width="10" height="55" rx="2"/></g><path d="M26 100 53 76 71 83 104 48" stroke-width="2.8"/><circle cx="53" cy="76" r="4" fill="white"/><circle cx="71" cy="83" r="4" fill="white"/>'
];
const coverTypes: Record<string, number> = { linkedin: 0, openai: 1, canva: 2, sheets: 3 };

export function coverProps(i: number) {
  const id = courses[i].id;
  const [bg, tone] = palettes[i % palettes.length];
  const mark = Object.hasOwn(marks, id) ? marks[id] : null;
  const type = coverTypes[id] ?? (i % 4);
  const inner = `
      <svg class="pattern" viewBox="0 0 320 160" fill="none" stroke="currentColor" preserveAspectRatio="xMidYMid slice">
        <g opacity=".19">${backdrop[type]}</g><g opacity=".75">${elements[type]}</g>
      </svg>
      <span class="coverLogo">${logoFor(id)}</span>
    `;
  return {
    className: `cover art${type} ${mark ? "mark-" + id : ""}`,
    style: { "--wash": bg, "--tone": tone } as CSSProperties,
    inner,
  };
}
