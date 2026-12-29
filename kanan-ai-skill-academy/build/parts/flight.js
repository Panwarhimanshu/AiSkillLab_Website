/* ===== LOGO FLIGHT: birds land as the tagline, wings fold into the emblem, then the name appears =====
   Coordinates are in logo units (the artwork is 184 x 27), so it scales with any logo size. */
const FLIGHT_MS = 2600;
const TAGLINE = 'Let’s Grow Globally';

function taglineLetters() {
  const width = c => ' ’ltr'.includes(c) ? .55 : 'GLw'.includes(c) ? 1.25 : 1;
  const unit = 39 / [...TAGLINE].reduce((s, c) => s + width(c), 0);
  let x = 2;
  return [...TAGLINE].map(c => { const mid = x + width(c) * unit / 2; x += width(c) * unit; return { c, x: mid }; }).filter(l => l.c !== ' ');
}

function stopFlight(logo) {
  if (!logo.flight) return;
  clearTimeout(logo.flight.timer);
  logo.flight.anims.forEach(a => a.cancel());
  logo.flight.stage.remove();
  delete logo.flight;
}

function flyLogo(logo) {
  if (reduceMotion.matches) return;
  stopFlight(logo);
  const letters = taglineLetters();
  const feathers = 'M20 11.500C15 5.500 8 2.500 0 1.500 6 4.500 12 9 19.500 14zM20 13C14.500 9 8.500 7 2 7 7.500 9 13 11.800 19.600 15.200zM20 14.400C15.500 12 10.500 11.400 5 12.200 10 13.200 14.500 14.400 19.800 16.400zM20 15.800C17 14.800 13 15 9.500 16.600 13 16.900 16 17.100 20 17.400z';
  const stage = document.createElement('span');
  stage.className = 'kf';
  stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = `<i class="kf-core"></i><i class="kf-word"></i><i class="kf-tag"></i><i class="kf-wl"></i><i class="kf-wr"></i>
    <svg viewBox="0 0 184 27">
      <defs><linearGradient id="kfGreen" x1="0" x2="1"><stop offset="0" stop-color="#63C98E"/><stop offset="1" stop-color="#0B8F4C"/></linearGradient></defs>
      <g class="w-all" style="transform-origin:21.500px 11px">
        <g class="w-l" style="transform-origin:19px 12px"><path d="${feathers}" fill="url(#kfGreen)"/></g>
        <g transform="matrix(-1 0 0 1 43 0)"><g class="w-r" style="transform-origin:19px 12px"><path d="${feathers}" fill="url(#kfGreen)"/></g></g>
      </g>
      ${letters.map(l => `<g transform="translate(${l.x.toFixed(2)} 23)"><g class="bird"><path d="M-3.600 0C-2.900-1.100-1.800-1.100-1-.600L1.400-.300 4.200-1.500 2.900 0 4.200 1.500 1.400.400C0 1-2.400 1-3.600 0Z" fill="#2A55A3"/><g><path d="M-1.400-.300C-.600-2.900 1.200-4.400 4-4.900 2.500-3.200 1.700-1.700 1.300-.200Z" fill="#14995A"/></g></g><text y="1.800">${l.c}</text></g>`).join('')}
    </svg>`;
  logo.appendChild(stage);

  const anims = [];
  const run = (el, frames, delay, duration, extra = {}) => anims.push(el.animate(frames, { delay, duration, fill: 'both', easing: 'linear', ...extra }));
  const all = sel => stage.querySelectorAll(sel);
  const one = sel => stage.querySelector(sel);

  run(logo.querySelector('img'), [{ opacity: 0 }, { opacity: 0, offset: .86 }, { opacity: 1 }], 0, FLIGHT_MS);
  run(stage, [{ opacity: 1 }, { opacity: 1, offset: .88 }, { opacity: 0 }], 0, FLIGHT_MS);

  // 1. the flock flies across and each bird settles into a letter
  all('.bird').forEach((bird, i) => {
    const delay = i * 36, lift = (i % 4) * 4 - 6, far = 100 + (i % 5) * 18;
    run(bird, [
      { transform: `translate(${far}px, ${-9 + lift}px) scale(2.2)`, opacity: 0 },
      { transform: `translate(${far * .68}px, ${-17 - lift}px) scale(2.4)`, opacity: 1, offset: .2 },
      { transform: `translate(${far * .28}px, ${-7 + lift}px) scale(1.8)`, opacity: 1, offset: .65 },
      { transform: 'translate(0px, -3px) scale(1)', opacity: 1, offset: .88 },
      { transform: 'translate(0px, 0px) scale(.4)', opacity: 0 }
    ], delay, 900, { easing: 'linear' });
    run(bird.lastElementChild, [{ transform: 'scaleY(1.15)' }, { transform: 'scaleY(-.8)' }], delay, 110, { iterations: 8, direction: 'alternate', easing: 'ease-in-out' });
  });
  all('text').forEach((t, i) => run(t, [{ opacity: 0 }, { opacity: 1 }], i * 36 + 780, 160));

  // 2. large wings unfold, beat twice and fold into the emblem
  run(one('.w-all'), [
    { transform: 'scale(.15)', opacity: 0 },
    { transform: 'scale(1.7)', opacity: 1, offset: .22 },
    { transform: 'scale(1.7)', opacity: 1, offset: .62 },
    { transform: 'scale(1)', opacity: 1, offset: .9 },
    { transform: 'scale(1)', opacity: 0 }
  ], 420, 1500);
  all('.w-l, .w-r').forEach(w => run(w, [
    { transform: 'rotate(-38deg)' },
    { transform: 'rotate(26deg)', offset: .2 },
    { transform: 'rotate(-24deg)', offset: .4 },
    { transform: 'rotate(20deg)', offset: .6 },
    { transform: 'rotate(0deg)', offset: .85 },
    { transform: 'rotate(0deg)' }
  ], 420, 1500, { easing: 'ease-in-out' }));
  all('.kf-wl, .kf-wr').forEach(w => run(w, [{ opacity: 0 }, { opacity: 1 }], 1700, 220));

  // 3. the globe lands between the wings and the name is revealed
  run(one('.kf-core'), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.3)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], 1480, 440, { easing: 'ease-out' });
  run(one('.kf-word'), [{ opacity: 1, clipPath: 'inset(0 100% 0 24.5%)', transform: 'translateX(-4%)' }, { opacity: 1, clipPath: 'inset(0 0% 0 24.5%)', transform: 'none' }], 1600, 650, { easing: 'ease-out' });
  run(one('.kf-tag'), [{ opacity: 0 }, { opacity: 1 }], 2050, 200);
  all('text').forEach(t => run(t, [{ opacity: 1 }, { opacity: 0 }], 2050, 200, { fill: 'forwards' }));

  logo.flight = { stage, anims, timer: setTimeout(() => stopFlight(logo), FLIGHT_MS) };
}

function setupLogoFlight() {
  document.querySelectorAll('.header-inner .logo').forEach(link => {
    const logo = link.querySelector('.klogo');
    link.addEventListener('mouseenter', () => flyLogo(logo));
    link.addEventListener('mouseleave', () => stopFlight(logo));
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) flyLogo(logo); });
    link.addEventListener('blur', () => stopFlight(logo));
  });
}

