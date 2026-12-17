// Cod folosit și de generator (build.mjs), și în browser (app.js).

export const lei = (bani) => {
  const v = bani / 100;
  return (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ',')) + ' lei';
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const fara = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const svg = (cale, extra = '') =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${cale}</svg>`;

export const ic = {
  cos: svg('<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.800H8.200a2 2 0 0 1-2-1.800z"/><path d="M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>'),
  cauta: svg('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>'),
  meniu: svg('<path d="M4 8h16M4 16h16"/>'),
  x: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  sageata: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  jos: svg('<path d="m6 9 6 6 6-6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  sterge: svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'),
  ig: svg('<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><path d="M16.600 7.400h.01"/>'),
  fb: svg('<path d="M14 21v-8h3l.5-3.500H14V7.500c0-1 .5-2 2-2h1.500V3H15c-3 0-4.500 1.800-4.500 4.300v2.200H7.500V13h3v8"/>'),
  tt: svg('<path d="M14 4v11a4 4 0 1 1-4-4M14 4c.3 2.800 2.200 4.700 5 5"/>'),
};

export const flacara =
  '<svg class="flacara" viewBox="0 0 24 36" aria-hidden="true"><path class="fl-a" d="M12 1c2 7 10 11 10 21a10 10 0 0 1-20 0C2 15 9 11 12 1z"/><path class="fl-b" d="M12.500 15c.8 4 4.500 6 4.500 11a5 5 0 0 1-10 0c0-4 4-6 5.500-11z"/></svg>';

// Paharul desenat: sticlă, ceară în culoarea aromei, frișcă și fitil.
export const pahar =
  '<svg class="pahar" viewBox="0 0 60 84" preserveAspectRatio="none" aria-hidden="true"><path class="pa-fitil" d="M30 16V5"/><path class="pa-frisca" d="M9 29c-5-4-2-11 4-10 0-7 8-9 11-5 3-5 10-5 12 0 4-3 11 0 10 6 6 0 8 6 4 9z"/><path class="pa-sticla" d="M6 27h48l-4 48a7 7 0 0 1-7 6H17a7 7 0 0 1-7-6z"/><path class="pa-ceara" d="M9 43h42l-2.600 31.500a5 5 0 0 1-5 4.500H16.600a5 5 0 0 1-5-4.500z"/><path class="pa-eticheta" d="M19 51h22v16H19z"/></svg>';

const CULORI = {
  rosu: '#d3202f', roz: '#f58ac0', 'roz pal': '#f7c9d6', 'baby pink': '#f9bcd2', portocaliu: '#f5822b', galben: '#f8cf3a',
  verde: '#3f9e5a', 'verde menta': '#8fd9bd', albastru: '#2f6fd0', 'baby blue': '#a9d4f5', turcoaz: '#2cb9b3', mov: '#7a45b8',
  violet: '#6a37a8', 'mov / violet': '#6f3cb0', lila: '#c3a5e6', alb: '#ffffff', negru: '#1d1519', maro: '#70452c', 'bej / crem': '#ead6b8',
};
export const culoare = (nume) => {
  const k = fara(nume);
  if (k === 'multicolor' || k.startsWith('culori')) return 'conic-gradient(from 20deg,#d3202f,#f5822b,#f8cf3a,#3f9e5a,#2f6fd0,#7a45b8,#f58ac0,#d3202f)';
  return CULORI[k] || CULORI[k.split(',')[0]] || null;
};

export const numeHTML = (n) => esc(n).replace(/ (X[LS]|SE|M\d)$/, ' <span class="cod-nume">$1</span>');

export const selectieInitiala = (p) => p.optiuni.map((g) => g.o[0].id);

export const pret = (p, sel) =>
  p.optiuni.reduce((s, g, i) => s + (g.o.find((o) => o.id === sel[i])?.plus || 0), p.pret);

export const pretMinim = (p) => p.optiuni.reduce((s, g) => s + Math.min(...g.o.map((o) => o.plus || 0)), p.pret);

export const arePreturi = (p) => p.optiuni.some((g) => new Set(g.o.map((o) => o.plus || 0)).size > 1);

export const areDeAles = (p) => p.optiuni.some((g) => g.o.length > 1);

export const rezumat = (p, sel) =>
  p.optiuni.map((g, i) => {
    const o = g.o.find((x) => x.id === sel[i]);
    if (/^Fără/.test(o.n)) return o.n.toLowerCase();
    return /^(Dimensiune|Bucăți|Variantă|Aromă$)/.test(g.n) ? o.n : `${g.n}: ${o.n.toLowerCase()}`;
  });

const FORMA = { mic: 'mic', mare: 'mare', lat: 'lat', large: 'large', xl: 'XL' };

// Un grup de opțiuni: pahare la scară, mostre de culoare sau etichete cu text.
export function grupHTML(p, g, i, uid, ales, scurt) {
  const nume = `${uid}-${i}`;
  const total = (o) => pretMinim(p) - Math.min(...g.o.map((x) => x.plus || 0)) + (o.plus || 0);
  const areP = new Set(g.o.map((o) => o.plus || 0)).size > 1;
  if (g.o.length === 1)
    return `<div class="grup grup-fix"><span class="grup-nume">${g.n}</span> <span>${esc(g.o[0].n)}</span><input type="hidden" name="${nume}" value="${g.o[0].id}"></div>`;
  const radio = (o) => `<input type="radio" name="${nume}" value="${o.id}"${o.id === ales ? ' checked' : ''}>`;
  const alesN = g.o.find((o) => o.id === ales)?.n;
  if (g.o.some((o) => o.p))
    return `<fieldset class="grup grup-pahare"><legend class="${scurt ? 'sr' : 'grup-nume'}">${g.n}</legend><div class="pahare">${g.o
      .map((o) => `<label class="opt-pahar f-${o.p}">${radio(o)}<span class="opt-desen">${flacara}${pahar}</span><span class="opt-g">${o.g} g</span><span class="opt-f">${FORMA[o.p]}</span><span class="opt-pret">${lei(total(o))}</span></label>`)
      .join('')}</div></fieldset>`;
  if (/^Culo/.test(g.n) && g.n !== 'Culoare și parfum')
    return `<fieldset class="grup"><legend class="grup-nume">${g.n}: <output>${esc(alesN.toLowerCase())}</output></legend><div class="mostre">${g.o
      .map((o) => {
        const c = culoare(o.n);
        return `<label class="mostra${c ? '' : ' mostra-fara'}" title="${esc(o.n)}">${radio(o)}<span style="--c:${c || 'transparent'}"></span><span class="sr">${esc(o.n)}</span></label>`;
      })
      .join('')}</div></fieldset>`;
  return `<fieldset class="grup"><legend class="grup-nume">${g.n}</legend><div class="etichete">${g.o
    .map((o) => {
      const c = g.n === 'Culoare și parfum' ? culoare(o.n) : null;
      return `<label class="eticheta">${radio(o)}<span>${c ? `<i style="--c:${c}"></i>` : ''}${esc(o.n)}${areP ? ` <b>${lei(total(o))}</b>` : ''}</span></label>`;
    })
    .join('')}</div></fieldset>`;
}

export const optiuniHTML = (p, uid, sel = selectieInitiala(p), scurt = false) =>
  p.optiuni.map((g, i) => grupHTML(p, g, i, uid, sel[i], scurt)).join('');

export const cantitateHTML = (n = 1, eticheta = 'Cantitate') =>
  `<div class="cant" role="group" aria-label="${eticheta}"><button type="button" data-cant="-1" aria-label="Scade cantitatea"${n <= 1 ? ' disabled' : ''}>${ic.minus}</button><output aria-live="polite">${n}</output><button type="button" data-cant="1" aria-label="Crește cantitatea">${ic.plus}</button></div>`;

export const mini = (p) => `/poze/${p.card}`;

export function cardHTML(p, { titlu = 'h3', lenes = true } = {}) {
  return `<article class="prod" data-ton="${p.ton}" data-slug="${esc(p.slug)}"><a class="prod-foto" href="/${esc(p.slug)}/" tabindex="-1" aria-hidden="true"><img src="${mini(p)}" alt="" width="600" height="750"${lenes ? ' loading="lazy"' : ''} decoding="async"></a><div class="prod-text"><${titlu} class="prod-nume"><a href="/${esc(p.slug)}/">${numeHTML(p.nume)}</a></${titlu}>${p.arome ? `<p class="prod-arome">${esc(p.arome)}</p>` : ''}</div><div class="prod-jos"><span class="prod-pret">${arePreturi(p) ? '<small>de la</small> ' : ''}${lei(pretMinim(p))}</span><button type="button" class="btn btn-mic" data-adauga="${esc(p.slug)}" aria-label="Adaugă ${esc(p.nume)} în coș"><span>Adaugă</span>${ic.plus}</button></div></article>`;
}
