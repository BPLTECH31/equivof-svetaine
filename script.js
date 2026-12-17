{
// ---------- Turinys ----------
// Kalendorius, komanda, naujienos, partneriai ir galerija ateina iš aplanko content/.
// Juos patogiausia keisti per redaktorių adresu /admin (žr. SKAITYK.md).
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const src = p => esc(String(p || '').replace(/^\/+/, ''));
const tx = (o, en) => (o && typeof o === 'object') ? ((en && o.en) || o.lt || '') : (o || '');
const TAGS = {
  clinic:   ['', 'Treniruotės', 'Clinic'],
  series:   ['tag-blue', 'Serija', 'Series'],
  training: ['', 'Treniruočių varžybos', 'Training show'],
  final:    ['tag-gold', 'Finalas', 'Final'],
  closing:  ['', 'Sezono uždarymas', 'Season closing']
};
const M_LT = ['Sausio','Vasario','Kovo','Balandžio','Gegužės','Birželio','Liepos','Rugpjūčio','Rugsėjo','Spalio','Lapkričio','Gruodžio'];
const M_LT_S = ['Sau','Vas','Kov','Bal','Geg','Bir','Lie','Rgp','Rgs','Spa','Lap','Gru'];
const M_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const d8 = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null; };
const days = e => { const a = d8(e.date), b = d8(e.dateEnd); return b && b.d !== a.d ? `${a.d}-${b.d}` : `${a.d}`; };
const regHtml = (r, en) => {
  r = r || { type: 'soon' };
  if (r.type === 'link' && r.url) return `<a class="reg reg-open" href="${esc(r.url)}" target="_blank" rel="noopener">${en ? 'Register' : 'Registruotis'} →</a>`;
  if (r.type === 'email' && r.email) return `<a class="reg reg-mail" href="mailto:${esc(r.email)}?subject=${encodeURIComponent('Registracija')}">${en ? 'Register by email' : 'Registracija el. paštu'}<small>${esc(r.email)}</small></a>`;
  if (r.type === 'closed') return `<span class="reg reg-off">${en ? 'Registration closed' : 'Registracija baigta'}</span>`;
  return `<span class="reg reg-off">${en ? 'Registration opens soon' : 'Registracija netrukus'}</span>`;
};
const C = { events: [], team: [], news: [], partners: [], gallery: [] };
const igIcon = '<svg><use href="#ig"/></svg>';

const render = en => {
  // Kalendorius
  const ev = C.events.filter(e => d8(e.date)).sort((a, b) => a.date.localeCompare(b.date));
  document.getElementById('kalendorius').innerHTML = ev.map(e => {
    const t = TAGS[e.tag] || ['', e.tag, e.tag];
    const m = d8(e.date).m, venue = tx(e.venue, en);
    return `<article class="cal-row${e.tag === 'final' ? ' cal-final' : ''}">
      <div class="cal-date"><b>${days(e)}</b><span>${en ? M_EN[m] : M_LT[m]}</span></div>
      <div class="cal-info"><h3>${esc(tx(e.title, en))}</h3><p>${venue ? esc(venue) : (en ? 'Venue to be announced' : 'Vieta bus paskelbta')}</p></div>
      <span class="tag ${t[0]}">${esc(en ? t[2] : t[1])}</span>
      ${regHtml(e.registration, en)}
    </article>`;
  }).join('');

  // Juosta su datomis ir artimiausias startas
  const strip = ev.filter(e => e.short).map(e => { const a = d8(e.date); const mm = String(a.m + 1).padStart(2, '0');
    return `<span><b>${days(e)}.${mm}</b> ${esc(e.short)}</span><svg><use href="#star-fill"/></svg>`; }).join('');
  document.getElementById('ribbon').innerHTML = strip + strip;
  const today = new Date().toISOString().slice(0, 10);
  const next = ev.find(e => (e.dateEnd || e.date) >= today && e.tag !== 'clinic') || ev.find(e => (e.dateEnd || e.date) >= today);
  const nx = document.getElementById('next-start');
  if (next) {
    const a = d8(next.date);
    nx.innerHTML = `<span class="next-label">${en ? 'Next start' : 'Artimiausias startas'}</span>
      <span class="next-date"><svg class="oval" viewBox="0 0 200 90" preserveAspectRatio="none"><path d="M24 50C14 22 70 8 118 10c50 2 80 18 74 40-6 24-62 34-110 30C40 76 10 64 20 40 26 26 50 18 70 15"/></svg>${en ? M_EN[a.m].slice(0, 3) : M_LT_S[a.m]} ${days(next)}</span>
      <span class="next-name">${esc(tx(next.title, en).replace(/^EQUIVOF\s+/, ''))}</span>`;
    nx.hidden = false;
  } else nx.hidden = true;

  // Komanda
  document.getElementById('team').innerHTML = C.team.map((p, i) => `<article class="member">
      <figure class="ph member-ph tape${i % 2 ? ' tape-r' : ''}"><img src="${src(p.photo)}" alt="${esc(p.name)}"></figure>
      <div class="member-body">
        <p class="member-role">${esc(tx(p.role, en))}</p>
        <h4>${esc(p.name)}</h4>
        <p>${esc(tx(p.bio, en))}</p>
        <ul class="member-links">
          ${p.email ? `<li><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>` : ''}
          ${p.instagram ? `<li><a href="https://www.instagram.com/${esc(p.instagram.replace(/^@/, ''))}/" target="_blank" rel="noopener">${igIcon}@${esc(p.instagram.replace(/^@/, ''))}</a></li>` : ''}
        </ul>
      </div>
    </article>`).join('');

  // Naujienos (naujausios pirmos, rodomos 3)
  const news = C.news.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
  document.getElementById('news').innerHTML = news.map(n => {
    const ext = /^https?:/.test(n.link || '');
    return `<article class="post">
      ${n.image ? `<figure class="post-ph"><img src="${src(n.image)}" alt="${esc(tx(n.title, en))}"></figure>` : ''}
      <time>${esc(String(n.date || '').slice(0, 10).replace(/-/g, ' '))}</time>
      <h3>${esc(tx(n.title, en))}</h3>
      <p>${esc(tx(n.text, en))}</p>
      ${n.link ? `<a href="${esc(n.link)}" class="more"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(tx(n.linkText, en) || (en ? 'More' : 'Daugiau'))} →</a>` : ''}
    </article>`;
  }).join('');

  // Partneriai
  document.getElementById('partner-tiers').innerHTML = C.partners.map(t => `<div class="ptier">
      <p class="ptier-label">${esc(tx(t.label, en))}</p>
      <div class="plogos">${(t.logos || []).map(l => {
        const cap = tx(l.caption, en);
        const img = `<img src="${src(l.logo)}" alt="${esc(l.name)}" style="--h:${Number(l.height) || 50}px">`;
        const inner = img + (cap ? `<span>${esc(cap)}</span>` : '');
        return l.url ? `<a href="${esc(l.url)}" target="_blank" rel="noopener"${cap ? ' class="pl-cap"' : ''}>${inner}</a>` : `<span class="plogo${cap ? ' pl-cap' : ''}">${inner}</span>`;
      }).join('')}</div>
    </div>`).join('');

  // Galerija
  const f = (document.querySelector('.filters button.on') || {}).dataset?.f || 'all';
  document.getElementById('gallery').innerHTML = C.gallery.map(g =>
    `<figure data-c="${esc(g.category)}"${f !== 'all' && g.category !== f ? ' class="hide"' : ''}><img src="${src(g.image)}" alt="${esc(g.alt)}"></figure>`).join('');
};

const load = n => fetch(`content/${n}.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
Promise.all(['events', 'team', 'news', 'partners', 'gallery'].map(load)).then(([e, t, n, p, g]) => {
  C.events = e.items || []; C.team = t.items || []; C.news = n.items || [];
  C.partners = p.tiers || []; C.gallery = g.items || [];
  render(lang === 'en');
});

const MAIL = 'info@equivof.com';
const PARTNER_MAIL = 'partnerships@equivof.com';
const PRESS_MAIL = 'press@equivof.com';

// ---------- Kalba LT / EN ----------
const tr = [...document.querySelectorAll('[data-en]')];
tr.forEach(el => el.dataset.lt = el.innerHTML);
const ph = [...document.querySelectorAll('[data-en-ph]')];
ph.forEach(el => el.dataset.ltPh = el.placeholder);
let lang = 'lt';
const setLang = l => {
  lang = l;
  document.documentElement.lang = l;
  tr.forEach(el => el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.lt);
  ph.forEach(el => el.placeholder = l === 'en' ? el.dataset.enPh : el.dataset.ltPh);
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
  render(l === 'en');
  try { localStorage.setItem('equivof-lang', l); } catch (e) {}
};
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
let saved = null;
try { saved = localStorage.getItem('equivof-lang'); } catch (e) {}
if (saved === 'en') setLang('en');

// ---------- Meniu telefone ----------
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  burger.setAttribute('aria-expanded', false);
}));

// ---------- Galerija ----------
const gal = document.getElementById('gallery');
document.querySelectorAll('.filters button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filters button').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    const f = btn.dataset.f;
    gal.querySelectorAll('figure').forEach(fig => fig.classList.toggle('hide', f !== 'all' && fig.dataset.c !== f));
  });
});
const lb = document.getElementById('lb');
const lbImg = lb.querySelector('img');
gal.addEventListener('click', e => {
  const img = e.target.closest('figure')?.querySelector('img');
  if (!img) return;
  lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false;
});
lb.addEventListener('click', () => { lb.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

// ---------- Formos ----------
// Kol nėra serverio, formos paruošia el. laišką į info@equivof.com.
const note = (form, lt, en) => {
  let p = form.querySelector('.form-msg');
  if (!p) { p = document.createElement('p'); p.className = 'form-msg'; form.appendChild(p); }
  p.textContent = lang === 'en' ? en : lt;
};
const openMail = (form, subject, body, to = MAIL) => {
  location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  note(form,
    `Atidarome el. laišką. Jei jis neatsidarė, rašykite ${to}.`,
    `Opening your email app. If nothing opened, write to ${to}.`);
};

document.getElementById('newsletter').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('nl-email').value;
  openMail(e.target, 'Naujienlaiškio prenumerata', 'Noriu gauti EQUIVOF naujienlaiškį: ' + email);
});

document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const to = d.get('topic') === 'Partnerystė' ? PARTNER_MAIL : d.get('topic') === 'Žiniasklaida' ? PRESS_MAIL : MAIL;
  openMail(e.target, `${d.get('topic')}: ${d.get('name')}`, `${d.get('msg')}\n\n${d.get('name')}\n${d.get('email')}`, to);
});

document.getElementById('partner-form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const perks = d.getAll('perk');
  const body = `Įmonė: ${d.get('company')}\nEl. paštas: ${d.get('email')}\nPartnerystės lygis: ${d.get('tier')}\nSvarbiausia: ${perks.length ? perks.join(', ') : '-'}`;
  openMail(e.target, `Partnerystė: ${d.get('company')}`, body, PARTNER_MAIL);
});

// ---------- Kita ----------
const header = document.querySelector('.top');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });
document.getElementById('yr').textContent = Math.max(2027, new Date().getFullYear());
}
