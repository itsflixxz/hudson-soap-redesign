/* Hudson Soap Co. storefront redesign. Plain JS, hash routes, no build step. */
const CDN = 'https://cdn.shopify.com/s/files/1/0068/9845/0499/files/';
const STORE = 'https://hudsonsoapco.ca';
const FREE_SHIP = 125;
const BUNDLE = '5-bar-bundle-natural-soap';

const CATS = { winter: 'New + seasonal', soap: 'Soap', bath: 'Bath', body: 'Body', face: 'Face', gifts: 'Gifts', home: 'For the home' };
const EMAIL = 'info@hudsonsoapco.ca', PHONE = '(514) 502-3534';
const RETAILERS = [['Aqua Spa Lyne Giroux', 'aquaspalg.com'], ['B Factory', 'bfactory.ca'], ["Boutique l'effet Bulles", 'boutiqueleffetbulles.com'], ['Biotope Aliments Santé', 'biotopesante.com'], ['Cafe Coco & Bean', 'cafecocoandbean.com'], ['Champs De Rêves', 'champsdereves.com'], ['Esthetique Lisa Pelley-Belliveau Spa', 'esthetiquelp.com'], ['Fleuriste Monarque', 'fleuristemonarque.com'], ['Hudson Traders General Store', 'hudsontraders.ca'], ['Kalypso Concept Spa', 'kalypsoconceptspa.com'], ['Le Verge de Hudson', 'vergerbiologique.ca'], ['Le Brow Bar', 'lebrowbar.ca'], ['Oh Fleurs!', 'ohfleurs.ca'], ['Spa Karma', 'spakarma.ca']];
const SCENTS = {
  woods: ['Woods', 'Pine, cedar, patchouli and fir.'],
  citrus: ['Citrus', 'Lemon, lime, orange and grapefruit.'],
  floral: ['Floral', 'Lavender, ylang ylang, rose and palmarosa.'],
  herb: ['Mint and herb', 'Eucalyptus, spearmint, rosemary and tea tree.'],
  none: ['Unscented', 'Nothing added, for skin that prefers it that way.'],
};
const MARKETS = [
  ['2026-09-27', 'Pengrove Farmers Market', '133 Rue Main, Hudson', '10 am to 4 pm'],
  ['2026-10-10', 'Festival des couleurs', 'Parc Chartier-de Lotbinière, Rigaud', '10 am to 5 pm'],
  ['2026-10-11', 'Festival des couleurs', 'Parc Chartier-de Lotbinière, Rigaud', '10 am to 5 pm'],
  ['2026-10-12', 'Festival des couleurs', 'Parc Chartier-de Lotbinière, Rigaud', '10 am to 4 pm'],
  ['2026-11-14', 'BEAU Holiday Market', '424 Beaconsfield Boul., Beaconsfield', '11 am to 4 pm'],
  ['2026-11-21', 'Westwood Craft Fair', '2800 Rue du Bordelais, Saint-Lazare', '9:30 am to 4 pm'],
  ['2026-11-28', 'Pengrove Holiday Market', '133 Rue Main, Hudson', '12 pm to 6 pm'],
  ['2026-11-29', 'AvH German Christmas Market', "216 Victoria Street, Baie-D'Urfé", '10 am to 4 pm'],
  ['2026-11-29', 'Pengrove Holiday Market', '133 Rue Main, Hudson', '12 pm to 6 pm'],
  ['2026-12-05', 'Pengrove Holiday Market', '133 Rue Main, Hudson', '12 pm to 6 pm'],
  ['2026-12-06', 'Pengrove Holiday Market', '133 Rue Main, Hudson', '12 pm to 6 pm'],
  ['2026-12-12', 'La Vitrine (Etsy) Holiday Market', 'Multisport, 3093 Boul. de la Gare, Vaudreuil', '10 am to 4 pm'],
  ['2026-12-13', 'La Vitrine (Etsy) Holiday Market', 'Multisport, 3093 Boul. de la Gare, Vaudreuil', '10 am to 4 pm'],
];

/* helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Currency: the store sets its own rounded US prices, so each Canadian price is looked up (as of 22 Dec 2026)
const USD = { 3: 3, 5: 4, 6: 5, 7: 5, 8: 6, 10: 8, 11: 8, 12: 9, 14: 10, 15: 11, 16: 12, 18: 13, 22: 16, 25: 17.78, 26: 19, 28: 20, 33: 24, 35: 25, 45: 33, 50: 35.57, 63: 45, 70: 50, 73: 52, 75: 53.35, 100: 71.14, 125: 88.92, 150: 107, 165: 118, 195: 139 };
let cur = 'CAD';
try { if (localStorage.getItem('hsc-cur') === 'USD') cur = 'USD'; } catch { /* private mode */ }
const conv = n => cur === 'USD' ? USD[n] ?? Math.round(n * .7114 * 100) / 100 : n;
const fmt = n => '$' + n.toFixed(2) + (cur === 'USD' ? ' USD' : '');
const money = n => `<span data-n="${n}">${fmt(conv(n))}</span>`; // data-n is the Canadian price, so a switch can update it in place
const optionName = t => esc(t).replace(' CAD', '<i class="us">&nbsp;CAD</i>');
const curPick = (id, label) => `<label class="cur"><span class="${label ? '' : 'sr'}">Country and currency</span><select id="${id}" data-cur><option value="CAD">${label ? 'Canada (CAD $)' : 'CAD $'}</option><option value="USD">${label ? 'United States (USD $)' : 'USD $'}</option></select></label>`;
function setCur(c, tell) {
  cur = c === 'USD' ? 'USD' : 'CAD';
  try { localStorage.setItem('hsc-cur', cur); } catch { /* private mode */ }
  document.body.classList.toggle('usd', cur === 'USD');
  $$('[data-cur]').forEach(s => { s.value = cur; }); $$('[data-n]').forEach(e => { e.textContent = fmt(conv(+e.dataset.n)); });
  if ($('#cart').open) drawCart();
  if (tell) say(cur === 'USD' ? 'Prices are now in US dollars' : 'Prices are now in Canadian dollars');
}
const img = (src, w) => (src.startsWith('http') ? src : CDN + src) + '?width=' + w;
const byH = Object.fromEntries(PRODUCTS.map(p => [p.h, p]));
const cost = v => v.w ? `<s><span class="sr">Was </span>${money(v.w)}</s> <span class="sr">now </span>${money(v.p)}` : money(v.p);
const inStock = p => p.v.some(v => v.a);
const low = p => Math.min(...p.v.map(v => v.p));
const priceText = p => (p.v.some(v => v.p !== low(p)) ? 'From ' : '') + money(low(p));
const stockFirst = list => [...list].sort((a, b) => inStock(b) - inStock(a));
const say = t => { $('#live').textContent = ''; setTimeout(() => { $('#live').textContent = t; }, 30); };
const now = new Date();

/* motion: everything is skipped when the visitor prefers reduced motion */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.2,.7,.2,1)';
const move = (el, frames, opts) => { if (el && !calm.matches) return el.animate(frames, { duration: 700, easing: EASE, fill: 'backwards', ...opts }); };
const rise = (el, delay = 0) => move(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { delay });
const unveil = (el, delay = 0) => move(el, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { delay, duration: 1100 });
const seen = new IntersectionObserver(entries => {
  entries.filter(e => e.isIntersecting).forEach((e, i) => {
    seen.unobserve(e.target); e.target.classList.remove('pre');
    (e.target.matches('img') ? unveil : rise)(e.target, Math.min(i, 6) * 75);
  });
}, { rootMargin: '0px 0px -8% 0px' });
// Only things still below the fold are hidden, so nothing visible ever flickers
function arm(root) {
  seen.disconnect(); if (calm.matches) return;
  $$('.head,.cats a,.card,.scent-tabs button,.facts>*,.duo>div,.split>*,.score,.terms>*,.rows li', root).forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight * .95) { el.classList.add('pre'); seen.observe(el); }
  });
}

/* cart: [{id, q, note, props}]; note is shown to the shopper, props go to the store with the item */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('hsc-cart')) || []; } catch { cart = []; }
const findV = id => { for (const p of PRODUCTS) { const v = p.v.find(v => v.id === id); if (v) return { p, v }; } };
cart = Array.isArray(cart) ? cart.filter(l => l && l.q > 0 && findV(l.id)) : [];
const saveCart = () => {
  try { localStorage.setItem('hsc-cart', JSON.stringify(cart)); } catch { /* private mode */ }
  const n = cart.reduce((n, l) => n + l.q, 0);
  if (+$('#cart-count').textContent !== n) move($('#cart-count'), [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 420 });
  $('#cart-count').textContent = n; $('#cart-btn').setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
};
function addToCart(id, q = 1, note = '', props = null) {
  const same = cart.find(l => l.id === id && l.note === note && JSON.stringify(l.props || null) === JSON.stringify(props));
  if (same) same.q += q; else cart.push({ id, q, note, props });
  saveCart(); openCart(); say('Added to cart');
}
function checkoutUrl() {
  const qty = {};
  cart.forEach(l => { qty[l.id] = (qty[l.id] || 0) + l.q; });
  return `${STORE}/cart/${Object.entries(qty).map(([i, q]) => i + ':' + q).join(',')}?country=${cur === 'USD' ? 'US' : 'CA'}`;
}
// Choices such as bundle bars or a gift recipient are posted, so personal details never sit in a web address
function checkoutButton() {
  if (!cart.some(l => l.props)) return `<a class="btn wide" href="${esc(checkoutUrl())}" target="_blank" rel="noopener">Check out</a>`;
  const f = (n, v) => `<input type="hidden" name="${esc(n)}" value="${esc(v)}">`;
  return `<form method="post" action="${STORE}/cart/add?country=${cur === 'USD' ? 'US' : 'CA'}" target="_blank" rel="noopener">${cart.map((l, i) => f(`items[${i}][id]`, l.id) + f(`items[${i}][quantity]`, l.q) + Object.entries(l.props || {}).map(([k, v]) => f(`items[${i}][properties][${k}]`, v)).join('')).join('')}${f('return_to', '/cart')}<button class="btn wide">Check out</button></form>`;
}
const closeX = '<button class="icon" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg></button>';
let meter = 0;
function drawCart() {
  const total = cart.reduce((n, l) => n + findV(l.id).v.p * l.q, 0), left = FREE_SHIP - total, emailed = cart.every(l => findV(l.id).p.h === 'gift-card'), us = cur === 'USD';
  $('#cart').innerHTML = `<div class="dw"><div class="dw-head"><h2>Your cart</h2>${closeX}</div>${cart.length ? `
    <div class="ship"${emailed || us ? ' hidden' : ''}>${left > 0 ? `${fmt(left)} away from free shipping in Canada` : 'Your order ships free in Canada'}<div class="meter"><i style="width:${Math.min(100, total / FREE_SHIP * 100)}%"></i></div></div>
    <div class="dw-body">${cart.map((l, i) => { const { p, v } = findV(l.id); return `<div class="cline">
      <img src="${img(p.m[0], 200)}" alt=""><div><h3><a href="#/p/${p.h}">${esc(p.n)}</a></h3><small>${esc([p.v.length > 1 ? us ? v.t : v.t.replace(' CAD', '') : l.note ? '' : p.k, l.note].filter(Boolean).join('. '))}</small>
      <span class="qty"><button data-line="${i}" data-d="-1" aria-label="One less ${esc(p.n)}">−</button><output>${l.q}</output><button data-line="${i}" data-d="1" aria-label="One more ${esc(p.n)}">+</button></span>
      <button class="rm" data-line="${i}" data-d="0" aria-label="Remove ${esc(p.n)}">Remove</button></div>
      <span class="price">${fmt(conv(v.p) * l.q)}</span></div>`; }).join('')}</div>
    <div class="dw-foot"><div class="sum"><span>Subtotal</span><span class="price">${fmt(cart.reduce((n, l) => n + conv(findV(l.id).v.p) * l.q, 0))}</span></div>
      <p>${emailed ? 'Gift cards are sent by email, so there is no shipping.' : us ? 'Shipping to the United States and any taxes are worked out at checkout.' : `${left > 0 ? 'Shipping is a flat $15 in Canada. ' : ''}Taxes are added at checkout.`}</p>
      ${checkoutButton()}</div>` : `
    <div class="dw-body"><div class="empty"><p>Nothing here yet. Most people start with a bar of soap.</p><a class="btn" href="#/shop/soap">Shop soap</a></div></div>`}</div>`;
  const to = Math.min(100, total / FREE_SHIP * 100);
  move($('#cart .meter i'), [{ width: meter + '%' }, { width: to + '%' }], { duration: 800, delay: $('#cart').open ? 0 : 200 });
  meter = to;
}
function openCart() {
  const was = $('#cart').open; drawCart(); if (was) return;
  $('#cart').showModal(); $$('#cart .cline').slice(0, 6).forEach((l, i) => rise(l, 120 + i * 60));
}

/* pieces */
function card(p) {
  const ok = inStock(p), one = p.v.length === 1 && p.h !== BUNDLE && !p.b;
  return `<article data-h="${p.h}" class="card${ok ? '' : ' is-out'}"><span class="pic"><img src="${img(p.m[0], 600)}" alt="" loading="lazy">${p.m[1] && ok ? `<img src="${img(p.m[1], 600)}" alt="" loading="lazy">` : ''}</span>
    <h3><a href="#/p/${p.h}">${esc(p.n)}</a></h3><p class="kind">${esc(p.k)}</p>${p.r ? `<p class="mini" aria-label="${p.r[0]} out of 5 from ${p.r[1]} ${p.r[1] === 1 ? 'review' : 'reviews'}"><span aria-hidden="true">★</span> ${p.r[0].toFixed(1)} (${p.r[1]})</p>` : ''}
    <div class="buy"><span class="price">${p.v.length === 1 ? cost(p.v[0]) : priceText(p)}</span>${!ok ? '<span class="gone">Sold out</span>' : one
      ? `<button class="add" data-add="${p.v[0].id}" aria-label="Add ${esc(p.n)} to cart">Add</button>`
      : `<a class="add" href="#/p/${p.h}" aria-label="Choose options for ${esc(p.n)}">Choose</a>`}</div></article>`;
}
const pick = hs => hs.map(h => byH[h]).filter(Boolean).map(card).join('');
const pageHead = (t, l) => `<header class="page-head"><div class="in"><h1>${t}</h1>${l ? `<p class="lede">${l}</p>` : ''}</div></header>`;
const contactForm = (id, label) => `<form class="form" data-mail="${id === 'w' ? 'Wholesale enquiry' : 'Website message'}">
  <div><label for="${id}-name">Name</label><input id="${id}-name" autocomplete="name" required></div>
  <div><label for="${id}-email">Email</label><input id="${id}-email" type="email" autocomplete="email" required></div>
  <div><label for="${id}-phone">Phone (optional)</label><input id="${id}-phone" type="tel" autocomplete="tel"></div>
  <div><label for="${id}-msg">${label}</label><textarea id="${id}-msg" required></textarea></div>
  <div><button class="btn">Send message</button></div><p class="form-msg" role="status"></p></form>`;

/* reviews: loaded live from the store's public Judge.me feed */
const JUDGE = 'https://judge.me/reviews/stores/hudsonsoapco.ca';
// The feed has no overall score, so this is copied from the page above, 22 December 2026
const SCORE = { avg: 4.93, total: 262, verified: 87, dist: { 5: 254, 4: 3, 3: 2, 2: 2, 1: 1 } };
const stars = n => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(Math.round(n))}<i>${'★'.repeat(5 - Math.round(n))}</i></span>`;
const isSpam = r => !r.verified && /whats\s?app|\+\d[\d ]{8,}|\S+\s?@\s?\w+\.\w+/i.test(r.body);
async function fetchReviews(productId, page, per) {
  const shop = 'hudson-soap-co.myshopify.com';
  const q = new URLSearchParams({ url: shop, shop_domain: shop, platform: 'shopify', page, per_page: per, ...(productId ? { product_id: productId } : { review_type: 'all-reviews' }) });
  const res = await fetch(`https://api.judge.me/reviews/${productId ? 'reviews_for_widget' : 'all_reviews_js_based'}?${q}`);
  if (!res.ok) throw Error(res.status);
  const j = await res.json(), doc = new DOMParser().parseFromString(j.html || '', 'text/html');
  const list = $$('.jdgm-rev', doc).map(e => {
    $$('br', e).forEach(b => b.replaceWith('\n'));
    const text = s => $(s, e)?.textContent.trim() || '', link = $('.jdgm-rev__prod-link', e);
    const [first, ...rest] = text('.jdgm-rev__author').split(/\s+/);
    return { id: e.dataset.reviewId, verified: e.dataset.verifiedBuyer === 'true', score: +$('.jdgm-rev__rating', e)?.dataset.score || 0,
      name: (first || 'Customer') + (rest.length ? ` ${rest.at(-1)[0]}.` : ''), title: text('.jdgm-rev__title'), body: text('.jdgm-rev__body').replace(/\s*\n\s*/g, '\n'),
      date: ($('[data-content]', e)?.dataset.content || '').slice(0, 10), h: link?.getAttribute('href')?.match(/products\/([^?#]+)/)?.[1], product: link?.textContent.trim() || '' };
  });
  return { list, total: j.total_count ?? (j.number_of_product_reviews || 0) + (j.number_of_shop_reviews || 0) };
}
function reviewRow(r, showProduct) {
  const [y, m, d] = r.date.split('-').map(Number), p = byH[r.h];
  const about = !showProduct || !r.product ? '' : p ? `<a href="#/p/${p.h}">${esc(p.n)}</a>` : `<span>${esc(r.product.split('|')[0].trim())}</span>`;
  return `<li class="rev"><div class="who"><b>${esc(r.name)}</b>${r.verified ? '<span>Verified buyer</span>' : ''}${y ? `<time datetime="${r.date}">${new Date(y, m - 1, d).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })}</time>` : ''}</div>
    <div class="said">${stars(r.score)}${r.title ? `<h3>${esc(r.title)}</h3>` : ''}<p>${esc(r.body)}</p>${about ? `<p class="about">On ${about}</p>` : ''}</div></li>`;
}
// Fills a .reviews box, newest first. data-product limits it to one product; data-max shows a fixed number.
// With .strip the reviews sit in a row to swipe, and more load as the end gets near
function loadReviews() {
  const box = $('.reviews'); if (!box) return;
  const productId = box.dataset.product || '', max = +box.dataset.max || 0, per = 10, ids = new Set();
  let page = 0, got = 0, total = 0;
  box.innerHTML = '<ul></ul><p class="rev-note" role="status">Loading reviews from Judge.me</p>';
  const ul = $('ul', box), note = $('.rev-note', box), strip = box.classList.contains('strip');
  let busy = false, ended = false, sync = () => {};
  if (strip) {
    ul.tabIndex = 0; ul.setAttribute('aria-label', 'Customer reviews, scroll sideways for more');
    ul.insertAdjacentHTML('afterend', `<div class="strip-nav" hidden>${[['-1', 'Previous reviews', 'M15 5l-7 7 7 7'], ['1', 'Next reviews', 'M9 5l7 7-7 7']].map(([d, l, p]) => `<button class="icon" data-slide="${d}" aria-label="${l}"><svg viewBox="0 0 24 24"><path d="${p}"/></svg></button>`).join('')}</div>`);
    const nav = $('.strip-nav', box), [prev, next] = $$('button', nav);
    sync = () => {
      const room = ul.scrollWidth - ul.clientWidth;
      nav.hidden = room < 4;
      prev.disabled = ul.scrollLeft < 4; next.disabled = ended && ul.scrollLeft > room - 4;
      if (!ended && !busy && room - ul.scrollLeft < ul.clientWidth) more();
    };
    nav.onclick = e => {
      const b = e.target.closest('button'), li = ul.firstElementChild; if (!b || !li) return;
      const step = li.offsetWidth + parseFloat(getComputedStyle(ul).columnGap);
      ul.scrollBy({ left: +b.dataset.slide * step * Math.max(1, Math.floor(ul.clientWidth / step)), behavior: calm.matches ? 'auto' : 'smooth' });
    };
    ul.addEventListener('scroll', sync, { passive: true });
    ul.addEventListener('click', e => {
      const b = e.target.closest('.rev-open'); if (!b) return;
      const open = b.closest('.rev').classList.toggle('open'); b.textContent = open ? 'Show less' : 'Read more'; b.setAttribute('aria-expanded', open);
    });
    new ResizeObserver(() => { if (ul.isConnected) { clip(); sync(); } }).observe(ul);
  }
  // Long reviews are cut to a few lines in the row, with a button to open them
  const clip = () => $$('.rev:not(.open)', ul).forEach(li => {
    const p = $('.said>p', li), long = p.scrollHeight > p.clientHeight + 4, b = $('.rev-open', li);
    if (long && !b) p.insertAdjacentHTML('afterend', '<button class="rev-open" aria-expanded="false">Read more</button>'); else if (!long) b?.remove();
  });
  const more = async () => {
    busy = true;
    $('.rev-more', box)?.setAttribute('disabled', '');
    try {
      const res = await fetchReviews(productId, ++page, per), list = res.list;
      total = Math.max(total, res.total); // only the first page reports it
      if (!box.isConnected) return;
      got += list.length;
      let fresh = list.filter(r => !isSpam(r) && r.body && !ids.has(r.id)); fresh.forEach(r => ids.add(r.id));
      if (max) fresh = fresh.slice(0, max);
      const old = ul.children.length;
      ul.insertAdjacentHTML('beforeend', fresh.map(r => reviewRow(r, !productId)).join(''));
      [...ul.children].slice(old).forEach((li, i) => rise(li, i * 60));
      const n = $('#rev-count'); if (n && total) n.textContent = `${total} ${total === 1 ? 'review' : 'reviews'}`;
      note.textContent = ul.children.length ? '' : 'No reviews for this one yet.';
      const btn = $('.rev-more', box), left = !max && list.length && got < total;
      ended = !left;
      if (strip) { clip(); busy = false; sync(); return; }
      if (left && !btn) { box.insertAdjacentHTML('beforeend', '<button class="btn line rev-more">Show more reviews</button>'); $('.rev-more', box).onclick = async () => { const at = ul.children.length; await more(); const li = ul.children[at]; if (li) { li.tabIndex = -1; li.focus({ preventScroll: true }); } }; }
      else if (btn) left ? btn.removeAttribute('disabled') : btn.remove();
    } catch {
      if (!box.isConnected) return;
      if (strip && ul.children.length) { ended = true; busy = false; return sync(); } // keep what already loaded
      page--; $('.rev-more', box)?.removeAttribute('disabled');
      note.innerHTML = `Reviews couldn't load just now. <a href="${JUDGE}" target="_blank" rel="noopener">Read them on Judge.me</a>`;
    }
  };
  more();
}
const scoreBox = () => `<div class="score"><p class="big">${SCORE.avg}</p>${stars(SCORE.avg)}<p>${SCORE.total} reviews on Judge.me, ${SCORE.verified}% from verified buyers</p>
  <dl>${[5, 4, 3, 2, 1].map(n => `<div><dt>${n} star</dt><dd><i style="width:${SCORE.dist[n] / SCORE.total * 100}%"></i></dd><dd>${SCORE.dist[n]}</dd></div>`).join('')}</dl></div>`;

/* views */
let scent = 'woods';
const scentPanel = () => `<div class="scent-note"><p>${SCENTS[scent][1]}</p><a class="link" href="#/shop/all/${scent}">See all ${SCENTS[scent][0].toLowerCase()}</a></div>
  <div class="grid">${stockFirst(PRODUCTS.filter(p => p.s === scent && !p.k.startsWith('Single'))).slice(0, 4).map(card).join('')}</div>`;

const views = {
  home: () => `
  <section class="hero"><div class="hero-copy"><h1>${'Natural soap, made by hand in Quebec'.split(' ').map((w, i) => `<span class="word"><span style="--i:${i}">${w}</span></span>`).join(' ')}</h1>
    <p>Cold process bars, bath and body care in small batches, scented only with pure essential oils.</p>
    <div class="acts"><a class="btn pale" href="#/shop">Shop everything</a><a class="link" href="#/p/${BUNDLE}">Pick five bars for ${money(45)}</a></div>
    <a class="hero-score" href="#/reviews">${stars(SCORE.avg)} ${SCORE.avg} from ${SCORE.total} reviews</a></div>
    <div class="hero-art">${[1, 2, 3, 4, 5, 6].map(i => `<span class="lf lf${i}" aria-hidden="true"><img src="images/leaf-${[1, 2, 3, 2, 3, 1][i - 1]}.webp" alt=""></span>`).join('')}
      <img class="hand" src="images/hand.webp" srcset="images/hand.webp 1400w, images/hand-2800.webp 2800w" sizes="(max-width:760px) 120vw, 860px" width="1400" height="1203" alt="A hand holding a stack of five handmade soaps topped with dried flowers" fetchpriority="high"><span class="lf lf7" aria-hidden="true"><img src="images/leaf-3.webp" alt=""></span></div></section>

  <section class="band"><div class="in"><div class="head"><h2>Shop the collection</h2><a class="link" href="#/shop">All products</a></div>
    <nav class="cats" aria-label="Categories">${[['soap', byH['citrus-bloom-natural-soap'].m[0]], ['bath', byH['calm-soaking-salts'].m[0]], ['body', byH['recharge-body-oil'].m[0]], ['face', byH['charcoal-sage-natural-clay-mask'].m[0]], ['gifts', byH['celebrate-gift-set'].m[0]], ['home', byH['soap-deck-natural-cedar-soap-tray'].m[0]]]
      .map(([c, m]) => `<a href="#/shop/${c}"><img src="${img(m, 600)}" alt="" loading="lazy">${CATS[c]}</a>`).join('')}</nav></div></section>

  <section class="band linen"><div class="in scent"><div><h2>Find your scent</h2>
    <div class="scent-tabs" role="group" aria-label="Scent families">${Object.entries(SCENTS).map(([k, s]) => `<button data-scent="${k}" aria-pressed="${k === scent}">${s[0]}</button>`).join('')}</div></div>
    <div id="scent-panel">${scentPanel()}</div></div></section>

  <section class="still leaf"><div class="pan"><img src="${img('DSCF1809_1e9ced54-1f79-4dbd-83d4-27dababd502d.jpg', 2200)}" alt="Hudson Soap Co. oils, butters and soaps arranged around pale driftwood" loading="lazy"></div>
    <div class="band"><div class="in facts"><h2>What goes in, and what never does</h2>
      <div><h3>Always</h3><p>Pure essential oils, sustainably sourced oils and butters, natural clays and botanicals. Packaging that is reusable, recyclable or biodegradable.</p></div>
      <div><h3>Never</h3><p>SLS, parabens, preservatives, synthetic dyes, fragrance oils or detergents.</p></div></div></div></section>

  <section class="band"><div class="in"><div class="head"><h2>Winter favourites</h2><a class="link" href="#/shop/winter">See new + seasonal</a></div>
    <div class="grid">${pick(['boreal-shower-steamer', 'scented-body-butter', 'recharge-body-oil', 'coconut-rose-foaming-bath-milk'])}</div></div></section>

  <section class="band stone"><div class="in"><div class="head"><h2>Made just for you</h2><a class="link" href="#/custom">How custom orders work</a></div><div class="duo">${customCards()}</div></div></section>

  <section class="band"><div class="in split"><img src="${img('DSCF3297_a6429c89-a087-4318-9a68-7a634eea31b9.jpg', 1000)}" alt="Allison packing an order at the kitchen counter" loading="lazy">
    <div class="prose"><h2>It started with a baby wash label</h2><p>In 2013, while bathing her first daughter, Allison read the ingredients on the bottle and decided to make something better. Years of research and testing followed.</p><p>Hudson Soap Co. opened in 2018, after her second daughter was born. It is still family-owned, and still made in small batches.</p><a class="btn line" href="#/about">Read our story</a></div></div></section>

  <section class="band linen"><div class="in"><div class="head"><h2>What customers say</h2><a class="link" href="#/reviews">Read all reviews</a></div>
    <div class="rev-split">${scoreBox()}<div class="reviews strip" data-max="10"></div></div></div></section>`,

  reviews: () => `<header class="page-head"><div class="in"><h1>Reviews</h1><p class="lede">Every rating, newest first, straight from Judge.me. Only advertising spam is left out.</p></div></header>
    <section class="rev-page"><div class="in rev-split"><div>${scoreBox()}<a class="link" href="${JUDGE}" target="_blank" rel="noopener">See them on Judge.me</a></div><div class="reviews"></div></div></section>`,

  shop: (cat, sc) => {
    F.cat = CATS[cat] ? cat : 'all'; F.scent = SCENTS[sc] ? sc : '';
    return `<header class="shop-head"><div class="in"><h1>${CATS[F.cat] || 'Everything'}</h1>
      <nav class="pills" aria-label="Categories"><a href="#/shop" ${F.cat === 'all' ? 'aria-current="page"' : ''}>All</a>${Object.entries(CATS).map(([k, n]) => `<a href="#/shop/${k}" ${k === F.cat ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
      <div class="filters"><div class="grow"><label class="sr" for="q">Search products</label><input id="q" type="search" placeholder="Search by name or ingredient" value="${esc(F.q)}"></div>
        <label class="sr" for="f-scent">Scent</label><select id="f-scent"><option value="">Any scent</option>${Object.entries(SCENTS).map(([k, s]) => `<option value="${k}" ${k === F.scent ? 'selected' : ''}>${s[0]}</option>`).join('')}</select>
        <label class="sr" for="f-sort">Sort</label><select id="f-sort">${[['', 'Featured'], ['up', 'Price, low to high'], ['down', 'Price, high to low'], ['az', 'Name, A to Z']].map(([k, n]) => `<option value="${k}" ${k === F.sort ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <label class="check"><input id="f-stock" type="checkbox" ${F.stock ? 'checked' : ''}>In stock only</label><span id="count" class="count" role="status"></span></div></div></header>
      <section style="padding:0 var(--gut) 100px"><div class="in" id="results"></div></section>`;
  },

  p: h => {
    const p = byH[h]; if (!p) return views.missing();
    const ok = inStock(p), first = p.v.find(v => v.a) || p.v[0], cat = p.c[0];
    P = { p, id: first.id, q: 1, picks: [], shot: 0 };
    const opts = p.v.length === 1 ? '' : p.v.length > 6
      ? `<div style="margin-top:24px"><label class="lab" for="variant">${p.c.includes('gifts') ? 'Label or option' : 'Option'}</label><select id="variant">${p.v.map(v => `<option value="${v.id}" ${v.a ? '' : 'disabled'}>${esc(v.t)}</option>`).join('')}</select></div>`
      : `<fieldset><legend>Choose an option</legend><div class="opts">${p.v.map(v => `<label><input type="radio" name="variant" value="${v.id}" ${v.id === first.id ? 'checked' : ''} ${v.a ? '' : 'disabled'}><span>${optionName(v.t)}</span></label>`).join('')}</div></fieldset>`;
    const related = stockFirst(PRODUCTS.filter(x => x !== p && inStock(x) && (p.s ? x.s === p.s : x.c.includes(cat)))).slice(0, 4);
    return `<nav class="crumb" aria-label="Breadcrumb"><div class="in"><a href="#/shop">Shop</a>${cat ? ` / <a href="#/shop/${cat}">${CATS[cat]}</a>` : ''}</div></nav>
    <section class="product"><div class="gallery"><button class="enlarge" data-zoom aria-label="Enlarge photo"><img class="main" style="background-image:url(${img(p.m[0], 600)})" src="${img(p.m[0], 1200)}" alt="${esc(p.n + ', ' + p.k)}"></button>
      ${p.m.length > 1 ? `<div class="thumbs">${p.m.map((m, i) => `<button data-shot="${esc(m)}" aria-pressed="${!i}" aria-label="Photo ${i + 1}"><img src="${img(m, 160)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>
      <div class="info"><h1>${esc(p.n)}</h1><p class="kind">${esc(p.k)}</p>
        ${p.r ? `<button class="rated" data-reviews>${stars(p.r[0])} ${p.r[0].toFixed(1)} from ${p.r[1]} ${p.r[1] === 1 ? 'review' : 'reviews'}</button>` : ''}
        <p class="price" id="p-price">${cost(first)}</p><p>${esc(p.d)}</p>${p.z ? `<p class="size">${esc(p.z)}</p>` : ''}
        ${p.b ? `<div class="inbox"><h2>In the box</h2><ul>${p.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}${p.x ? `<p class="heads-up">${esc(p.x)}</p>` : ''}
        ${opts}${h === BUNDLE ? '<div id="bundle"></div>' : ''}
        ${h === 'gift-card' ? giftForm : p.b && h !== 'bath-bomb-set' ? '<div style="margin-top:24px"><label class="lab" for="wish">Scents or products you would like (optional)</label><textarea id="wish" class="short" maxlength="300"></textarea><p class="hint">We follow your list when stock allows, and choose a good match when it does not.</p></div>' : ''}
        <div class="buyrow">${ok ? `<span class="qty"><button data-q="-1" aria-label="One less">−</button><output id="p-q">1</output><button data-q="1" aria-label="One more">+</button></span><button class="btn" id="p-add">Add to cart</button>` : '<button class="btn" disabled>Sold out</button>'}</div>
        <button class="link plain" data-share>Share</button>
        ${ok ? '' : `<p>${p.s ? `Similar scents are in stock. <a class="link" href="#/shop/all/${p.s}">See ${SCENTS[p.s][0].toLowerCase()}</a>` : `<a class="link" href="#/shop/${cat || ''}">See what is in stock</a>`}</p>`}
        ${h === 'gift-card' || /mothers-milk|party-favours/.test(h) ? '' : '<p class="shipline"><span class="ca">Free shipping in Canada over $125, otherwise $15 flat. Local pickup and delivery around Hudson.</span><span class="us">Shipping to the United States is worked out at checkout.</span></p>'}
        ${p.i ? `<details><summary>Ingredients</summary><p>${esc(p.i)}</p></details>` : ''}
        ${p.u ? `<details open><summary>How to use it</summary><p>${esc(p.u)}</p></details>` : ''}
        <details><summary>Shipping and returns</summary><p>Orders go out by Canada Post within three business days, with tracking. We can't take returns on skin care, but if something arrives damaged, send us photos and we'll help.</p></details>
      </div></section>
    ${h === 'gift-card' ? '' : `<section class="band rev-product"><div class="in"><div class="head"><h2>Reviews</h2><span id="rev-count"></span></div><div class="reviews strip" data-product="${p.id}"></div></div></section>`}
    ${related.length ? `<section class="band stone"><div class="in"><div class="head"><h2>${p.s ? 'In the same scent family' : 'You might also like'}</h2></div><div class="grid">${related.map(card).join('')}</div></div></section>` : ''}`;
  },

  custom: () => pageHead('Custom + favours', 'Two things we make to order, start to finish, with you.') +
    `<section class="band stone" style="padding-top:clamp(32px,4vw,56px)"><div class="in duo">${customCards()}</div></section>
    <section class="band"><div class="in terms"><div><h3>Breast milk soap</h3><p>For Montreal-area customers. Bring us 25 oz of frozen milk by hand, ideally in 5 oz bags. A batch makes 22 full-size bars or 44 minis, unscented or lightly scented, and cures for five weeks. Bars come unlabelled to save waste, with an ingredient card.</p></div>
      <div><h3>Party favours</h3><p>Forty mini soaps in one of ten scents from the main collection. We design the label together, then arrange pickup, local delivery or shipping.</p></div>
      <div><h3>Company gifts</h3><p>Gift sets can carry your logo or message on the label. A minimum order applies, so get in touch first and we'll work out the details.</p></div>
      <div><h3>Something else in mind?</h3><p>Ask about seasonal scents or special requests.</p><a class="link" href="#/contact">Get in touch</a></div></div></section>`,

  about: () => `<section class="band"><div class="in split"><div class="prose"><h1>Hello, I'm Allison</h1><p class="lede">I created Hudson Soap Co., and I still own and run it.</p>
      <p>I began making soap in 2013, after my first daughter was born. One evening at bath time I read the ingredient list on her baby wash, and it set me looking for something simpler and cleaner.</p>
      <p>I spent the next years researching, testing and refining recipes. The shop opened in 2018, following the arrival of my second daughter.</p>
      <p>We still work the same way: traditional cold process, small batches, pure essential oils and sustainably sourced oils and butters.</p><a class="btn" href="#/shop">Shop the collection</a></div>
      <img src="${img('DSCF3297_a6429c89-a087-4318-9a68-7a634eea31b9.jpg', 1200)}" alt="Allison packing an order at the kitchen counter"></div></section>
    <section class="band leaf"><div class="in facts"><h2>How we work</h2><div><h3>Small batches</h3><p>Everything is made by hand, so colour and size vary slightly.</p></div><div><h3>Less waste</h3><p>All our packaging is reusable, recyclable or biodegradable.</p></div></div></section>
    <section class="band"><div class="in split"><img src="${img('IMG_2371.jpg', 900)}" alt="The Hudson Soap Co. stall at an outdoor winter market" loading="lazy"><div class="prose"><h2>Come say hello</h2><p>From September to December you'll find us at markets around Hudson, Rigaud, Saint-Lazare and Vaudreuil.</p><a class="btn line" href="#/markets">See market dates</a></div></div></section>`,

  markets: () => {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const all = MARKETS.map(m => { const [y, mo, d] = m[0].split('-').map(Number); return { d: new Date(y, mo - 1, d), m }; });
    const next = all.filter(x => x.d >= today), past = all.filter(x => x.d < today).reverse();
    const row = x => `<li><span>${x.d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })}</span><b>${esc(x.m[1])}</b><span>${esc(x.m[2])}</span><span>${x.m[3]}</span></li>`;
    return pageHead('Markets', next.length ? 'Smell everything before you choose. Here is where to find us next.' : 'The 2026 season has wrapped up. Thank you to everyone who stopped by. New dates will be posted here.') +
      `<section style="padding:0 var(--gut) 100px"><div class="in">${next.length ? `<h2 style="margin-bottom:22px">Coming up</h2><ul class="rows" style="margin-bottom:60px">${next.map(row).join('')}</ul>` : ''}
      ${past.length ? `<h2 style="margin-bottom:22px">Where we've been</h2><ul class="rows">${past.map(row).join('')}</ul>` : ''}
      <p style="margin-top:34px">Can't wait for market season? <a class="link" href="#/retailers">See the shops that carry us</a></p></div></section>`;
  },

  wholesale: () => pageHead('Wholesale', 'We supply gift shops, boutiques, florists, garden centres, salons and spas across Canada.') +
    `<section class="band stone"><div class="in terms"><div><h3>Steady stock</h3><p>We keep a consistent inventory, so your shelves stay full.</p></div><div><h3>Four seasonal collections</h3><p>Limited-edition soaps each season give regulars a reason to come back.</p></div><div><h3>Quick turnaround</h3><p>Wholesale orders typically ship in one to two business days.</p></div><div><h3>Shared promotion</h3><p>We tag, share and feature our retail partners on our own channels.</p></div></div></section>
    <section class="band"><div class="in"><h2 style="margin-bottom:28px">Tell us about your shop</h2>${contactForm('w', 'About your business')}</div></section>`,

  contact: () => pageHead('Contact', "Not sure which bar suits your skin, or need help with an order? Send a note and we'll help.") +
    `<section style="padding:0 var(--gut) 100px"><div class="in split" style="align-items:start">${contactForm('c', 'Message')}<div class="prose"><p class="direct"><a href="mailto:${EMAIL}">${EMAIL}</a><a href="tel:+15145023534">${PHONE}</a></p><p>We're based in Quebec, Canada. You can also reach us on <a href="https://www.instagram.com/hudson.soap.co/">Instagram</a> or <a href="https://www.facebook.com/hudson.soap.co">Facebook</a>.</p><p>Run a shop? See <a href="#/wholesale">wholesale</a>. Planning an event? See <a href="#/custom">custom orders</a>.</p></div></div></section>`,

  retailers: () => pageHead('Retailers', 'These shops and spas carry a selection of our products. Looking for something specific? Check with them directly.') +
    `<section style="padding:0 var(--gut) 100px"><div class="in"><ul class="rows shops">${RETAILERS.map(([n, u]) => `<li><b>${esc(n)}</b><a href="https://${u}" target="_blank" rel="noopener">${u}</a></li>`).join('')}</ul><p style="margin-top:34px">Want to stock us? <a class="link" href="#/wholesale">Wholesale</a></p></div></section>`,

  shipping: () => pageHead('Shipping and returns') + `<section style="padding:0 var(--gut) 100px"><div class="in terms">
    <div><h3>Across Canada</h3><p>$15 CAD flat rate, or free over $125 CAD. Orders leave by Canada Post within three business days, with a tracking number.</p></div>
    <div><h3>Local delivery</h3><p>Hudson, Saint-Lazare, Rigaud, Les Cèdres, Vaudreuil-Dorion, Les Coteaux, Saint-Polycarpe and Sainte-Marthe.</p></div>
    <div><h3>Returns</h3><p>Because these are skin care products, we can't accept returns or exchanges.</p></div>
    <div><h3>Damaged in transit</h3><p>Contact us right away with clear photos of the product and its packaging.</p><a class="link" href="#/contact">Contact us</a></div></div></section>`,

  missing: () => pageHead('We can’t find that page', 'It may have sold out for good or moved.') + '<section style="padding:0 var(--gut) 120px"><div class="in"><a class="btn" href="#/shop">Go to the shop</a></div></section>',
};

const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const giftForm = `<div class="gift"><label class="check"><input id="g-on" type="checkbox">Send it straight to someone as a gift</label>
  <div id="g-fields" hidden><div><label for="g-email">Their email</label><input id="g-email" type="email" maxlength="120" required></div><div><label for="g-name">Their name (optional)</label><input id="g-name" maxlength="80"></div>
  <div><label for="g-msg">Message (optional)</label><textarea id="g-msg" class="short" maxlength="200"></textarea></div><div><label for="g-date">Send on (optional)</label><input id="g-date" type="date"></div></div></div>`;

/* enlarged photos */
let zoomAt = 0;
function zoom(i) {
  const m = P.p.m, d = $('#zoom'); zoomAt = (i + m.length) % m.length;
  d.innerHTML = `<img src="${img(m[zoomAt], 1800)}" style="background-image:url(${img(m[zoomAt], 160)})" alt="${esc(P.p.n)}, photo ${zoomAt + 1} of ${m.length}">${closeX}${m.length > 1 ? `<button class="icon z-prev" data-z="-1" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="icon z-next" data-z="1" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><p>${zoomAt + 1} of ${m.length}</p>` : ''}`;
  if (!d.open) d.showModal();
}
function showPhoto(i) {
  const src = P.p.m[i], big = $('.gallery .main'), next = new Image(); if (!src) return;
  P.shot = i; $$('[data-shot]').forEach((b, n) => { b.setAttribute('aria-pressed', n === i); if (n === i) { const box = b.parentElement; box.scrollTo({ top: b.offsetTop - 80, left: b.offsetLeft - 80, behavior: calm.matches ? 'auto' : 'smooth' }); } });
  next.src = img(src, 1200);
  next.decode().catch(() => {}).then(() => { // ignore if another photo was picked meanwhile
    if (P.shot !== i || !big.isConnected) return;
    big.style.backgroundImage = `url(${big.currentSrc})`; big.src = next.src; move(big, [{ opacity: .35 }, { opacity: 1 }], { duration: 450 });
  });
}

// Hero leaves drift with the pointer; category tiles lean towards it
if (matchMedia('(hover:hover)').matches) document.addEventListener('pointermove', e => {
  const art = !calm.matches && e.target.closest?.('.hero') && $('.hero-art');
  if (art) { art.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); art.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); }
  const a = e.target.closest?.('.cats a'); if (!a || calm.matches) return;
  const r = a.getBoundingClientRect(); a.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 12).toFixed(1) + 'deg'); a.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'deg');
}, { passive: true });

function customCards() {
  return `<div><img src="${img('7AB55798-8C5B-4B7B-8D8E-2D02B45D6B9A.jpg', 1000)}" alt="Uncut loaves of cream-coloured soap" loading="lazy"><h2>Breast milk soap</h2><p>A keepsake made with your own milk and gentle oils and butters. From ${money(150)} a batch, for Montreal-area families.</p><a class="link" href="#/p/copy-of-mothers-milk-natural-breast-milk-soap-custom-order">Order a batch</a></div>
    <div><img src="${img('partyfavours3.jpg', 1000)}" alt="Small green soaps with custom printed labels beside lily of the valley" loading="lazy"><h2>Wedding and party favours</h2><p>Forty mini soaps with a label we design together. ${money(195)} for the set.</p><a class="link" href="#/p/party-favours-natural-mini-soaps">Choose a scent</a></div>`;
}

/* shop filtering */
const F = { cat: 'all', scent: '', q: '', sort: '', stock: false };
function drawResults() {
  const q = F.q.trim().toLowerCase();
  let list = PRODUCTS.filter(p => (F.cat === 'all' || p.c.includes(F.cat)) && (!F.scent || p.s === F.scent) && (!F.stock || inStock(p)) &&
    (!q || q.split(/\s+/).every(w => `${p.n} ${p.k} ${p.d} ${p.i}`.toLowerCase().includes(w))));
  if (F.sort === 'up') list.sort((a, b) => low(a) - low(b));
  if (F.sort === 'down') list.sort((a, b) => low(b) - low(a));
  if (F.sort === 'az') list.sort((a, b) => a.n.localeCompare(b.n));
  list = stockFirst(list);
  $('#count').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}`;
  $('#results').innerHTML = list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="empty"><p>Nothing matches those filters. Try a broader search, or clear them and start again.</p><button class="btn" data-clear>Clear filters</button></div>';
}

/* bundle picker */
let P = null;
function drawBundle() {
  const el = $('#bundle'); if (!el) return;
  const bars = PRODUCTS.filter(p => p.k === 'Natural soap' && inStock(p) && ![BUNDLE, 'shampoo-bar-natural-soap', 'dish-block-natural-soap'].includes(p.h));
  const full = P.picks.length === 5;
  el.innerHTML = `<fieldset><legend>${full ? 'Your five bars' : `Pick your bars (${P.picks.length} of 5)`}</legend>
    <div class="slots">${[0, 1, 2, 3, 4].map(i => { const p = byH[P.picks[i]]; return p ? `<button data-unpick="${i}" aria-label="Remove ${esc(p.n)}"><img src="${img(p.m[0], 200)}" alt=""></button>` : `<span aria-hidden="true">${i + 1}</span>`; }).join('')}</div>
    <div class="bars">${bars.map(p => `<button data-pick="${p.h}" ${full ? 'disabled' : ''}>${esc(p.n)}</button>`).join('')}</div></fieldset>`;
  $('#p-add').textContent = full ? 'Add bundle to cart' : P.picks.length ? `Pick ${5 - P.picks.length} more` : 'Let us choose for you';
  $('#p-add').disabled = P.picks.length > 0 && !full;
}

/* router */
let firstRoute = true, clicked = false, wantSearch = false, here = '', lastCard = null;
const spots = {}; // scroll position per page, restored on back and forward
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (location.hash === here) spots[here] = scrollY; }, { passive: true });

function route() {
  if (location.hash && !location.hash.startsWith('#/')) return; // in-page anchors such as the skip link
  if (firstRoute || calm.matches || !document.startViewTransition) return render();
  // Morph the product photo between grid and product page, in both directions
  const to = location.hash.match(/^#\/p\/(.+)/)?.[1], from = here.match(/^#\/p\/(.+)/)?.[1];
  const inView = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight ? el : null; };
  const photo = (h, card) => inView((card?.isConnected ? card : $(`#main .card[data-h="${CSS.escape(h)}"]`))?.querySelector('.pic img'));
  const a = to ? photo(to, clicked ? lastCard : null) : from ? inView($('.gallery .main')) : null;
  if (a) a.style.viewTransitionName = 'shot';
  const vt = document.startViewTransition(() => {
    render();
    const b = !a ? null : to ? $('.gallery .main') : photo(from);
    if (b) b.style.viewTransitionName = 'shot';
    vtImg = b;
  });
  let vtImg = null;
  vt.ready.catch(() => {}); // skipped transitions still render
  vt.finished.finally(() => { if (vtImg) vtImg.style.viewTransitionName = ''; });
}
function render() {
  const [name = '', ...args] = location.hash.slice(2).split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  const key = name || 'home', main = $('#main');
  $$('dialog[open]').forEach(d => d.close());
  closeShop(true);
  main.innerHTML = (Object.hasOwn(views, key) ? views[key] : views.missing)(...args);
  document.body.classList.toggle('at-home', key === 'home');
  if (key === 'shop') drawResults();
  if (key === 'p') drawBundle();
  loadReviews();
  if ($('#g-date')) $('#g-date').min = today();
  const h1 = $('h1', main);
  document.title = key === 'home' ? 'Hudson Soap Co.' : `${h1.textContent} | Hudson Soap Co.`;
  $$('.nav a').forEach(a => { const on = a.hash === '#/' + [name, ...args].join('/') || (a.hash === '#/' && key === 'home'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $('#shop-btn').classList.toggle('on', key === 'p' || (key === 'shop' && args[0] !== 'winter'));
  here = location.hash;
  if (!firstRoute) {
    scrollTo(0, clicked ? 0 : spots[here] || 0);
    if (wantSearch) $('#q')?.focus(); else main.focus({ preventScroll: true });
  }
  firstRoute = clicked = wantSearch = false;
  arm(main);
}

/* shop dropdown */
function closeShop(leave) {
  $('.dd').classList.remove('open'); $('#shop-btn').setAttribute('aria-expanded', 'false');
  if (leave && $('.dd').matches(':hover')) $('.dd').classList.add('shut'); // stays closed until the pointer leaves
}
$('.dd').addEventListener('pointerleave', () => $('.dd').classList.remove('shut'));
$('.dd').addEventListener('focusout', e => { if (!$('.dd').contains(e.relatedTarget)) closeShop(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('.dd').classList.contains('open')) { closeShop(true); $('#shop-btn').focus(); }
  if ($('#zoom').open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) zoom(zoomAt + (e.key === 'ArrowLeft' ? -1 : 1));
});
async function share() {
  const data = { title: document.title, url: location.href };
  if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share(data).catch(() => {});
  const b = $('[data-share]');
  try { await navigator.clipboard.writeText(data.url); b.textContent = 'Link copied'; } catch { b.textContent = 'Copy the address bar link to share'; }
  say(b.textContent); setTimeout(() => { if (b.isConnected) b.textContent = 'Share'; }, 2500);
}
// Adds the product on the page with whatever the shopper chose
function addCurrent() {
  if (P.p.h === BUNDLE) {
    const names = P.picks.map(h => byH[h].n);
    return addToCart(P.id, P.q, names.join(', ') || 'Our choice of five', names.length ? Object.fromEntries(names.map((n, i) => [`Soap # ${i + 1}`, n])) : null);
  }
  if ($('#g-on')?.checked) {
    const fields = $$('#g-fields input,#g-fields textarea'); if (!fields.every(f => f.reportValidity())) return;
    const val = id => $(id).value.trim(), day = val('#g-date');
    return addToCart(P.id, P.q, `For ${val('#g-name') || val('#g-email')}${day ? ', to send on ' + day : ''}`, { __shopify_send_gift_card_to_recipient: 'on', 'Recipient email': val('#g-email'), ...(val('#g-name') && { 'Recipient name': val('#g-name') }), ...(val('#g-msg') && { Message: val('#g-msg') }), ...(day && { 'Send on': day }), __shopify_offset: String(new Date().getTimezoneOffset()) });
  }
  const wish = $('#wish')?.value.trim();
  addToCart(P.id, P.q, wish ? 'Your list: ' + wish : '', wish ? { Preferences: wish } : null);
}

/* events */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) { if (e.target.matches('dialog')) e.target.close(); return; }
  const d = t.dataset;
  if (t.matches('a[href^="#/"]') && t.hash !== location.hash) { clicked = true; lastCard = t.closest('.card'); }
  if ('close' in d) t.closest('dialog').close();
  else if (t.matches('dialog a[href^="#"]')) t.closest('dialog').close();
  else if (d.add) addToCart(+d.add);
  else if (d.line) {
    const l = cart[+d.line], step = +d.d; l.q = step ? l.q + step : 0;
    if (l.q < 1) cart.splice(+d.line, 1);
    saveCart(); drawCart();
    ($(`#cart [data-line="${d.line}"][data-d="${d.d}"]`) || $('#cart [data-close]')).focus();
  } else if (d.scent) {
    scent = d.scent; $$('[data-scent]').forEach(b => b.setAttribute('aria-pressed', b === t)); $('#scent-panel').innerHTML = scentPanel();
    $$('#scent-panel .card').forEach((c, i) => rise(c, i * 70));
  } else if (d.shot) showPhoto($$('[data-shot]').indexOf(t));
  else if ('zoom' in d) zoom(P.shot || 0);
  else if (d.z) { zoom(zoomAt + +d.z); $(`#zoom [data-z="${d.z}"]`).focus(); }
  else if ('share' in d) share();
  else if ('reviews' in d) $('.rev-product').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  else if (t.id === 'shop-btn') { const open = $('.dd').classList.toggle('open'); $('.dd').classList.remove('shut'); t.setAttribute('aria-expanded', open); } else if (d.q) { P.q = Math.min(20, Math.max(1, P.q + +d.q)); $('#p-q').textContent = P.q; }
  else if (d.pick) { P.picks.push(d.pick); drawBundle(); move($$('.slots button').pop(), [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380 }); ($(`[data-pick="${d.pick}"]:not([disabled])`) || $('#p-add')).focus(); }
  else if (d.unpick) { P.picks.splice(+d.unpick, 1); drawBundle(); $('[data-pick]').focus(); }
  else if ('clear' in d) { Object.assign(F, { q: '', sort: '', stock: false }); if (location.hash === '#/shop') route(); else { clicked = true; location.hash = '#/shop'; } }
  else if (t.id === 'p-add') addCurrent();
  else if (t.id === 'cart-btn') openCart();
  else if (t.id === 'menu-btn') $('#menu').showModal();
  else if (t.id === 'search-btn') { if (!location.hash.startsWith('#/shop')) { clicked = wantSearch = true; location.hash = '#/shop'; } else $('#q').focus(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'g-on') { $('#g-fields').hidden = !t.checked; return; }
  if (t.id === 'q') F.q = t.value; else if (t.id === 'f-scent') F.scent = t.value; else if (t.id === 'f-sort') F.sort = t.value; else if (t.id === 'f-stock') F.stock = t.checked;
  else { if (t.id === 'variant' || t.name === 'variant') { P.id = +t.value; const v = findV(P.id).v; $('#p-price').innerHTML = cost(v); if (v.m >= 0) showPhoto(v.m); } return; }
  drawResults();
});
document.addEventListener('submit', e => {
  if (e.target.matches('[data-mail]')) { // opens the visitor's own email app with the message filled in
    e.preventDefault(); const v = s => $(`[id$="-${s}"]`, e.target).value.trim();
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(e.target.dataset.mail + ' from ' + v('name'))}&body=${encodeURIComponent([v('msg'), '', v('name'), v('email'), v('phone')].join('\n').trim())}`;
    $('.form-msg', e.target).textContent = `Your email app should open with the message ready to send. If it doesn't, write to ${EMAIL}.`; return;
  }
  if (!e.target.matches('[data-demo]')) return;
  e.preventDefault(); $('.form-msg', e.target).textContent = 'This is a design preview, so nothing was sent.';
});
addEventListener('hashchange', route);

/* start */
$('#menu').innerHTML = `<div class="dw"><div class="dw-head"><h2>Menu</h2>${closeX}</div><nav class="dw-body m-links" aria-label="Mobile"><a href="#/">Home</a><a href="#/shop">Shop everything</a>${Object.entries(CATS).map(([k, n]) => `<a class="sub" href="#/shop/${k}">${n}</a>`).join('')}<a href="#/custom">Custom + favours</a><a href="#/markets">Markets</a><a href="#/about">About us</a><a href="#/reviews">Reviews</a><a href="#/contact">Contact</a><a href="#/wholesale">Wholesale</a>${curPick('cur-menu', true)}</nav></div>`;
$('#cur-top').outerHTML = curPick('cur-top'); $('#cur-foot').outerHTML = curPick('cur-foot', true);
document.addEventListener('change', e => { if (e.target.matches('[data-cur]')) setCur(e.target.value, true); });
$('#notice').hidden = !(now >= new Date(2026, 11, 18) && now < new Date(2027, 0, 6));
saveCart();
setCur(cur);
route();
