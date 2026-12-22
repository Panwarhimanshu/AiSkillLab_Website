import { Link } from 'react-router-dom';
import { all, count, courses, indexOf, trackIntro, trackName, tracks } from '../lib/courses';
import { Clock, Heading, Icon, SkillLogo } from '../components/ui';

export default function Syllabus({ mode }: { mode: 'tracks' | 'syllabus-view' }) {
  const print = mode === 'syllabus-view';
  const title = print ? 'Workshop syllabus' : 'Learning tracks';
  const sub = print ? 'Browse all ' + courses.length + ' workshops in order. Times are estimates for each exercise.' : 'Follow a suggested starting sequence or explore the full set of workshops in each track.';
  const action = print
    ? (window.self === window.top ? <button className="btn secondary" data-print onClick={() => window.print()}><Icon name="print" />Print syllabus</button> : null)
    : <Link className="btn secondary" to="/workshops">All workshops <Icon name="arrow" /></Link>;
  return (
    <section className="wrap page">
      <div className="pageTitle"><Heading title={title} sub={sub} />{action}</div>
      <div className={print ? 'outline' : 'compare'}>
        {tracks.map(t => {
          const ids = all().filter(i => courses[i].track === t);
          const picks = t === 'digital' ? ['linkedin', 'presentation', 'sheets'] : ['integrity', 'openai', 'prompting'];
          const list = print ? ids : [...new Set([...picks.map(id => ids.find(i => i === indexOf(id))).filter((i): i is number => i != null), ...ids])].slice(0, 3);
          const lines = list.map(i => (
            <Link key={i} className="lineItem" to={`/workshop/${i}/${mode}`}>
              <SkillLogo i={i} /><span><strong>{courses[i].tool}</strong><small>{courses[i].title}</small></span><Clock i={i} /><Icon name="arrow" size={16} />
            </Link>
          ));
          return print ? (
            <section key={t} className={t}><div className="outlineTitle"><h2>{trackName(t)}</h2><span>{`${count(t)} workshops`}</span></div><div className="outlineGrid">{lines}</div></section>
          ) : (
            <section key={t} className={'trackPanel ' + t}>
              <div className="track"><div className="trackTop"><Icon name={t === 'ai' ? 'cap' : 'work'} size={28} />{` ${count(t)} workshops`}</div>
                <h2>{trackName(t)}</h2><p>{trackIntro(t)}</p></div>
              <div className="starters"><div className="eyebrow">Start here</div>{lines}
                <Link className="trackLink" to={'/workshops/' + t}>{`Explore all ${ids.length} workshops `}<Icon name="arrow" /></Link></div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
