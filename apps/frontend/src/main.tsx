import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { lab } from './lib/courses';
import './styles.css';

// Keep the prototype's links working: #workshops → #/workshops.
const upgradeHash = () => {
  if (/^#[^/]/.test(location.hash)) history.replaceState(history.state, '', '#/' + location.hash.slice(1));
};
upgradeHash();
window.addEventListener('popstate', upgradeHash); // registered before the router's own listener
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

for (const [key, value] of Object.entries(lab.colors)) {
  if (/^#[a-f0-9]{6}$/i.test(value)) document.body.style.setProperty('--' + key, value);
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
