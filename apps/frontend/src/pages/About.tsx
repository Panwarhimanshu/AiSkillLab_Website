import { lab } from '../lib/courses';
import { HeroButtons, Icon } from '../components/ui';

const faq: [string, string][] = [['Where should I start?','Pick a goal in the workshop catalog. Every workshop has a project you can try on its own.'],['What do I need?','Use a browser and the tool named in your workshop. Some services require an account. You can practice business workflows with the sample records provided in the steps.'],['Can I use AI for coursework?','Check your instructor’s rules before using any AI tool. Verify claims in the original sources and protect private information.'],['Where is my work saved?','My learning, demo access and practice notes are stored in your browser where storage is available. Save the project itself in the tool you used to create it.']];

export default function About() {
  return (
    <section className="wrap page about">
      <div><div className="eyebrow"><span></span>About the lab</div><h1>{lab.name}</h1>
        <p>{lab.about}</p><HeroButtons /></div>
      <aside><h2>Student questions</h2>
        {faq.map(([q, a]) => <details key={q}><summary>{q}<Icon name="down" /></summary><p>{a}</p></details>)}
      </aside>
    </section>
  );
}
