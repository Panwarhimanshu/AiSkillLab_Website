S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'


def rd(n):
    return open(S + '/' + n, encoding='utf-8').read()


def wr(n, t):
    open(S + '/' + n, 'w', encoding='utf-8', newline='\n').write(t)


def ed(n, *prs):
    t = rd(n)
    for a, b in prs:
        assert t.count(a) == 1, (n, t.count(a), a[:70])
        t = t.replace(a, b)
    wr(n, t)


# logo markup is now just the artwork; the flight builds its own layers
t = rd('patch.py')
i = t.index("KL=f'<span class=\"klogo\">")
j = t.index('\n', i)
t = t[:i] + '''KL=f'<span class="klogo"><img src="{LOGO}" width="184" height="27" alt="Kanan.co, Let\\'s Grow Globally"></span>\'''' + t[j:]
wr('patch.py', t)

ed('parts/preloader.css',
   ('.pre-logo{opacity:0;transform:scale(.4);--kh:clamp(36px,10vw,48px)}', '.pre-logo{opacity:0;--kh:clamp(40px,10vw,60px)}'),
   ('.pre-stage.pop .pre-logo{opacity:1;transform:none;transition:transform .6s cubic-bezier(.3,1.7,.5,1),opacity .2s ease}', '.pre-stage.pop .pre-logo{opacity:1}'))

t = rd('parts/router.js')
i = t.index('  at(1750, () => stage.classList.add(')
j = t.index('  at(3700, finish);\n') + len('  at(3700, finish);\n')
t = t[:i] + '''  at(1500, () => stage.classList.add('burst'));
  at(1900, () => { stage.classList.add('pop'); flyLogo(stage.querySelector('.klogo')); });
  at(1900 + FLIGHT_MS + 250, finish);
''' + t[j:]
assert t.count('  setupPlayer();\n') == 1
t = t.replace('  setupPlayer();\n', '  setupPlayer();\n  setupLogoFlight();\n')
assert t.count("  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active'") == 1
t = t.replace("  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active'", "  document.getElementById('footerContact').hidden = page !== 'home';\n  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active'")
assert t.count(".catalogue-cat h2'") == 1
t = t.replace(".catalogue-cat h2'", ".catalogue-cat h2, .footer-contact h3'")
wr('parts/router.js', t)

# ---- landing page footer: contact form
post = r'''# ---- contact form in the landing page footer
t=open(f,encoding='utf-8').read()
FORM = """<div class="footer-contact" id="footerContact">
      <div>
        <h3>Contact Us</h3>
        <p>Have questions about our programs? Send us a message.</p>
        <p>Kanan House, 2nd Floor, Trident Complex,<br>Opp. Adani Gas Station, Vadodara 390007</p>
        <p><a href="tel:+919687355566">+91 96873 55566</a></p>
      </div>
      <form onsubmit="handleContact(event)">
        <div class="fc-row">
          <label>Full Name<input type="text" autocomplete="name" required></label>
          <label>Email Address<input type="email" autocomplete="email" required></label>
        </div>
        <label>Subject<select><option>General Inquiry</option><option>Course Information</option><option>Technical Support</option><option>Partnership</option></select></label>
        <label>Message<textarea rows="4" required></textarea></label>
        <div class="fc-send"><button type="submit" class="btn btn-green">Send Message</button><small>This is a simulation. No data is transmitted.</small></div>
      </form>
    </div>
    """
assert t.count('<div class="footer-grid">')==1
t=t.replace('<div class="footer-grid">', FORM+'<div class="footer-grid">')
CSS = """/* Contact form at the top of the landing page footer */
.footer-contact{display:grid;grid-template-columns:1fr 1.5fr;gap:48px;padding-bottom:48px;margin-bottom:48px;border-bottom:1px solid rgba(255,255,255,.12)}
.footer-contact h3{font-size:clamp(1.5rem,2.5vw,2rem);color:var(--white);margin-bottom:12px}
.footer-contact p{font-size:.938rem;line-height:1.7;margin-bottom:14px;max-width:340px}
.footer .footer-contact p a{display:inline;font-size:.938rem;font-weight:600;color:var(--white)}
.footer-contact label{display:block;font-size:.813rem;font-weight:600;color:var(--white);margin-bottom:14px}
.footer-contact input,.footer-contact select,.footer-contact textarea{display:block;width:100%;margin-top:6px;padding:11px 14px;border:1.5px solid transparent;border-radius:8px;background:var(--white);color:var(--text);font-size:.875rem;font-weight:400}
.footer-contact input,.footer-contact select{height:44px}
.footer-contact textarea{resize:vertical;min-height:96px}
.footer-contact :focus-visible{outline:3px solid #7DD8B2;outline-offset:1px}
.fc-row{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.fc-send{display:flex;align-items:center;flex-wrap:wrap;gap:14px}
.fc-send small{font-size:.75rem;font-style:italic}
@media(max-width:900px){.footer-contact{grid-template-columns:1fr;gap:20px}}
@media(max-width:560px){.fc-row{grid-template-columns:1fr}}

"""
assert t.count('/* ===== BACK TO TOP ===== */\n#back')==1
t=t.replace('/* ===== BACK TO TOP ===== */\n#back', CSS+'/* ===== BACK TO TOP ===== */\n#back')
assert t.count('/* ===== HERO COURSE PLAYER')==1
t=t.replace('/* ===== HERO COURSE PLAYER', part('flight.js')+'/* ===== HERO COURSE PLAYER')
open(f,'w',encoding='utf-8',newline='\n').write(t)
js=t[t.rindex('<script>')+8:t.rindex('</script>')]; open(S+'/check.js','w',encoding='utf-8').write(js)
'''
open(S + '/patch.py', 'a', encoding='utf-8').write(post)
