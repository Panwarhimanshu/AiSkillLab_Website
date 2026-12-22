import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLab, useUi, type Tier } from '../store';
import { Icon, useGo } from '../components/ui';

export default function AccountPage({ kind }: { kind: 'login' | 'premium' | 'account' }) {
  const { tier, setTier, addSaved } = useLab();
  const go = useGo();
  // Checked once on entry, as in the prototype: logging in here must not trigger this redirect.
  const [redirect] = useState(() => kind === 'login' && useLab.getState().tier !== 'guest');
  useEffect(() => { if (redirect) go('account'); }, [redirect]); // eslint-disable-line react-hooks/exhaustive-deps
  if (redirect) return null;

  if (kind === 'account') return (
    <section className="wrap page accountPage"><div className="accountBox">
      <div className="accountArt"><Icon name="people" size={34} /></div>
      <h1>My account</h1>
      <p>{`You're exploring with ${tier === 'premium' ? 'Premium' : 'a free account'} demo access on this device.`}</p>
      <Link className="btn" to="/learning">My learning <Icon name="arrow" /></Link>
      <Link className="btn secondary" to="/plans">Compare plans</Link>
      <button className="plain" data-sign-out onClick={() => {
        useUi.setState({ pendingSave: null }); setTier('guest'); go('home'); useUi.getState().showToast('Returned to guest mode');
      }}>Return to guest mode</button>
      <small>This prototype does not authenticate or sync an account.</small>
    </div></section>
  );

  const prem = kind === 'premium';
  const enter = (value: Tier) => {
    setTier(value);
    const { pendingSave, afterLogin } = useUi.getState();
    if (pendingSave) addSaved(pendingSave);
    useUi.setState({ pendingSave: null, afterLogin: 'learning' });
    go(afterLogin);
    useUi.getState().showToast(value === 'premium' ? 'Premium preview activated' : 'Free demo account activated');
  };
  return (
    <section className="wrap page accountPage"><div className="accountBox">
      <div className="accountArt"><Icon name={prem ? 'layers' : 'people'} size={36} /></div>
      <h1>{prem ? 'Try Premium' : 'Learn more for free'}</h1>
      <p>{prem ? 'Preview the extra challenges and practice notes available in the Premium experience.' : 'Create a demo free account to unlock all workshop steps, progress and bookmarks.'}</p>
      <div className="accountPerks">{(prem ? ['All core workshops', 'Advanced challenges', 'Practice notes'] : ['Full workshop access', 'Save your progress', 'Build your own learning list']).map(b => <span key={b}><Icon name="check" size={17} />{' ' + b}</span>)}</div>
      <button className="btn" data-enter-tier={prem ? 'premium' : 'free'} onClick={() => enter(prem ? 'premium' : 'free')}>{(prem ? 'Activate Premium preview' : 'Continue with free demo account') + ' '}<Icon name="arrow" /></button>
      <Link className="plain" to="/workshops">Continue as guest</Link>
      <small>Demo access only. No personal details, real login, payment or subscription required.</small>
    </div></section>
  );
}
