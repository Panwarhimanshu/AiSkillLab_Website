import { Link } from 'react-router-dom';
import { Heading, Icon, PlanCards } from '../components/ui';

export default function Plans() {
  return (
    <section className="wrap page plansPage">
      <Heading title="Choose how you learn" sub="Build a skill today. Upgrade only when you want extra practice." />
      <PlanCards />
      <p className="demoDisclosure">Prototype only: account access and Premium are simulated on this device. Pricing and payment are not connected.</p>
      <Link className="back" to="/syllabus-view"><Icon name="file" size={17} /> View full syllabus</Link>
    </section>
  );
}
