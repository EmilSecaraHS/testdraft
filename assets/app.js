import { lei, esc, fara, ic, flacara, pret, selectieInitiala, rezumat, areDeAles, optiuniHTML, cantitateHTML, mini as poza, numeHTML } from './comun.js?v=7f6d312d';
import { M, P, COL } from './date.js?v=7f6d312d';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const produse = new Map(P.map((p) => [p.slug, p]));
const anunta = (t) => { $('[data-anunt]').textContent = t; };

/* ---------- Coșul ---------- */

const CHEIE = 'sugar-elixir-cos';
const MAX = 99;

// O linie: { s: slug, o: [id-uri opțiuni], n: cantitate }. Prețul se calculează mereu din catalog.
function citesteCos() {
  try {
    const brut = JSON.parse(localStorage.getItem(CHEIE)) || [];
    return brut.filter((l) => {
      const p = produse.get(l.s);
      return p && l.n > 0 && l.o.length === p.optiuni.length && p.optiuni.every((g, i) => g.o.some((o) => o.id === l.o[i]));
    });
  } catch {
    return [];
  }
}
let cos = citesteCos();

const bucati = () => cos.reduce((s, l) => s + l.n, 0);
const subtotal = () => cos.reduce((s, l) => s + l.n * pret(produse.get(l.s), l.o), 0);
const transport = (metoda) => (metoda === 'ridicare' || subtotal() >= M.transportGratuitDe ? 0 : M.transportCurier);

function salveaza() {
  localStorage.setItem(CHEIE, JSON.stringify(cos));
  deseneazaCos();
}

function adauga(slug, o, n = 1) {
  const cheie = o.join();
  const l = cos.find((x) => x.s === slug && x.o.join() === cheie);
  if (l) l.n = Math.min(MAX, l.n + n);
  else cos.push({ s: slug, o, n });
  salveaza();
  anunta(`${produse.get(slug).nume} a fost adăugat în coș.`);
  const b = $('[data-deschide="cos"]');
  b.classList.remove('salt');
  void b.offsetWidth;
  b.classList.add('salt');
}

const linieHTML = (l, i) => {
  const p = produse.get(l.s);
  const u = pret(p, l.o);
  return `<li class="linie" data-ton="${p.ton}"><a class="linie-foto" href="/${esc(p.slug)}/" tabindex="-1" aria-hidden="true"><img src="${poza(p)}" alt="" width="80" height="100"></a><div class="linie-text"><a class="linie-nume" href="/${esc(p.slug)}/">${numeHTML(p.nume)}</a><span class="linie-opt">${esc(rezumat(p, l.o).join(', '))}</span><div class="linie-jos" data-linie="${i}">${cantitateHTML(l.n, `Cantitate ${esc(p.nume)}`)}<b>${lei(u * l.n)}</b></div></div><button type="button" class="linie-sterge" data-sterge="${i}" aria-label="Scoate ${esc(p.nume)} din coș">${ic.sterge}</button></li>`;
};

function gratuitHTML() {
  const s = subtotal();
  const rest = M.transportGratuitDe - s;
  return `<div class="gratuit${rest <= 0 ? ' atins' : ''}"><p>${rest > 0 ? `Mai adaugă <b>${lei(rest)}</b> și transportul e gratuit.` : 'Ai transport gratuit la această comandă.'}</p><div class="gratuit-bara" style="--p:${Math.min(1, s / M.transportGratuitDe)}"><i></i>${flacara}</div></div>`;
}

function deseneazaCos() {
  const n = bucati();
  $$('[data-cos-n]').forEach((e) => { e.textContent = n; e.parentElement.classList.toggle('plin', n > 0); });
  $$('[data-deschide="cos"]').forEach((b) => b.setAttribute('aria-label', n ? `Deschide coșul, ${n} ${n === 1 ? 'produs' : 'produse'}` : 'Deschide coșul, gol'));
  pastreazaFocus($('[data-cos-corp]'), () => {
    $('[data-cos-corp]').innerHTML = cos.length
      ? `<ul class="linii">${cos.map(linieHTML).join('')}</ul><div class="cos-jos">${gratuitHTML()}<p class="total"><span>Valoarea coșului</span><b>${lei(subtotal())}</b></p><div class="cos-btn"><a class="btn btn-mare" href="/ro/shop/checkout/"><span>Mergi la finalizare</span>${ic.sageata}</a><button type="button" class="btn btn-contur" data-inchide><span>Continuă cumpărăturile</span></button></div></div>`
      : `<div class="cos-gol"><p>Încă nu ai ales nicio lumânare.</p><a class="btn" href="/webpage_48/"><span>Vezi produsele</span>${ic.sageata}</a></div>`;
  });
  deseneazaSumar();
}

// Redesenarea listei nu trebuie să piardă focusul de pe butonul + sau −.
function pastreazaFocus(zona, f) {
  const a = document.activeElement;
  const dentro = zona?.contains(a);
  const linie = dentro && a.closest('[data-linie]')?.dataset.linie;
  const cant = dentro && a.dataset.cant;
  f();
  if (linie != null && cant) {
    const b = $(`[data-linie="${linie}"] [data-cant="${cant}"]`, zona);
    (b && !b.disabled ? b : $(`[data-linie="${linie}"] [data-cant="1"]`, zona))?.focus();
  } else if (dentro && !document.contains(a)) (zona.closest('dialog')?.querySelector('[data-inchide]') || zona.querySelector('button, a'))?.focus();
}

/* ---------- Ferestre ---------- */

function deschide(id) {
  const d = document.getElementById(id);
  $$('dialog[open]').forEach((x) => x !== d && x.close());
  if (!d.open) d.showModal();
  if (id === 'cauta') { $('[data-cauta]').select(); cauta(); }
}

document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.nodeName === 'DIALOG') {
    const r = t.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close();
    return;
  }
  const b = t.closest('[data-deschide],[data-inchide],[data-adauga],[data-cant],[data-sterge],[data-lupa],[data-spre],[data-reset],[data-cod]');
  if (!b) return;
  const d = b.dataset;
  if (d.deschide) deschide(d.deschide);
  else if ('inchide' in d) b.closest('dialog').close();
  else if (d.adauga) alege(produse.get(d.adauga), b);
  else if (d.sterge) { const [l] = cos.splice(+d.sterge, 1); salveaza(); anunta(`${produse.get(l.s).nume} a fost scos din coș.`); }
  else if (d.cant) {
    const linie = b.closest('[data-linie]');
    if (linie) {
      const l = cos[+linie.dataset.linie];
      l.n = Math.min(MAX, Math.max(1, l.n + +d.cant));
      salveaza();
    } else {
      const f = b.closest('form');
      f.dataset.n = Math.min(MAX, Math.max(1, (+f.dataset.n || 1) + +d.cant));
      actualizeaza(f);
    }
  } else if (d.lupa) { $('#lupa img')?.remove(); $('#lupa').insertAdjacentHTML('beforeend', `<img src="${esc(d.lupa)}" alt="${esc($('img', b).alt)}">`); deschide('lupa'); }
  else if (d.spre) { const pista = $('.galerie-pista'); pista.scrollTo({ left: pista.clientWidth * +d.spre }); }
  else if ('reset' in d) { $('[data-filtre]').reset(); filtreaza(); }
  else if ('cod' in d) verificaCod($('#c-cod').value.trim());
});

/* ---------- Alegerea opțiunilor ---------- */

const selectie = (f, p) => p.optiuni.map((g, i) => {
  const el = f.querySelector(`[name$="-${i}"]:checked, input[type="hidden"][name$="-${i}"]`);
  return +el.value;
});

function actualizeaza(f) {
  const p = produse.get(f.dataset.produs);
  const n = +f.dataset.n || 1;
  const o = selectie(f, p);
  $$('[data-pret]', f).forEach((e) => { e.textContent = lei(pret(p, o) * n); });
  if (f.id === 'cumpara') {
    $('[data-bara] [data-pret]').textContent = lei(pret(p, o) * n);
    $('[data-bara-text]').textContent = [n > 1 ? `${n} ×` : '', rezumat(p, o).join(', ')].filter(Boolean).join(' ');
  }
  const c = $('.cant', f);
  if (c) {
    $('output', c).textContent = n;
    $('[data-cant="-1"]', c).disabled = n <= 1;
    $('[data-cant="1"]', c).disabled = n >= MAX;
  }
  p.optiuni.forEach((g, i) => {
    const out = f.querySelector(`[name$="-${i}"]`)?.closest('.grup')?.querySelector('legend output');
    if (out) out.textContent = g.o.find((x) => x.id === o[i]).n.toLowerCase();
  });
}

function confirma(b) {
  const s = $('span', b);
  const vechi = s.textContent;
  if (b.classList.contains('gata')) return;
  b.classList.add('gata');
  b.insertAdjacentHTML('beforeend', flacara);
  s.textContent = 'În coș';
  setTimeout(() => { b.classList.remove('gata'); $('.flacara', b)?.remove(); s.textContent = vechi; }, 1800);
}

function alege(p, buton) {
  if (!areDeAles(p)) {
    adauga(p.slug, selectieInitiala(p));
    confirma(buton);
    setTimeout(() => deschide('cos'), 350);
    return;
  }
  const f = $('[data-opt-form]');
  f.dataset.produs = p.slug;
  f.dataset.n = 1;
  f.dataset.ton = p.ton;
  f.innerHTML = `<div class="foaie-cap"><img src="${poza(p)}" alt="" width="120" height="150"><div><h2 id="opt-t">${numeHTML(p.nume)}</h2>${p.arome ? `<p>${esc(p.arome)}</p>` : ''}</div><button type="button" class="rotund" data-inchide aria-label="Înapoi la produse">${ic.x}</button></div><div class="foaie-corp">${optiuniHTML(p, 's')}</div><div class="foaie-jos">${cantitateHTML()}<button class="btn btn-plin btn-mare"><span>Adaugă în coș</span><b data-pret></b></button></div>`;
  actualizeaza(f);
  deschide('optiuni');
}

document.addEventListener('change', (e) => {
  const f = e.target.closest('form[data-produs]');
  if (f) actualizeaza(f);
});

document.addEventListener('submit', (e) => {
  const f = e.target;
  if (!f.dataset.produs) return;
  e.preventDefault();
  const p = produse.get(f.dataset.produs);
  adauga(p.slug, selectie(f, p), +f.dataset.n || 1);
  if (!f.closest('dialog')) confirma(e.submitter || $('.btn-plin', f));
  setTimeout(() => deschide('cos'), f.closest('dialog') ? 0 : 350);
});

/* ---------- Vitrina de pe prima pagină ---------- */

const tavi = $('[data-tavi]');
if (tavi) {
  const lat = matchMedia('(min-width: 901px)');
  const toate = $$('.tava', tavi);
  const seteaza = () => toate.forEach((t) => {
    const activ = !lat.matches || t.classList.contains('deschisa');
    $('.tava-info', t).inert = !activ;
    $('.tava-deschide', t).setAttribute('aria-expanded', activ);
    $('.tava-deschide', t).hidden = activ;
  });
  const arata = (t, focus) => {
    if (t.classList.contains('deschisa')) return;
    toate.forEach((x) => x.classList.toggle('deschisa', x === t));
    seteaza();
    if (focus) $('.tava-info a', t).focus({ preventScroll: true });
  };
  let asteapta;
  for (const t of toate) {
    $('.tava-deschide', t).addEventListener('click', () => arata(t, true));
    t.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !lat.matches) return;
      clearTimeout(asteapta);
      asteapta = setTimeout(() => arata(t), 140);
    });
    t.addEventListener('pointerleave', () => clearTimeout(asteapta));
  }
  lat.addEventListener('change', seteaza);
  seteaza();
}

/* ---------- Raftul cu pahare: flăcările se aprind pe rând ---------- */

const raft = $('[data-raft]');
if (raft) {
  const io = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return;
    io.disconnect();
    raft.classList.add('aprins');
  }, { threshold: 0.35 });
  io.observe(raft);
}

/* ---------- Buchetul în culoarea aleasă ---------- */

const buchet = $('[data-buchet]');
if (buchet) {
  const poze = $$('.buchet-foto img', buchet);
  const incarca = (i) => { if (poze[i].dataset.src) { poze[i].src = poze[i].dataset.src; delete poze[i].dataset.src; } };
  buchet.addEventListener('pointerover', (e) => { const r = $('input', e.target.closest('.mostra') || document.createElement('i')); if (r) incarca(+r.value); });
  buchet.addEventListener('change', async (e) => {
    const { value, dataset: d } = e.target;
    buchet.style.setProperty('--camp', d.camp);
    $('[data-buchet-text]', buchet).textContent = d.text;
    $('[data-buchet-link]', buchet).href = d.h;
    incarca(+value);
    await poze[value].decode().catch(() => {});
    if (e.target.checked) poze.forEach((x, i) => x.classList.toggle('activ', i === +value));
  });
}

/* ---------- Pagina de produs ---------- */

const formProdus = $('.p-produs .produs-info');
if (formProdus) {
  const c = new URLSearchParams(location.search).get('culoare');
  if (c) {
    const p = produse.get(formProdus.dataset.produs);
    const i = p.optiuni.findIndex((g) => /^Culoare( principală)?$/.test(g.n));
    const o = p.optiuni[i]?.o.find((x) => x.n === c);
    if (o) { $(`[name="p-${i}"][value="${o.id}"]`, formProdus).checked = true; actualizeaza(formProdus); }
  }
  const pista = $('.galerie-pista');
  const mici = $$('[data-spre]');
  if (mici.length)
    pista.addEventListener('scroll', () => {
      const i = Math.round(pista.scrollLeft / pista.clientWidth);
      mici.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    }, { passive: true });
}

// Pe telefon, butonul de cumpărare rămâne la îndemână când cel din pagină iese din ecran.
const bara = $('[data-bara]');
if (bara) {
  const b = $('button', bara);
  const p = produse.get(formProdus.dataset.produs);
  let deAles = false;
  new IntersectionObserver(([x]) => {
    const sus = x.boundingClientRect.top < 0;
    bara.classList.toggle('sus', !x.isIntersecting);
    bara.inert = x.isIntersecting;
    // Până ajunge la opțiuni, butonul îl duce întâi la ele.
    deAles = !sus && areDeAles(p);
    $('span', b).textContent = deAles ? 'Alege' : 'Adaugă';
  }, { rootMargin: '-70px 0px 0px' }).observe($('.produs-cumpara'));
  b.addEventListener('click', (e) => {
    if (!deAles) return;
    e.preventDefault();
    $('.grup:not(.grup-fix)', formProdus).scrollIntoView({ block: 'start' });
  });
}

/* ---------- Texte și cuprins pe ecrane mici ---------- */

const mic = matchMedia('(max-width: 700px)');
const introducere = $('.cap p');
if (introducere && mic.matches) {
  introducere.classList.add('scurt');
  if (introducere.scrollHeight > introducere.clientHeight + 8) {
    introducere.insertAdjacentHTML('afterend', '<button type="button" class="citeste">Citește tot</button>');
    $('.citeste').addEventListener('click', (e) => { introducere.classList.remove('scurt'); e.target.remove(); });
  } else introducere.classList.remove('scurt');
}
const cuprins = $('[data-cuprins]');
if (cuprins && matchMedia('(max-width: 900px)').matches) cuprins.open = false;

/* ---------- Filtre ---------- */

function filtreaza() {
  const f = $('[data-filtre]');
  const g = $('[data-grila]');
  const { aroma, colectie, ordine } = Object.fromEntries(new FormData(f));
  let n = 0;
  const carduri = $$('.prod', g);
  carduri.forEach((c, i) => {
    c.dataset.i ??= i;
    const da = (!aroma || c.dataset.aroma.split(' ').includes(aroma)) && (!colectie || c.dataset.col.split(' ').includes(colectie));
    c.hidden = !da;
    n += da;
  });
  const dupa = {
    pret: (a, b) => a.dataset.pret - b.dataset.pret,
    'pret-d': (a, b) => b.dataset.pret - a.dataset.pret,
    nume: (a, b) => produse.get(a.dataset.slug).nume.localeCompare(produse.get(b.dataset.slug).nume, 'ro'),
  }[ordine] || ((a, b) => a.dataset.i - b.dataset.i);
  g.append(...carduri.sort(dupa));
  $('[data-filtre-n]').textContent = n === 1 ? 'Un produs' : `${n}${n >= 20 ? ' de' : ''} produse`;
  $('[data-gol]').hidden = n > 0;
  const q = new URLSearchParams(Object.entries({ aroma, colectie, ordine }).filter(([, v]) => v));
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
}
const filtre = $('[data-filtre]');
if (filtre) {
  for (const [k, v] of new URLSearchParams(location.search)) if (filtre.elements[k]) filtre.elements[k].value = v;
  filtre.addEventListener('change', filtreaza);
  filtre.addEventListener('submit', (e) => e.preventDefault());
  if (location.search) filtreaza();
}

/* ---------- Căutare ---------- */

const index = P.map((p) => ({ p, n: fara(p.nume), a: fara(p.arome || ''), t: fara([p.nume, p.arome, ...p.optiuni.flatMap((g) => (/Arom|parfum/.test(g.n) ? g.o.map((o) => o.n) : [])), ...p.colectii.map((s) => COL.find((c) => c.slug === s).nume)].join(' ')) }));

function cauta() {
  const q = fara($('[data-cauta]').value.trim());
  const rez = $('[data-cauta-rez]');
  if (!q) {
    rez.innerHTML = `<p class="cautare-t">Sau pornește de la o colecție</p><div class="mm-col">${COL.map((c) => `<a class="mc" data-ton="${c.ton}" href="/${c.slug}/">${c.nume}</a>`).join('')}</div>`;
    return;
  }
  const cuv = q.split(/\s+/);
  const gasite = index
    .filter((x) => cuv.every((w) => x.t.includes(w)))
    .sort((a, b) => b.n.startsWith(q) - a.n.startsWith(q) || b.n.includes(q) - a.n.includes(q) || b.a.includes(q) - a.a.includes(q))
    .slice(0, 12);
  rez.innerHTML = gasite.length
    ? `<ul class="rezultate">${gasite.map(({ p }) => `<li><a href="/${esc(p.slug)}/" data-ton="${p.ton}"><img src="${poza(p)}" alt="" width="64" height="80"><span><strong>${numeHTML(p.nume)}</strong>${p.arome ? `<small>${esc(p.arome)}</small>` : ''}</span><b>${lei(pret(p, selectieInitiala(p)))}</b></a></li>`).join('')}</ul>`
    : `<p class="cautare-t">Nicio lumânare pentru „${esc($('[data-cauta]').value.trim())}”. Încearcă o aromă: vanilie, portocală, trandafiri.</p>`;
}
$('[data-cauta]').addEventListener('input', cauta);
$('#cauta').addEventListener('keydown', (e) => {
  const l = $$('.cautare-rez a');
  const i = l.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); l[Math.min(l.length - 1, i + 1)]?.focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? l[i - 1] : $('[data-cauta]')).focus(); }
  else if (e.key === 'Enter' && i < 0 && $('.rezultate')) { e.preventDefault(); l[0].click(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.nodeName) && !$('dialog[open]')) { e.preventDefault(); deschide('cauta'); }
});

/* ---------- Meniul Colecții ---------- */

const navCol = $('.nav-col');
if (navCol) {
  const b = $('button', navCol);
  const stare = (v) => { navCol.classList.toggle('deschis', v); b.setAttribute('aria-expanded', v); };
  let t;
  let prinHover = false;
  b.addEventListener('click', () => { if (prinHover) { prinHover = false; return; } stare(!navCol.classList.contains('deschis')); });
  navCol.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); prinHover = !navCol.classList.contains('deschis'); stare(true); });
  navCol.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; prinHover = false; t = setTimeout(() => stare(false), 180); });
  navCol.addEventListener('focusout', (e) => { if (!navCol.contains(e.relatedTarget)) stare(false); });
  navCol.addEventListener('keydown', (e) => { if (e.key === 'Escape') { stare(false); b.focus(); } });
  document.addEventListener('click', (e) => { if (!navCol.contains(e.target)) stare(false); });
}

/* ---------- Formulare ---------- */

const REGULI = {
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Scrie adresa completă, de exemplu ana@exemplu.ro.'],
  telefon: [(v) => v.replace(/\D/g, '').length >= 10, 'Scrie numărul complet, cu cel puțin 10 cifre.'],
  codpostal: [(v) => /^\d{6}$/.test(v.replace(/\s/g, '')), 'Codul poștal are 6 cifre.'],
};
const LIPSA = { email: 'Scrie adresa de e-mail.', telefon: 'Scrie numărul de telefon.', nume: 'Scrie numele și prenumele.', strada: 'Scrie strada și numărul.', codpostal: 'Scrie codul poștal.', oras: 'Scrie orașul.', mesaj: 'Scrie mesajul.' };

function verificaCamp(el) {
  const k = el.name.replace(/^l-/, '');
  const v = el.value.trim();
  let er = '';
  if (!v) er = el.required ? LIPSA[k] : '';
  else if (REGULI[k] && !REGULI[k][0](v)) er = REGULI[k][1];
  const p = $(`[data-er="${el.name}"]`, el.form);
  if (p) p.textContent = er;
  el.setAttribute('aria-invalid', !!er);
  return !er;
}
const campuri = (f) => [...f.elements].filter((e) => /^(text|email|tel|textarea)$/.test(e.type) && !e.matches(':disabled'));
function verifica(f) {
  const rele = campuri(f).filter((e) => !verificaCamp(e));
  rele[0]?.focus();
  return !rele.length;
}
document.addEventListener('focusout', (e) => { if (e.target.form?.noValidate && e.target.value && e.target.name) verificaCamp(e.target); });
document.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') verificaCamp(e.target); });

const trimite = (url, date) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(date) }).then((r) => { if (!r.ok) throw new Error(r.status); return r; });

$$('[data-formular]').forEach((f) =>
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!verifica(f)) return;
    const d = Object.fromEntries(new FormData(f));
    const tip = f.dataset.formular;
    const b = $('.btn', f);
    if (!M.endpointFormular) {
      const [subiect, corp] = tip === 'contact'
        ? [`Mesaj de pe site, ${d.nume}`, `${d.mesaj}\n\n${d.nume}\n${d.email}${d.telefon ? `\n${d.telefon}` : ''}`]
        : ['Vreau noutăți de la Sugar Elixir', `Vreau să primesc noutăți la adresa ${d.email}.`];
      location.href = `mailto:${M.email}?subject=${encodeURIComponent(subiect)}&body=${encodeURIComponent(corp)}`;
      return;
    }
    b.disabled = true;
    try {
      await trimite(M.endpointFormular, { tip, ...d });
      f.reset();
      $('span', b).textContent = 'Trimis';
      anunta('Mesajul a fost trimis.');
    } catch {
      $('span', b).textContent = 'Nu s-a trimis. Încearcă din nou';
    }
    b.disabled = false;
  }),
);

/* ---------- Finalizarea comenzii ---------- */

const comanda = $('[data-checkout]');
const confirmare = $('[data-confirmare]');
const acasa = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

// Ce spune serverul despre magazin: „previzualizare” (neconfigurat), „test” sau „live”.
// Fără răspuns, pe calculatorul de lucru e previzualizare; pe internet, comenzile sunt oprite.
let magazin = { mod: '' };
const magazinGata = comanda || confirmare
  ? fetch('/api/comanda.php', { cache: 'no-store' }).then((r) => r.json()).then((d) => (d.mod ? d : Promise.reject())).catch(() => ({ mod: acasa ? 'previzualizare' : 'oprit' })).then((d) => { magazin = d; afiseazaMod(); })
  : null;

function afiseazaMod() {
  const b = $('[data-previz]');
  const t = {
    previzualizare: '<strong>Previzualizare.</strong> Poți parcurge tot fluxul, dar comanda nu se trimite și nu se plătește nimic.',
    test: '<strong>Mod de test.</strong> Plătești cu un card de test Netopia. Nu se iau bani adevărați.',
    oprit: `<strong>Comenzile online nu merg acum.</strong> Scrie-ne la <a href="mailto:${M.email}">${M.email}</a> și te ajutăm. Coșul tău rămâne salvat.`,
  }[magazin.mod];
  b.hidden = !t;
  b.innerHTML = t || '';
  const p = $('[data-paypo]');
  if (p) p.hidden = !(magazin.paypo || magazin.mod === 'previzualizare');
  deseneazaSumar();
}

async function cere(cale, date) {
  const r = await fetch(cale, date ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(date) } : { cache: 'no-store' });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw Object.assign(new Error(d?.eroare || 'Nu am putut lua legătura cu magazinul. Verifică conexiunea și încearcă din nou.'), { http: r.status });
  return d;
}

const liniiComanda = () => cos.map((l) => ({ id: produse.get(l.s).id, optiuni: l.o, cantitate: l.n }));
const amprenta = () => JSON.stringify(cos);

// Codul activat, valabil doar pentru coșul pentru care l-a confirmat serverul.
let cod = { text: '', bani: 0, pentru: '', eroare: '' };
const scade = () => (cod.bani && cod.pentru === amprenta() ? cod.bani : 0);

async function verificaCod(text) {
  if (magazin.mod === 'previzualizare') cod = { text, bani: 0, pentru: '', eroare: text ? 'În previzualizare codurile nu pot fi verificate.' : 'Scrie codul de reducere.' };
  else if (!text) cod = { text, bani: 0, pentru: '', eroare: 'Scrie codul de reducere.' };
  else {
    const pentru = amprenta();
    try {
      const r = await cere('/api/cod.php', { cod: text, produse: liniiComanda() });
      cod = { text: r.cod, bani: r.bani, pentru, eroare: '' };
      anunta(`Codul ${r.cod} a fost aplicat.`);
    } catch (e) {
      cod = { text, bani: 0, pentru: '', eroare: e.message };
    }
  }
  deseneazaSumar();
}

function deseneazaSumar() {
  const z = $('[data-sumar]');
  if (!z) return;
  comanda.hidden = !cos.length;
  if (!cos.length) {
    z.innerHTML = `<p>Coșul tău e gol.</p><a class="btn" href="/webpage_48/"><span>Vezi produsele</span>${ic.sageata}</a>`;
    return;
  }
  // Coșul s-a schimbat după activare: cerem din nou reducerea.
  if (cod.bani && cod.pentru !== amprenta()) { const t = cod.text; cod = { ...cod, bani: 0 }; verificaCod(t); }
  const s = subtotal();
  const t = transport(comanda.elements.livrare.value);
  const r = scade();
  const subMinim = s < M.comandaMinima;
  const scris = $('#c-cod')?.value ?? cod.text;
  $('[data-curier]').textContent = s >= M.transportGratuitDe ? 'Gratuit' : lei(M.transportCurier);
  pastreazaFocus(z, () => {
    z.innerHTML = `<ul class="linii">${cos.map(linieHTML).join('')}</ul>${gratuitHTML()}
<div class="cod"><label for="c-cod">Cod de reducere</label><div><input id="c-cod" autocomplete="off" autocapitalize="characters" aria-describedby="e-cod"><button type="button" class="btn btn-contur" data-cod><span>Activează</span></button></div><p class="camp-er" id="e-cod" role="alert">${esc(cod.eroare)}</p></div>
<dl class="socoteala"><div><dt>Produse</dt><dd>${lei(s)}</dd></div>${r ? `<div><dt>Reducere ${esc(cod.text)}</dt><dd>−${lei(r)}</dd></div>` : ''}<div><dt>Cost de livrare</dt><dd>${t ? lei(t) : 'Gratuit'}</dd></div><div class="socoteala-t"><dt>Total</dt><dd>${lei(s - r + t)}</dd></div></dl>
${subMinim ? `<p class="camp-er">Comanda minimă este de ${lei(M.comandaMinima)}. Mai adaugă produse de ${lei(M.comandaMinima - s)}.</p>` : ''}
<button class="btn btn-mare btn-lat" form="comanda"${subMinim || !magazin.mod || magazin.mod === 'oprit' ? ' disabled' : ''}><span>Cumpără și plătește</span>${ic.sageata}</button><p class="camp-er" data-er-comanda role="alert"></p>
<p class="nota">Prin plasarea comenzii accepți <a href="/termeni-si-conditii/">termenii și condițiile</a>.</p>`;
    $('#c-cod').value = scris;
  });
}

const FORMULAR = 'sugar-elixir-formular';

if (comanda) {
  // După o plată nereușită, clientul găsește formularul completat.
  try {
    for (const [k, v] of JSON.parse(sessionStorage.getItem(FORMULAR)) || []) {
      if (k === 'cod' && v) { magazinGata.then(() => { $('#c-cod').value = v; verificaCod(v); }); continue; }
      const el = comanda.elements[k];
      if (!el) continue;
      if (el.type === 'checkbox') { el.checked = true; $('[data-alta-campuri]').hidden = $('[data-alta-campuri]').disabled = false; } else el.value = v;
    }
  } catch { sessionStorage.removeItem(FORMULAR); }

  comanda.addEventListener('change', (e) => {
    if ('alta' in e.target.dataset) {
      const z = $('[data-alta-campuri]');
      z.hidden = z.disabled = !e.target.checked;
    } else if (e.target.name === 'livrare') deseneazaSumar();
  });
  comanda.addEventListener('submit', async (e) => {
    e.preventDefault();
    await magazinGata;
    if (!cos.length || subtotal() < M.comandaMinima || magazin.mod === 'oprit' || !verifica(comanda)) return;
    const scris = $('#c-cod').value.trim();
    if (scris && scris.toUpperCase() !== cod.text.toUpperCase()) {
      await verificaCod(scris);
      $('#c-cod').focus();
      return; // clientul vede întâi totalul cu reducere
    }
    const client = Object.fromEntries(new FormData(comanda));
    const t = transport(client.livrare);
    const total = subtotal() - scade() + t;
    if (magazin.mod === 'previzualizare') {
      sessionStorage.setItem('sugar-elixir-comanda', JSON.stringify({ produse: cos.map((l) => { const p = produse.get(l.s); return { nume: p.nume, optiuni: rezumat(p, l.o), cantitate: l.n, pret: pret(p, l.o) }; }), reducere: { cod: '', bani: 0 }, transport: t, total }));
      cos = [];
      salveaza();
      location.href = '/comanda-confirmata/';
      return;
    }
    const b = $('[form="comanda"]');
    b.disabled = true;
    $('span', b).textContent = 'Se deschide plata…';
    sessionStorage.setItem(FORMULAR, JSON.stringify([...new FormData(comanda), ['cod', scade() ? cod.text : '']]));
    try {
      const { url } = await cere('/api/comanda.php', { client, codReducere: scade() ? cod.text : '', produse: liniiComanda(), total });
      location.href = url;
    } catch (er) {
      b.disabled = false;
      $('span', b).textContent = 'Cumpără și plătește';
      $('[data-er-comanda]').textContent = er.message;
    }
  });
}

/* ---------- Confirmarea ---------- */

const recapHTML = (c) => `<ul class="recap">${c.produse.map((p) => `<li><span>${p.cantitate} × <strong>${esc(p.nume)}</strong><small>${esc(p.optiuni.join(', '))}</small></span><b>${lei(p.cantitate * p.pret)}</b></li>`).join('')}${c.reducere.bani ? `<li><span>Reducere ${esc(c.reducere.cod)}</span><b>−${lei(c.reducere.bani)}</b></li>` : ''}<li><span>Cost de livrare</span><b>${c.transport ? lei(c.transport) : 'Gratuit'}</b></li><li class="recap-t"><span>Total</span><b>${lei(c.total)}</b></li></ul>`;

function arataConfirmarea(stare, c) {
  const inapoi = ['/', 'Înapoi la pagina principală'];
  const cosul = ['/ro/shop/checkout/', 'Încearcă din nou'];
  const [titlu, text, aprins, recap, [h, t]] = {
    asteptare: ['Verificăm plata', 'Durează câteva secunde. Nu închide pagina.', false, false, inapoi],
    platita: ['Vă mulțumim pentru comandă', c ? `Comanda dumneavoastră ${c.numar ? `<strong>${esc(c.numar)}</strong> ` : ''}a fost acceptată.${c.numar ? ' Îți trimitem confirmarea pe e-mail.' : ''}` : '', true, true, inapoi],
    intarzie: ['Plata încă se confirmă', `Comanda <strong>${esc(c?.numar || '')}</strong> e înregistrată și așteptăm răspunsul băncii. Îți scriem pe e-mail imediat ce vine. Te rugăm să nu plătești din nou.`, false, true, inapoi],
    respinsa: ['Plata nu a trecut', 'Banca nu a aprobat plata și comanda nu a fost plasată. Coșul tău e păstrat: poți încerca din nou sau cu alt card.', false, false, cosul],
    anulata: ['Plata nu a fost făcută', 'Comanda nu a fost plasată. Coșul tău e păstrat, îl găsești exact cum l-ai lăsat.', false, false, cosul],
    verificare: ['Plata e în verificare', `Am primit comanda <strong>${esc(c?.numar || '')}</strong>, dar plata trebuie verificată. Te contactăm noi. Te rugăm să nu plătești din nou.`, false, true, inapoi],
    rambursata: ['Banii au fost returnați', `Plata pentru comanda <strong>${esc(c?.numar || '')}</strong> a fost returnată.`, false, true, inapoi],
    lipsa: ['Nu găsim comanda', `Dacă ai plătit, scrie-ne la <a href="mailto:${M.email}">${M.email}</a> și o găsim împreună.`, false, false, inapoi],
  }[stare];
  $('h1', confirmare).textContent = titlu;
  document.title = `${titlu} | Sugar Elixir`;
  $('[data-c-text]', confirmare).innerHTML = text;
  $('.multumim-desen', confirmare).classList.toggle('aprins', aprins);
  $('[data-c-recap]', confirmare).innerHTML = recap && c ? recapHTML(c) : '';
  const b = $('.btn', confirmare);
  b.href = h;
  $('span', b).textContent = t;
}

async function urmaresteplata() {
  const q = new URLSearchParams(location.search);
  if (!q.get('c')) {
    await magazinGata;
    const c = magazin.mod === 'previzualizare' && JSON.parse(sessionStorage.getItem('sugar-elixir-comanda') || 'null');
    arataConfirmarea(c ? 'platita' : 'lipsa', c);
    return;
  }
  const cale = `/api/stare.php?${new URLSearchParams({ c: q.get('c'), k: q.get('k') || '' })}`;
  const anulat = q.has('anulat');
  arataConfirmarea('asteptare');
  let c = null;
  for (let i = 0; i < (anulat ? 2 : 20); i++) {
    if (i) await new Promise((r) => setTimeout(r, 3000));
    try { c = await cere(cale); } catch (e) { if (e.http === 404) { arataConfirmarea('lipsa'); return; } continue; }
    if (['platita', 'verificare', 'rambursata', 'contestata'].includes(c.stare)) {
      if (c.stare !== 'rambursata') { cos = []; salveaza(); sessionStorage.removeItem(FORMULAR); }
      arataConfirmarea(c.stare === 'contestata' ? 'verificare' : c.stare, c);
      return;
    }
    // O plată respinsă poate fi reluată cu alt card în pagina Netopia, deci mai verificăm o dată.
    if (['respinsa', 'anulata', 'esuata'].includes(c.stare) && i) break;
  }
  const final = c && ['respinsa', 'esuata'].includes(c.stare) ? 'respinsa' : (anulat || c?.stare === 'anulata') ? 'anulata' : 'intarzie';
  arataConfirmarea(final, c);
}
if (confirmare) urmaresteplata();

/* ---------- Poza cardului devine poza din pagina produsului ---------- */

const imgPentru = (url) => {
  const cale = decodeURI(new URL(url).pathname);
  const a = $$('a[href]').find((x) => decodeURI(x.pathname) === cale && x.offsetParent && $('img', x));
  return a && $('img', a);
};
addEventListener('pageswap', (e) => {
  const u = e.viewTransition && e.activation?.entry?.url;
  const i = u && imgPentru(u);
  if (i) { $$('.galerie-foto img').forEach((x) => { x.style.viewTransitionName = 'none'; }); i.style.viewTransitionName = 'produs'; }
});
addEventListener('pagereveal', (e) => {
  const u = e.viewTransition && window.navigation?.activation?.from?.url;
  if (!u || $('.p-produs')) return;
  const i = imgPentru(u);
  if (!i) return;
  i.style.viewTransitionName = 'produs';
  e.viewTransition.finished.finally(() => { i.style.viewTransitionName = ''; });
});

// Coșul rămâne la fel în toate filele și la întoarcerea cu „Înapoi”.
addEventListener('storage', (e) => { if (e.key === CHEIE) { cos = citesteCos(); deseneazaCos(); } });
addEventListener('pageshow', (e) => { if (e.persisted) { cos = citesteCos(); deseneazaCos(); } });

$$('form[data-produs]').forEach((f) => actualizeaza(f));
deseneazaCos();
