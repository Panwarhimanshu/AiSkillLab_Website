import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { all, code, courses, trackName, tracks } from '../lib/courses';
import { catalogDefaults, useUi, type CatalogState } from '../store';
import { Cards, Heading, Icon } from '../components/ui';
import { useNav } from '../nav';
import type { Track } from '../types';

const size = 24;

export default function Catalog({ search = false }: { search?: boolean }) {
  const { track } = useParams();
  const { old } = useNav();
  const route = search ? 'search' : old === 'workshop' ? 'return' : track;
  const [state, setState] = useState<CatalogState>(() =>
    route === 'return' ? useUi.getState().catalog
      : { ...catalogDefaults, filter: tracks.includes(route as Track) ? route! : 'all' });
  const filterLine = useRef<HTMLDivElement>(null);
  useEffect(() => { useUi.setState({ catalog: state }); }, [state]);

  const update = (patch: Partial<CatalogState>) => setState(s => ({ ...s, ...patch }));

  const q = state.q.trim().toLowerCase();
  const ids = all().filter(i => {
    const c = courses[i];
    if (state.filter !== 'all' && state.filter !== c.track) return false;
    if (state.duration !== 'all' && (c.time <= 30) !== (state.duration === 'short')) return false;
    if (/^a?\d+$/.test(q)) return code[i].toLowerCase() === q;
    const hay = [c.title, c.tool, c.task, c.goal, ...c.steps].join(' ').toLowerCase();
    return q.split(/\s+/).every(s => hay.includes(s));
  });
  if (state.sort === 'name') ids.sort((a, b) => courses[a].tool.localeCompare(courses[b].tool));
  if (state.sort === 'time') ids.sort((a, b) => courses[a].time - courses[b].time);
  const pages = Math.ceil(ids.length / size);
  const page = Math.max(0, Math.min(state.page, pages - 1));
  const offset = page * size;

  return (
    <section className="wrap page catalog">
      <div className="pageTitle">
        <Heading title="Workshops" sub="Find a tool or skill to practice, then follow the steps to complete a project." />
        <Link className="btn secondary" to="/syllabus-view"><Icon name="file" /> View syllabus</Link>
      </div>
      <div className="searchRow">
        <label><Icon name="search" size={20} /><input type="search" aria-label="Search workshops" placeholder="Search by tool, topic or workshop code…" value={state.q} onChange={e => update({ q: e.target.value, page: 0 })} /></label>
        <select id="duration" aria-label="Filter by length" value={state.duration} onChange={e => update({ duration: e.target.value, page: 0 })}><option value="all">Any duration</option><option value="short">30 min or less</option><option value="long">Over 30 min</option></select>
        <select id="sort" aria-label="Sort by" value={state.sort} onChange={e => update({ sort: e.target.value, page: 0 })}><option value="default">Syllabus order</option><option value="name">Name A–Z</option><option value="time">Shortest first</option></select>
      </div>
      <div className="filterLine" ref={filterLine}>
        <div className="filterGroup">
          <button data-filter="all" aria-pressed={state.filter === 'all'} onClick={() => update({ filter: 'all', page: 0 })}>All workshops</button>
          {tracks.map(t => <button key={t} data-filter={t} aria-pressed={state.filter === t} onClick={() => update({ filter: t, page: 0 })}>{trackName(t)}</button>)}
        </div>
        <span id="match" role="status">{ids.length + ' workshop' + (ids.length === 1 ? '' : 's')}</span>
      </div>
      <div id="display">
        {ids.length ? (
          <>
            <Cards indices={ids.slice(offset, offset + size)} from="catalog" />
            {pages > 1 ? (
              <div className="pages">
                {Array.from({ length: pages }, (_, n) => (
                  <button key={n} data-page={n} aria-label={`Page ${n + 1}`} aria-pressed={n === page}
                    onClick={() => { update({ page: n }); filterLine.current?.scrollIntoView({ block: 'start' }); }}>{n + 1}</button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <div className="empty"><h3>No workshops found</h3><p>Try a different word or remove the filters.</p><button className="btn" data-clear onClick={() => setState(catalogDefaults)}>Clear filters</button></div>
        )}
      </div>
    </section>
  );
}
