import { Link } from 'react-router-dom';
import { courses, indexOf, lab, validImage } from '../lib/courses';
import { logoFor } from '../lib/graphics';
import { useUi } from '../store';
import { Cards, HeroButtons, Icon, LogoGrid, PlanCards, TrackCards } from '../components/ui';

const demoQuestions = [
  { q: 'Which prompt will get you a better answer from AI?', choices: ['Write an email.', 'Write a polite 100-word email asking a professor for deadline feedback.', 'Do my assignment.'], answer: 1, why: 'Specific context, a clear task and a constraint make it easier for AI to produce a useful response.' },
  { q: 'AI gives you a statistic for an assignment. What should you do?', choices: ['Verify it with the original source.', 'Copy it because it sounds right.', 'Ask AI to make it sound more certain.'], answer: 0, why: 'AI can invent information. Checking the original source is a key research skill.' },
  { q: 'Which task is a good use of AI as a learning partner?', choices: ['Submit generated homework without checking.', 'Share someone’s private details.', 'Ask for feedback on your own draft.'], answer: 2, why: 'Feedback helps you improve your own work while retaining ownership and protecting privacy.' },
];

function QuickDemo() {
  const { index, choice, correct, finished } = useUi(s => s.demo);
  const setDemo = (patch: Partial<ReturnType<typeof useUi.getState>['demo']>) => useUi.setState(s => ({ demo: { ...s.demo, ...patch } }));
  if (finished) return (
    <div className="demoDone">
      <div className="doneMark">✓</div><h3>Nice start!</h3>
      <p>{`You got ${correct} of ${demoQuestions.length} questions right. Put those skills into practice with a real project.`}</p>
      <Link className="btn" to={`/workshop/${Math.max(0, indexOf('openai'))}/home`}>Try a ChatGPT workshop <Icon name="arrow" /></Link>
      <button className="plain" data-demo-restart onClick={() => setDemo({ index: 0, choice: null, finished: false, correct: 0 })}>Try again</button>
    </div>
  );
  const q = demoQuestions[index];
  const answered = choice !== null;
  return (
    <>
      <div className="demoHead"><div className="demoIcon" dangerouslySetInnerHTML={{ __html: logoFor('openai') }} /><div><strong>AI quick challenge</strong><small>{`Question ${index + 1} of ${demoQuestions.length}`}</small></div><span className="demoFree">Free practice</span></div>
      <div className="demoProgress">{demoQuestions.map((_, i) => <span key={i} className={i <= index ? 'filled' : ''} />)}</div>
      <h3>{q.q}</h3>
      <div className="answers">
        {q.choices.map((a, i) => (
          <button key={i} data-answer={i} disabled={answered}
            className={`answer ${answered && i === q.answer ? 'correct' : ''} ${choice === i && i !== q.answer ? 'incorrect' : ''}`}
            onClick={() => { if (choice === null) setDemo({ choice: i, correct: correct + (i === q.answer ? 1 : 0) }); }}>
            <span>{String.fromCharCode(65 + i)}</span>{a}{answered && i === q.answer ? <b>✓</b> : null}
          </button>
        ))}
      </div>
      {answered ? (
        <>
          <div className="demoFeedback" role="status"><strong>{choice === q.answer ? 'Correct!' : 'Good try.'}</strong>{' ' + q.why}</div>
          <button className="btn demoNext" data-demo-next
            onClick={() => index === demoQuestions.length - 1 ? setDemo({ finished: true }) : setDemo({ index: index + 1, choice: null })}>
            {(index === demoQuestions.length - 1 ? 'See result' : 'Next question') + ' '}<Icon name="arrow" size={16} />
          </button>
        </>
      ) : <p className="demoHint">Select an answer to get instant feedback.</p>}
    </>
  );
}

export default function Home() {
  const featured = ['openai', 'canva', 'linkedin', 'sheets'].map(indexOf).filter(i => i !== -1);
  return (
    <>
      <section className="hero"><div className="wrap heroGrid"><div className="heroText">
        <div className="eyebrow"><span></span> AI &amp; digital skills for students</div>
        <h1>{lab.headline}<br /><b>{lab.highlight}</b></h1>
        <p>{lab.intro}</p><HeroButtons />
        <div className="heroProof"><span><Icon name="check" size={17} /> No account needed to start</span><span><Icon name="check" size={17} />{` ${courses.length} hands-on workshops`}</span></div>
      </div><div className="demoFrame"><div id="quickDemo" className="quickDemo"><QuickDemo /></div></div></div></section>
      {lab.image && validImage(lab.image) ? <section className="wrap optionalArt"><img src={lab.image} alt="AI Skill Lab artwork" /></section> : null}
      <section className="wrap toolSection"><div className="sectionHead"><div><h2>Choose a tool. Start learning.</h2><p>{`Explore the complete library of ${courses.length} skills.`}</p></div><Link to="/workshops">Browse courses <Icon name="arrow" size={18} /></Link></div><LogoGrid /></section>
      <section className="wrap accessSection" id="access"><div className="sectionHead"><div><h2>Learn your way</h2><p>Begin freely. Create an account when you're ready to do more.</p></div><Link to="/plans">Compare access <Icon name="arrow" size={18} /></Link></div><PlanCards /></section>
      <section className="wrap feature"><div className="sectionHead"><div><h2>Popular starting points</h2><p>Learn by completing useful projects.</p></div><Link to="/workshops">All workshops <Icon name="arrow" size={18} /></Link></div><Cards indices={featured} from="home" /></section>
      <section className="wrap paths"><div className="sectionHead"><h2>Follow a learning track</h2><Link to="/tracks">Compare tracks <Icon name="arrow" size={18} /></Link></div><TrackCards /></section>
    </>
  );
}
