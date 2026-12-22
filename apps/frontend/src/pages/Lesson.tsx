import { Link, useParams } from 'react-router-dom';
import { courses, trackName } from '../lib/courses';
import { doneCount, useLab, useUi } from '../store';
import { Badge, Clock, Cover, Heading, Icon, SaveButton, SkillLogo, useGo } from '../components/ui';
import Home from './Home';

const stretch: Record<string, string> = {linkedin:'Tailor your profile headline and project description to two different internship roles. Explain which evidence you changed and why.',presentation:'Prepare a 60-second version of your pitch for a different audience. Compare which details you removed and which evidence you kept.',canva:'Create a second poster for a different audience. Test the two variants with a classmate and record what they noticed first.',gmail:'Draft a professional follow-up for a mentor who did not respond. Compare two subject lines and choose the clearer one.',forms:'Add a branching question, test three different paths, and explain how you would avoid biased responses.',calendar:'Build a week of recurring study blocks and deadlines. Reschedule two conflicting events without losing the reminders.',meet:'Plan a group meeting agenda, assign roles, and write a short post-meeting action summary.',sheets:'Add a second sheet with a summary formula or chart and test how it changes when the source records change.',dashboards:'Create a second view for a different decision-maker. Explain why each selected metric is useful.',whatsapp:'Draft three appropriate business replies for different customer needs, then decide when a human should take over.',crm:'Create ten fictional leads, define a follow-up rule, and identify the records that need action first.',erp:'Draw the path of one fictional purchase from request to receipt. Identify one control to prevent an incorrect entry.',lms:'Design a small learning module with a learning objective, a knowledge check and a completion rule.',business:'Create a fictional business profile update and propose a response to a difficult but reasonable customer review.',workspace:'Build a collaborative workflow using a shared folder, a document and a task schedule. Review the sharing permissions.',openai:'Try two different prompt approaches on the same task. Compare accuracy, usefulness and what still needs verification.',prompting:'Refine a weak prompt in three iterations. Show what you changed and which version met your constraints best.',notebooklm:'Test a question across two sources, find a conflict and explain how the original sources resolve it.',research:'Compare two credible sources on a claim, identify any gaps and write a sourced summary in your own words.',job:'Tailor a fictional résumé to two openings and explain which evidence matches each requirement without inventing experience.',nocode:'Build a second automation path that handles a missing input. Test it with fictional data and note how you recover.',integrity:'Write a short decision guide for when AI assistance is appropriate, with an example of proper disclosure and verification.'};

const backLinks: Record<string, [string, string]> = { home: ['home', 'Home'], tracks: ['tracks', 'Learning tracks'], catalog: ['workshops/return', 'Workshops'], learning: ['learning', 'My learning'], 'syllabus-view': ['syllabus-view', 'Workshop syllabus'] };

export default function Lesson() {
  const params = useParams();
  const i = Number(params.index);
  if (!Number.isInteger(i) || !params.index || !courses[i]) return <Home />;
  return <LessonView i={i} from={params.from || 'catalog'} />;
}

function LessonView({ i, from }: { i: number; from: string }) {
  const c = courses[i];
  const { tier, progress, advanced, setStep, setAdvanced } = useLab();
  const go = useGo();
  const isGuest = tier === 'guest';
  const back = backLinks[from] || ['workshops', 'Workshops'];
  const n = doneCount(c, progress);
  return (
    <section className="wrap page lesson">
      <Link to={'/' + back[0]} className="back"><Icon name="left" size={17} />{' ' + back[1]}</Link>
      <div className="lessonGrid">
        <div><div className="lessonTag"><Badge i={i} />{` ${trackName(c.track)} `}<span>·</span> <Clock i={i} /></div>
          <div className="lessonHeading"><SkillLogo i={i} /><Heading title={c.tool} sub={c.goal} /></div>
          <section className="steps">
            <div className="eyebrow">Practice project</div>
            <h2>{c.title}</h2>
            {c.steps.map((s, j) => isGuest && j > 0 ? (
              <div key={j} className="step lockedStep"><span className="lockSymbol"><Icon name="integrity" size={20} /></span><span><b>{`Step ${j + 1} · Free account`}</b>Unlock this step by creating a free account.</span></div>
            ) : (
              <label key={j} className="step"><input type="checkbox" data-step={j} data-course={i} checked={!!progress[c.id]?.[j]}
                onChange={e => {
                  setStep(c.id, j, e.target.checked);
                  if (doneCount(c, useLab.getState().progress) === c.steps.length) useUi.getState().showToast('Workshop complete');
                }} /><span><b>{`Step ${j + 1}`}</b>{s}</span></label>
            ))}
            {isGuest ? (
              <div className="unlockBox"><h3>Keep going — it's free.</h3><p>Unlock the remaining project steps, save your progress and explore every course.</p>
                <button className="btn" data-unlock={i} onClick={() => { useUi.setState({ afterLogin: 'workshop/' + i + '/catalog' }); go('login'); }}>Create free demo account <Icon name="arrow" size={17} /></button></div>
            ) : (
              <div className="advancedBox"><div className="advancedTitle"><h3>Advanced practice</h3><span>Premium</span></div>
                {tier === 'premium' ? (
                  <>
                    <p>{stretch[c.id] || 'Try the project again with a different scenario and reflect on what changed.'}</p>
                    <label className="notesLabel">Your practice notes<textarea data-notes={i} rows={4} placeholder="What did you try? What would you improve?" defaultValue={advanced[c.id]?.notes || ''}
                      onInput={e => setAdvanced(c.id, { notes: e.currentTarget.value })} /></label>
                    <label className="step"><input type="checkbox" data-advanced={i} checked={!!advanced[c.id]?.done} onChange={e => setAdvanced(c.id, { done: e.target.checked })} /><span>Mark advanced challenge complete</span></label>
                    <p className="smallNote">Notes save locally on this device.</p>
                  </>
                ) : (
                  <>
                    <p>Take the project one step further with an additional challenge and reflection space.</p>
                    <button className="btn secondary" data-premium-course={i} onClick={() => { useUi.setState({ afterLogin: 'workshop/' + i + '/catalog' }); go('premium'); }}>Preview Premium <Icon name="arrow" size={17} /></button>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
        <aside className="projectCard">
          <Cover i={i} />
          <div className="projectInfo">
            <div id="completion" role="status">
              <div>{n === c.steps.length ? 'Workshop complete' : n + ' of ' + c.steps.length + ' steps complete'}<span>{Math.round(100 * n / c.steps.length)}%</span></div>
              <progress max={c.steps.length} value={n} />
            </div>
            <h3>What you’ll make</h3><p>{c.task}</p>
            {c.url && /^https:\/\//i.test(c.url) ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn">{c.linkLabel || 'Open ' + c.tool} <Icon name="up" size={18} /></a> : null}
            <SaveButton i={i} large />
            <Link className="next" to={`/workshop/${(i + 1) % courses.length}/${from}`}>{(i === courses.length - 1 ? 'First' : 'Next') + ' workshop '}<Icon name="arrow" size={17} /></Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
