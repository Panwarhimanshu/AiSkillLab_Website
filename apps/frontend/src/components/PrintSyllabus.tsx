import { code, courses, trackIntro, trackName, tracks } from '../lib/courses';
import type { Track } from '../types';
import { Badge, BrandMark } from './ui';

// Print-only sheets (shown by @media print), split into pages of up to eight workshops per track.
const pages: { t: Track; entries: number[] }[] = [];
for (const t of tracks) {
  const indices = courses.map((_, i) => i).filter(i => courses[i].track === t);
  const amount = Math.ceil(indices.length / Math.ceil(indices.length / 8));
  while (indices.length) pages.push({ t, entries: indices.splice(0, amount) });
}

export default function PrintSyllabus() {
  return (
    <div id="syllabus">
      {pages.map(({ t, entries }, n) => (
        <section key={n} className={'sheet ' + t}>
          <div className="printHead"><span className="brand"><BrandMark /></span><span>WORKSHOP SYLLABUS</span></div>
          <h2>{trackName(t)}</h2>
          <p className="outlineIntro">{trackIntro(t)}</p>
          <div className="columns"><span>WORKSHOP &amp; PRACTICE PROJECT</span><span>WHAT YOU’LL MAKE</span></div>
          {entries.map(i => (
            <div key={i} className="unit">
              <Badge i={i} />
              <div><strong>{courses[i].tool}</strong><p>{courses[i].title}</p></div>
              <p>{courses[i].task}</p>
            </div>
          ))}
          <div className="printFoot"><span>{`${courses.length} workshops \u00a0 / \u00a0 ${code[entries[0]]} – ${code[entries[entries.length - 1]]}`}</span><span>{`${n + 1} / ${pages.length}`}</span></div>
        </section>
      ))}
    </div>
  );
}
