import { Link, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { courses, code, count, lab, trackIntro, trackName, tracks } from '../lib/courses';
import { coverProps, graphics, logoFor, logoTone } from '../lib/graphics';
import { doneCount, useLab, useUi } from '../store';

// Shared building blocks ported from the prototype's template functions.

export function Icon({ name, size = 19, fill = 'none' }: { name: string; size?: number; fill?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={graphics[name]} />
    </svg>
  );
}

/** Navigate to a prototype-style hash route, e.g. go('workshop/3/catalog'). */
export function useGo() {
  const navigate = useNavigate();
  return (hash: string) => navigate('/' + hash);
}

export const Badge = ({ i }: { i: number }) => <span className={'badge ' + courses[i].track}>{code[i]}</span>;

export function Cover({ i }: { i: number }) {
  const { className, style, inner } = coverProps(i);
  return <div className={className} aria-hidden="true" style={style} dangerouslySetInnerHTML={{ __html: inner }} />;
}

export function SkillLogo({ i }: { i: number }) {
  const id = courses[i].id;
  return <span className="skillLogo" style={{ color: logoTone[id] || '#252b42' }} dangerouslySetInnerHTML={{ __html: logoFor(id) }} />;
}

export function Heading({ title, sub }: { title: ReactNode; sub: ReactNode }) {
  return <div className="heading"><h1>{title}</h1><p>{sub}</p></div>;
}

export const Clock = ({ i }: { i: number }) => <span className="clock"><Icon name="time" size={15} />{` ${courses[i].time} min`}</span>;

const Topic = ({ i }: { i: number }) => (
  <span className={'kicker ' + courses[i].track}>{courses[i].track === 'ai' ? 'AI & academic' : 'Digital & workplace'}</span>
);

export function SaveButton({ i, large = false }: { i: number; large?: boolean }) {
  const c = courses[i];
  const { tier, saved, temporary, toggleSaved } = useLab();
  const go = useGo();
  const active = saved.has(c.id);
  const onClick = () => {
    if (tier === 'guest') {
      useUi.setState({ pendingSave: c.id, afterLogin: 'workshop/' + i + '/catalog' });
      go('login');
      return;
    }
    toggleSaved(c.id);
    const now = useLab.getState().saved.has(c.id);
    useUi.getState().showToast(now ? (temporary ? 'Saved for this session' : 'Saved to My learning') : 'Removed from saved');
  };
  return (
    <button className={'save' + (large ? ' secondary btn' : '')} data-save={i} onClick={onClick}
      aria-label={`${active ? 'Remove from saved' : 'Save workshop'} · ${c.tool}`} aria-pressed={active}>
      <Icon name="save" size={18} fill={active ? 'currentColor' : 'none'} />{large ? (active ? 'Saved' : 'Save workshop') : null}
    </button>
  );
}

export function Cards({ indices, from }: { indices: number[]; from: string }) {
  const progress = useLab(s => s.progress);
  return (
    <div className="cards">
      {indices.map(i => {
        const c = courses[i], completed = doneCount(c, progress);
        return (
          <article className="card" key={i}>
            <Link to={`/workshop/${i}/${from}`}>
              <Cover i={i} />
              <div className="info">
                <div className="meta"><Topic i={i} /><Clock i={i} /></div>
                <h3>{c.tool}</h3><p>{c.title}</p>
                {completed ? (
                  <div className="miniProgress">
                    {completed === c.steps.length ? 'Completed' : completed + ' of ' + c.steps.length + ' steps'}
                    <progress value={completed} max={c.steps.length} />
                  </div>
                ) : null}
              </div>
            </Link>
            <SaveButton i={i} />
          </article>
        );
      })}
    </div>
  );
}

export function TrackCards() {
  return (
    <div className="tracks">
      {tracks.map(t => (
        <Link key={t} className={'track ' + t} to={'/workshops/' + t}>
          <div className="trackTop"><Icon name={t === 'ai' ? 'cap' : 'work'} size={28} />{` ${count(t)} workshops`}</div>
          <h3>{trackName(t)}</h3><p>{trackIntro(t)}</p>
          <span className="trackLink">{'Explore track '}<Icon name="arrow" /></span>
        </Link>
      ))}
    </div>
  );
}

export function HeroButtons() {
  return (
    <div className="heroActions">
      <Link className="btn" to="/workshops">{lab.cta + ' '}<Icon name="arrow" /></Link>
      <Link className="secondary btn" to="/plans">Compare plans</Link>
    </div>
  );
}

export function PlanCards() {
  const tier = useLab(s => s.tier);
  const isGuest = tier === 'guest';
  const plans = [
    { kind: 'guest', name: 'Explore', price: 'Free', desc: 'Start now, without an account.', bullets: ['Try the interactive quick challenge', 'See all ' + courses.length + ' workshop logos and goals', 'Try the first step of every workshop'], action: 'Start learning', href: '/workshops' },
    { kind: 'free', name: 'Free account', price: 'Free', desc: 'Build skills at your own pace.', bullets: ['Complete all ' + courses.length + ' core workshops', 'Save workshops and track progress', 'Follow both learning tracks'], action: isGuest ? 'Create free account' : 'My learning', href: isGuest ? '/login' : '/learning' },
    { kind: 'premium', name: 'Premium', price: 'Price to be announced', desc: 'Go further with more practice.', bullets: ['Everything in Free account', 'Advanced challenge for every workshop', 'Save practice notes and mark bonus tasks complete'], action: tier === 'premium' ? 'Open my learning' : 'Preview Premium', href: tier === 'premium' ? '/learning' : '/premium' },
  ];
  return (
    <div className="planGrid">
      {plans.map((p, i) => (
        <article key={p.kind} className={'plan ' + p.kind}>
          <div className="planName"><Icon name={['book', 'chart', 'layers'][i]} size={23} />{' ' + p.name}</div>
          <h3>{p.price}</h3><p>{p.desc}</p>
          <ul>{p.bullets.map(b => <li key={b}><Icon name="check" size={17} /><span>{b}</span></li>)}</ul>
          <Link className={'btn ' + (i === 0 ? 'secondary' : '')} to={p.href}>{p.action + ' '}<Icon name="arrow" size={17} /></Link>
        </article>
      ))}
    </div>
  );
}

export function LogoGrid() {
  return (
    <div className="logoGrid">
      {courses.map((c, i) => (
        <Link key={c.id} className="logoTile" to={`/workshop/${i}/home`}><SkillLogo i={i} /><span>{c.tool}</span><Icon name="arrow" size={15} /></Link>
      ))}
    </div>
  );
}

/** The header brand's inner markup, reused in the footer and the printed syllabus. */
export function BrandMark() {
  return (
    <>
      <svg viewBox="0 0 40 32" fill="currentColor" aria-hidden="true">
        <path d="M0 29 10 3h8L8 29ZM11 29L21 3h8L19 29Z" />
        <path className="stripe" d="M22 29L32 3h8L30 29Z" />
      </svg><span>{lab.name}</span>
    </>
  );
}
