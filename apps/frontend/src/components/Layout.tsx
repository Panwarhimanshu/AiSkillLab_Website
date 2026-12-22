import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { lab } from '../lib/courses';
import { useLab, useUi } from '../store';
import { NavContext } from '../nav';
import { BrandMark, Icon } from './ui';
import PrintSyllabus from './PrintSyllabus';

const restoreTo = ['home', 'workshops', 'tracks', 'syllabus-view', 'learning'];

export default function Layout() {
  const location = useLocation();
  const tier = useLab(s => s.tier);
  const toast = useUi(s => s.toast);
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);

  // Track the previous page per navigation, as the prototype's navigate() did with `current`.
  const page = location.pathname.split('/')[1] || 'home';
  const nav = useRef({ key: '', page: '', old: '', scrollBefore: 0 });
  if (nav.current.key !== location.key) {
    const old = nav.current.page;
    const scrollBefore = page === 'workshop' && old !== 'workshop' ? window.scrollY : nav.current.scrollBefore;
    nav.current = { key: location.key, page, old, scrollBefore };
  }
  const { old } = nav.current;
  const key = page === 'workshop' || page === 'search' || page === 'syllabus-view' ? 'workshops' : page;
  const current = (k: string) => (k === key ? 'page' as const : undefined);
  const isGuest = tier === 'guest';

  useLayoutEffect(() => {
    setMenuOpen(false);
    main.current?.focus({ preventScroll: true });
    if (page === 'search') main.current?.querySelector('input')?.focus({ preventScroll: true });
    document.title = lab.name + ' | ' + (main.current?.querySelector('h1')?.innerText.replace(/\n/g, ' ') || 'Home');
    window.scrollTo(0, old === 'workshop' && restoreTo.includes(page) ? nav.current.scrollBefore : 0);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <div className="shell">
        <header>
          <div className="wrap bar">
            <Link className="brand" to="/home" aria-current={current('home')}><BrandMark /></Link>
            <nav id="navigation" aria-label="Main" className={menuOpen ? 'open' : undefined}>
              <Link to="/home" aria-current={current('home')}>Home</Link>
              <Link to="/workshops" aria-current={current('workshops')}>Courses</Link>
              <Link to="/tracks" aria-current={current('tracks')}>Learning tracks</Link>
              <Link to="/plans" aria-current={current('plans')}>Plans</Link>
              <Link to="/about" aria-current={current('about')}>About</Link>
            </nav>
            <div className="tools">
              <Link to="/search" className="searchShortcut" aria-label="Search workshops" aria-current={current('search')}><Icon name="search" size={21} /></Link>
              <Link to="/learning" className="library" style={isGuest ? { display: 'none' } : undefined} aria-current={current('learning')}><Icon name="book" /><span>My learning</span></Link>
              <Link to={isGuest ? '/login' : '/account'} className="accountLink" aria-current={current(isGuest ? 'login' : 'account')}>
                {isGuest ? 'Log in' : tier === 'premium' ? 'Premium' : 'My account'}
              </Link>
              <button id="menu" aria-controls="navigation" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(o => !o)}>
                <Icon name={menuOpen ? 'close' : 'menu'} size={23} />
              </button>
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1} ref={main}>
          <NavContext.Provider value={{ page, old }}>
            <Fragment key={location.key}><Outlet /></Fragment>
          </NavContext.Provider>
        </main>
        <footer>
          <div className="wrap foot">
            <Link className="brand" to="/home"><BrandMark /></Link>
            <div><Link to="/workshops">Workshops</Link><Link to="/tracks">Learning tracks</Link>
              <Link to="/syllabus-view">Syllabus</Link><Link to="/about">About the lab</Link></div>
            <a className="toTop" href="#/home" data-scroll onClick={event => { event.preventDefault(); window.scrollTo(0, 0); }}>Back to top ↑</a>
          </div>
        </footer>
        <p id="toast" role="status">{toast}</p>
      </div>
      <PrintSyllabus />
    </>
  );
}
