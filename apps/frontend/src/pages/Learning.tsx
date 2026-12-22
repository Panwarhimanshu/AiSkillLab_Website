import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { all, courses } from '../lib/courses';
import { doneCount, useLab, useUi } from '../store';
import { Cards, Heading, Icon } from '../components/ui';
import { useNav } from '../nav';
import AccountPage from './Account';

type Group = 'current' | 'saved' | 'complete';
const tabs: Record<Group, string> = { current: 'In progress', saved: 'Saved', complete: 'Completed' };
const msg: Record<Group, [string, string]> = { current: ['Start your first step', 'Check off a project step and you can pick up here later.'], saved: ['Keep a workshop for later', 'Use the bookmark on a workshop to add it here.'], complete: ['Finish a project', 'Check off every step of a workshop to see it here.'] };

export default function Learning() {
  const tier = useLab(s => s.tier);
  useEffect(() => { if (tier === 'guest') useUi.setState({ afterLogin: 'learning' }); }, [tier]);
  if (tier === 'guest') return <AccountPage kind="login" />;
  return <LearningView />;
}

function LearningView() {
  const { tier, saved, progress, advanced, temporary } = useLab();
  const { old } = useNav();
  const done = (i: number) => doneCount(courses[i], progress);
  const [category, setCategory] = useState<Group>(() => {
    if (old === 'workshop') return useUi.getState().category;
    const p = useLab.getState().progress;
    return courses.some(c => doneCount(c, p) > 0 && doneCount(c, p) < c.steps.length) ? 'current'
      : useLab.getState().saved.size ? 'saved' : courses.some(c => doneCount(c, p) > 0) ? 'complete' : 'current';
  });
  useEffect(() => { useUi.setState({ category }); }, [category]);
  const groups: Record<Group, number[]> = {
    current: all().filter(i => done(i) > 0 && done(i) < courses[i].steps.length),
    saved: all().filter(i => saved.has(courses[i].id)),
    complete: all().filter(i => done(i) === courses[i].steps.length),
  };
  return (
    <section className="wrap page">
      <Heading title="My learning" sub={temporary ? 'Progress and saved workshops are available for this session.' : 'Your progress and saved workshops stay in this browser.'} />
      {tier === 'premium' ? <div className="premiumSummary"><strong>Premium practice</strong><span>{`${courses.filter(c => advanced[c.id]?.done).length} of ${courses.length} advanced challenges complete`}</span></div> : null}
      <div className="filterGroup mine">{(Object.keys(groups) as Group[]).map(k => <button key={k} data-group={k} aria-pressed={k === category} onClick={() => setCategory(k)}>{`${tabs[k]} (${groups[k].length})`}</button>)}</div>
      {groups[category].length ? <Cards indices={groups[category]} from="learning" /> : (
        <div className="empty"><Icon name={category === 'saved' ? 'save' : 'book'} size={36} /><h3>{msg[category][0]}</h3><p>{msg[category][1]}</p><Link className="btn" to="/workshops">Explore workshops <Icon name="arrow" /></Link></div>
      )}
    </section>
  );
}
