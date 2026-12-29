import React from 'react';
const P={
 dashboard:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
 lab:'M3 5h18v13H3zM3 10h18M9 5v13M8 21h8',chart:'M4 4v16h16M8 16v-4M12.5 16V8M17 16v-6',
 build:'M12 5v14M5 12h14',settings:'M8 16l8-8M9 10l-2 2a4 4 0 0 0 5.6 5.6L15 15M15 14l2-2A4 4 0 0 0 11.4 6.400L9 9',
 tasks:'M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M12 6h8M12 12h8M12 18h8',done:'M4 4h16v16H4zM8 12l3 3 5-6',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2',
 sheet:'M4 4h16v16H4zM4 9.500h16M4 14.800h16M10 4v16',mail:'M3 6h18v13H3zM3 7l9 7 9-7',edit:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',hint:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z',
 menu:'M4 7h16M4 12h16M4 17h10',miss:'M7 7l10 10M17 7L7 17',check:'M5 12.500l4.500 4.500L19 7.500',left:'M14.500 6l-6 6 6 6',right:'M9.500 6l6 6-6 6',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.500 4.500'
};
export const Icon=({name,size=20})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]??P.sheet}/></svg>;
export const eventIcon=type=>({sheet_edit:'edit',ui_action:'menu',hint_shown:'hint',hint_requested:'hint',task_passed:'check',task_attempted:'miss'}[type]??'clock');
