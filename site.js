const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p])), L = Object.fromEntries(PLANTS.map(p => [p.id, p]));
const money = n => '$' + n, pic = id => `/img/p-${id}.webp`, words = ['none', 'one', 'two', 'three', 'four'];
let bag = {}; try { bag = JSON.parse(sessionStorage.getItem('vitalis-bag') || '{}') } catch {}
for (const k in bag) if (!P[k] || !(bag[k] > 0)) delete bag[k];
const count = () => Object.values(bag).reduce((a, b) => a + b, 0), total = () => Object.entries(bag).reduce((a, [k, n]) => a + P[k].price * n, 0);

/* bag */
function save() { try { sessionStorage.setItem('vitalis-bag', JSON.stringify(bag)) } catch {} draw() }
function draw() {
  const n = count(); $('.nav .n').textContent = n ? `(${n})` : ''; $$('.t').forEach(e => e.textContent = money(total()));
  $('.open-bag').setAttribute('aria-label', n ? `Bag, ${n} ${n === 1 ? 'item' : 'items'}` : 'Bag, empty');
  $('#bag ul').innerHTML = n ? Object.entries(bag).map(([k, q]) => `<li><img src="/img/c-${k}.webp" alt=""><div><h3><a href="/shop/${k}" style="text-decoration:none">${P[k].name}</a></h3><div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="One fewer ${P[k].name}">−</button><output>${q}</output><button type="button" data-q="${k}" data-d="1" aria-label="One more ${P[k].name}">+</button></div></div><span>${money(P[k].price * q)}</span></li>`).join('') : '<li style="display:block;border:0"><p>Your bag is empty.</p><p style="margin-top:10px"><a class="link" href="/shop">Choose something from the shop</a></p></li>';
  $('#bag .foot').hidden = !n;
  $('.slip ul').innerHTML = Object.entries(bag).map(([k, q]) => `<li><span>${P[k].name}${q > 1 ? ' × ' + q : ''}</span><span>${money(P[k].price * q)}</span></li>`).join('') || '<li>Your bag is empty.</li>';
}
let tt; function add(ids, n = 1) { ids.forEach(k => bag[k] = (bag[k] || 0) + n); save(); $('.toast span').textContent = ids.length > 1 ? `${words[ids.length][0].toUpperCase() + words[ids.length].slice(1)} things added` : `${P[ids[0]].name.replace(/ \(.*/, '')} added`; $('.toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('.toast').hidden = true, 5000) }

/* pieces */
const card = p => `<article class="prod"><span class="pic"><img src="/img/c-${p.id}.webp" alt="${p.name}, ${p.form.toLowerCase()}" loading="lazy" width="703" height="878"></span><div class="txt"><h3><a href="/shop/${p.id}">${p.name}</a></h3><span class="price">${money(p.price)}</span><span class="form">${p.form}, ${p.size}</span><button type="button" class="link add" data-add="${p.id}" aria-label="Add ${p.name} to bag">Add to bag</button></div></article>`;
const plantCard = p => `<a class="plant" href="/plants/${p.id}"><img src="/img/l-${p.id}.webp" alt="${p.name}" loading="lazy" width="900" height="1200"><h3>${p.name}</h3><i lang="la">${p.latin}</i></a>`;
const riteHTML = (r, tabs) => { const sum = r.items.reduce((a, k) => a + P[k].price, 0); return `<div class="rite sec"><div class="wrap">${tabs || ''}<div class="two"><img src="/img/s-${r.id}.webp" alt="${r.items.map(k => P[k].name).join(', ')}" loading="lazy"><div><h2>${r.title}</h2><p class="lead" style="margin-top:16px">${r.text}</p><ul class="items">${r.items.map(k => `<li><img src="/img/c-${k}.webp" alt=""><a href="/shop/${k}">${P[k].name}</a><span>${money(P[k].price)}</span></li>`).join('')}</ul><button type="button" class="go" data-set="${r.id}">Add all ${words[r.items.length]}, ${money(sum)}</button></div></div></div></div>` };

/* opening shelf: every piece can be picked up */
function spots(box, W, H, midZ, rows, gap, step) {
  rows.forEach((keys, i) => { const size = keys.map(k => PIECE[P[k].form] || [.85, .93]), T = size.reduce((a, s) => a + s[0], 0) + gap * (keys.length - 1); let x = -T / 2;
    keys.forEach((k, j) => { const [w, h] = size[j], a = document.createElement('a'); a.href = '/shop/' + k; a.className = 'spot' + (rows.length === 1 && j < 1 ? ' first' : rows.length === 1 && j > keys.length - 2 ? ' last' : ''); a.innerHTML = `<span>${P[k].name}, ${money(P[k].price)}</span>`;
      Object.assign(a.style, { left: 50 + x / W * 100 + '%', width: w / W * 100 + '%', top: 50 + (midZ + i * step - h) / H * 100 + '%', height: h / H * 100 + '%' }); box.append(a); x += w + gap }) }) }
spots($('.shelf.wide'), 13.895, 8.175, 3.731, [SHELF], .07, 0);
spots($('.shelf.tall'), 4.847, 9.21, -.85, [0, 1, 2, 3].map(i => SHELF.slice(i * 4, i * 4 + 4)), .1, 1.75);

/* front page */
const setPic = k => `<img src="/img/s-${k}.webp" alt="${PRODUCTS.filter(p => p.range === k).map(p => p.name).join(', ')}" loading="lazy">`;
function range(k) { $$('.tabs[role=tablist] [data-range]').forEach(b => { const on = b.dataset.range === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1 }); $('#range').setAttribute('aria-labelledby', 'tab-' + k); $('#range').innerHTML = `<div class="band">${setPic(k)}</div><div class="cap"><h3>${RANGES[k].name}</h3><p>${RANGES[k].line}</p></div><div class="grid">${PRODUCTS.filter(p => p.range === k).map(card).join('')}</div>` }
$('.tabs[role=tablist]').innerHTML = Object.entries(RANGES).map(([k, r]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="range" data-range="${k}">${r.name}</button>`).join('');
const arrows = (box, fn) => box.addEventListener('keydown', e => { const b = $$('button', box), i = b.indexOf(document.activeElement), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && i > -1) { e.preventDefault(); const t = b[(i + d + b.length) % b.length]; t.click(); fn(t) } });
arrows($('.tabs[role=tablist]'), t => t.focus()); range('skincare');
$('#plant-row').innerHTML = PLANTS.map(p => `<li>${plantCard(p)}</li>`).join(''); $('.lib').innerHTML = PLANTS.map(plantCard).join('');
$$('[data-turn]').forEach(b => b.onclick = () => { const r = $('#plant-row'); r.scrollBy({ left: b.dataset.turn * (r.firstElementChild.offsetWidth + 24) * 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) });
function day(id) { $('#day').innerHTML = riteHTML(RITUALS.find(r => r.id === id), `<div class="tabs" role="group" aria-label="Time of day">${RITUALS.map(r => `<button type="button" data-day="${r.id}" aria-selected="${r.id === id}" aria-pressed="${r.id === id}">${r.name}</button>`).join('')}</div>`) }
day('morning'); $('.rites').innerHTML = RITUALS.map(r => riteHTML(r)).join('');

/* shop */
let show = 'all'; $('#filter').innerHTML = [['all', { name: 'Everything' }], ...Object.entries(RANGES)].map(([k, r]) => `<button type="button" data-show="${k}">${r.name}</button>`).join('');
function shop() { let l = PRODUCTS.filter(p => show === 'all' || p.range === show); const s = $('#sort').value; if (s === 'low') l.sort((a, b) => a.price - b.price); if (s === 'high') l.sort((a, b) => b.price - a.price); if (s === 'name') l.sort((a, b) => a.name.localeCompare(b.name));
  $$('#filter button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.show === show); b.setAttribute('aria-selected', b.dataset.show === show) }); if (innerWidth < 621) { const f = $('#filter'), b = $('#filter [aria-pressed=true]'); if (b) f.scrollLeft = b.offsetLeft - f.offsetLeft - 20 } $('.count').textContent = `${l.length} products`; $('#all').innerHTML = l.map(card).join('') }
$('#sort').onchange = shop;

/* product and plant pages */
let qty = 1;
function product(p) { qty = 1; const pl = L[p.plant], more = PRODUCTS.filter(x => x.range === p.range && x !== p);
  $('#product').innerHTML = `<div class="item"><div class="big"><img src="${pic(p.id)}" alt="${p.name}, ${p.form.toLowerCase()}"></div><div class="buy"><a class="link back" href="/shop/${p.range}">${RANGES[p.range].name}</a><h1>${p.name}</h1><p class="lead">${p.line}</p><p class="cost">${money(p.price)} <small>${p.form}, ${p.size}</small></p><div class="pair"><div class="qty"><button type="button" data-n="-1" aria-label="One fewer">−</button><output aria-label="Quantity">1</output><button type="button" data-n="1" aria-label="One more">+</button></div><button type="button" class="go" data-buy="${p.id}">Add to bag</button></div>
<div class="facts"><div><h2>What is in it</h2><ul>${p.inside.map(i => `<li>${i}</li>`).join('')}</ul></div><div><h2>How to use it</h2><ol>${p.use.map(i => `<li>${i}</li>`).join('')}</ol></div><div><h2>When</h2><p>${p.when}</p></div><div><h2>Good to know</h2><p>${p.care}</p></div></div></div></div>
${pl ? `<div class="from"><img src="/img/l-${pl.id}.webp" alt="${pl.name}" loading="lazy"><div><h2>${pl.name}</h2><p>${pl.text}</p><a class="link" href="/plants/${pl.id}">Read about ${pl.name.toLowerCase()}</a></div></div>` : ''}
<div class="sec wrap"><div class="head"><h2>More ${RANGES[p.range].name.toLowerCase()}</h2></div><div class="grid" style="--n:3">${more.map(card).join('')}</div></div>` }
function plant(p) { const uses = PRODUCTS.filter(x => x.plant === p.id), i = PLANTS.indexOf(p), nx = PLANTS[(i + 1) % PLANTS.length];
  $('#plant').innerHTML = `<div class="leafy"><img src="/img/w-${p.id}.webp" alt="${p.name}"></div><div class="wrap"><div><h1>${p.name}</h1><i lang="la">${p.latin}</i></div><div><p class="lead" style="color:var(--ink)">${p.text}</p><dl><div><dt>Part used</dt><dd>${p.part}</dd></div><div><dt>Grows in</dt><dd>${p.home}</dd></div><div><dt>Taste and scent</dt><dd>${p.taste}</dd></div></dl></div></div>
<div class="wrap" style="padding-bottom:clamp(64px,9vw,130px)"><div class="head"><h2>Where we use it</h2><a class="link" href="/plants/${nx.id}">Next plant: ${nx.name}</a></div><div class="grid">${uses.map(card).join('')}</div></div>` }

/* moving between pages */
const spot = {}; let key = '', back = false; 
const page = p => { const [a, b] = p.split('/').filter(Boolean); return !a ? 'top' : a === 'shop' && b ? (P[b] ? 'p-' : 'shop-') + b : a === 'plants' && b ? 'plant-' + b : a };
const go = p => { if (p !== location.pathname) history.pushState(null, '', p); $('.toast').hidden = true; open() };
function open() { let h = page(decodeURIComponent(location.pathname)), v = h, name = '';
  if (h.startsWith('p-') && P[h.slice(2)]) { v = 'product'; product(P[h.slice(2)]); name = P[h.slice(2)].name } else if (h.startsWith('plant-') && L[h.slice(6)]) { v = 'plant'; plant(L[h.slice(6)]); name = L[h.slice(6)].name } else if (h === 'shop' || h.startsWith('shop-')) { v = 'shop'; show = RANGES[h.slice(5)] ? h.slice(5) : 'all'; shop(); name = RANGES[h.slice(5)] ? RANGES[h.slice(5)].name || 'Shop' : 'Shop' } else name = { plants: 'The plant library', rituals: 'Rituals', about: 'About', acquire: 'Take on the brand', checkout: 'Checkout' }[h] || ''
  if (!$(`[data-on="${v}"]`)) { if (document.getElementById(v)) return; v = h = 'top' }
  $$('dialog[open]').forEach(d => d.close()); $$('[data-on]').forEach(e => e.style.display = e.dataset.on === v ? 'block' : 'none');
  if (v === 'checkout') { $('.done').hidden = true; $('.check').hidden = false }
  $$('.nav nav a').forEach(a => a.getAttribute('href') === '/' + (v === 'product' ? 'shop' : v === 'plant' ? 'plants' : v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = name ? name + ' | Vitalis Botanicals' : 'Vitalis Botanicals: what nature built, we bottled'; const y = back ? spot[h] || 0 : 0; key = ''; scrollTo(0, y); key = h; back = false }
addEventListener('scroll', () => { if (key) spot[key] = scrollY }, { passive: true }); addEventListener('popstate', () => { back = true; $('.toast').hidden = true; open() }); history.scrollRestoration = 'manual';

document.addEventListener('click', e => { const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (t.matches('.open-bag')) { $('.toast').hidden = true; draw(); $('#bag').showModal() } else if (t.matches('.menu')) $('#menu').showModal(); else if (t.matches('.shut')) t.closest('dialog').close();
  else if (d.add) add([d.add]); else if (d.buy) add([d.buy], qty); else if (d.set) add(RITUALS.find(r => r.id === d.set).items); else if (d.range) range(d.range); else if (d.day) { day(d.day); $(`[data-day=${d.day}]`).focus({ preventScroll: true }) } else if (d.show) history.replaceState(null, '', d.show === 'all' ? '/shop' : '/shop/' + d.show), show = d.show, shop();
  else if (d.n) { qty = Math.max(1, Math.min(20, qty + +d.n)); $('#product output').textContent = qty } else if (d.q) { bag[d.q] += +d.d; if (bag[d.q] < 1) delete bag[d.q]; const i = d.q, s = d.d; save(); ($(`#bag [data-q="${i}"][data-d="${s}"]`) || $('#bag .shut')).focus() }
  if (t.matches('a[href^="/"]') && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); go(t.pathname) } });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close() }));
$('#order').onsubmit = e => { e.preventDefault(); if (!count()) { go('/shop'); return } const f = e.target, bad = [['o-name', v => v.trim().length > 1, 'Type your name.'], ['o-reach', v => /^\S+@\S+\.\S+$/.test(v), 'Type an email address, like name@example.com.'], ['o-addr', v => v.trim().length > 5, 'Type the address the parcel should go to.']].filter(([i, ok, m]) => { const el = $('#' + i), g = ok(el.value); el.setAttribute('aria-invalid', !g); $('#' + i + '-e').textContent = g ? '' : m; return !g });
  if (bad.length) return $('#' + bad[0][0]).focus(); $('.done .lead').textContent = `Thank you, ${$('#o-name').value.trim().split(' ')[0]}. On a live shop your ${count() === 1 ? 'item' : count() + ' items'} would now be packed, and ${money(total())} would have been charged. This is a concept, so nothing was charged or sent.`; $('.check').hidden = true; $('.done').hidden = false; bag = {}; save(); f.reset(); $('.done').focus(); scrollTo(0, 0) };
draw(); open();
