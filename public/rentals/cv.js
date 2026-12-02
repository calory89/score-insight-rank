/* 2-dic-2026 conversion block 9/30. Rentals pages had no way to share, keep or come back to a flat.
   - Share row (phone share sheet, WhatsApp, email, copy link) on the index, city and flat pages; shared links carry
     utm_source=share&utm_medium=<channel>.
   - Save a flat on this device (localStorage only, nothing sent anywhere) and a "Your saved rentals" strip on the
     index and city pages.
   - A short note about RealHunt Score, the free Chrome extension that scores rentals on any site.
   Loaded by map.js (city and flat pages) and directly by the two /rentals index pages. Safe to load twice. */
(function () {
  if (window.__rhcv) return; window.__rhcv = 1;
  var es = (document.documentElement.lang || '').slice(0, 2) === 'es';
  var P = es ? '/es' : '';
  var T = es ? {
    share: 'Compartir', copy: 'Copiar enlace', copied: 'Enlace copiado', mail: 'Email', save: 'Guardar', saved: 'Guardado',
    group: 'Compartir o guardar', savedH: 'Tus alquileres guardados', remove: 'Quitar', note: 'Guardados solo en este dispositivo.',
    extH: '¿Buscas también en otras webs?', ext: 'RealHunt Score, la extensión gratis de Chrome, pone esta misma nota a cualquier alquiler en Zillow, Boligportal, idealista y cualquier web de pisos.',
    extA: 'Ver la extensión', look: 'Mira este alquiler en RealHunt:', lookCity: 'Alquileres revisados uno a uno, con nota, en RealHunt:'
  } : {
    share: 'Share', copy: 'Copy link', copied: 'Link copied', mail: 'Email', save: 'Save', saved: 'Saved',
    group: 'Share or save', savedH: 'Your saved rentals', remove: 'Remove', note: 'Saved on this device only.',
    extH: 'Searching on other sites too?', ext: 'RealHunt Score, the free Chrome extension, puts this same score on any rental on Zillow, Boligportal, idealista and any property site.',
    extA: 'See the extension', look: 'Have a look at this rental on RealHunt:', lookCity: 'Rentals checked one by one, with a score, on RealHunt:'
  };
  var KEY = 'rh_rent_saves';
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function store(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 50))); return true; } catch (e) { return false; } }
  function ev(name, p) { try { if (window.gtag) window.gtag('event', name, p || {}); } catch (e) {} }
  function link(medium) { var u = location.origin + location.pathname; return u + '?utm_source=share&utm_medium=' + medium; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function copy(text, done) {
    function fb() { try { var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove(); if (ok) done(); } catch (e) {} }
    try { if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, fb); return; } } catch (e) {}
    fb();
  }
  var main = document.querySelector('main'); if (!main) return;
  var h1 = main.querySelector('h1'); if (!h1) return;
  var title = h1.textContent.trim();
  var flat = main.classList.contains('det');
  var place = flat ? 'rental_flat' : (/\/rentals\/?$/.test(location.pathname) ? 'rental_index' : 'rental_city');
  var text = (flat ? T.look : T.lookCity) + ' ' + title;

  /* share (and save) row */
  var row = el('div', 'cv-row'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', T.group);
  var me = location.origin + location.pathname;
  if (flat) {
    var pr = main.querySelector('.pr.big'); var price = pr ? (pr.childNodes[0] && pr.childNodes[0].textContent || pr.textContent).trim() : '';
    var im = main.querySelector('#gal img'); var img = im ? im.getAttribute('src') : '';
    var sv = el('button', 'cv-b cv-save'); sv.type = 'button';
    var paint = function () { var on = load().some(function (x) { return x.u === me; }); sv.setAttribute('aria-pressed', on ? 'true' : 'false'); sv.innerHTML = (on ? '♥ ' : '♡ ') + (on ? T.saved : T.save); };
    sv.addEventListener('click', function () {
      var a = load(), i = -1; a.forEach(function (x, j) { if (x.u === me) i = j; });
      if (i >= 0) a.splice(i, 1); else { a.unshift({ u: me, t: title.slice(0, 90), p: price.slice(0, 40), i: img, d: Date.now() }); ev('add_to_wishlist', { item_name: title.slice(0, 90), content_type: 'rental' }); }
      store(a); paint();
    });
    paint(); row.appendChild(sv);
  }
  if (navigator.share) {
    var sh = el('button', 'cv-b', T.share); sh.type = 'button';
    sh.addEventListener('click', function () { navigator.share({ title: document.title, text: text, url: link('native') }).then(function () { ev('share', { method: 'native', content_type: place }); }, function () {}); });
    row.appendChild(sh);
  }
  var wa = el('a', 'cv-b', 'WhatsApp'); wa.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + link('whatsapp')); wa.target = '_blank'; wa.rel = 'noopener';
  wa.addEventListener('click', function () { ev('share', { method: 'whatsapp', content_type: place }); }); row.appendChild(wa);
  var ml = el('a', 'cv-b', T.mail); ml.href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text + '\n\n' + link('email'));
  ml.addEventListener('click', function () { ev('share', { method: 'email', content_type: place }); }); row.appendChild(ml);
  var cp = el('button', 'cv-b'); cp.type = 'button'; var cps = el('span', null, T.copy); cps.setAttribute('aria-live', 'polite'); cp.appendChild(cps);
  cp.addEventListener('click', function () { copy(link('copy'), function () { cps.textContent = T.copied; ev('share', { method: 'copy', content_type: place }); setTimeout(function () { cps.textContent = T.copy; }, 2500); }); });
  row.appendChild(cp);
  var anchor = flat ? (main.querySelector('a.cta') || main.querySelector('.pr.big')) : (main.querySelector('p.lead') || h1);
  if (flat && anchor && anchor.nextElementSibling && anchor.nextElementSibling.classList.contains('note')) anchor = anchor.nextElementSibling;
  anchor.insertAdjacentElement('afterend', row);

  /* saved strip on the index and city pages */
  if (!flat) {
    var city = place === 'rental_city' ? location.pathname.replace(/\/$/, '').split('/').pop() : '';
    var list = load().filter(function (x) { return x && x.u && x.u.indexOf(location.origin) === 0 && (!city || x.u.indexOf('/rentals/' + city + '/') > 0); });
    if (list.length) {
      var box = el('section', 'cv-saved'); box.setAttribute('aria-label', T.savedH);
      box.appendChild(el('h2', null, esc(T.savedH) + ' (' + list.length + ')'));
      var ul = el('ul');
      list.slice(0, 12).forEach(function (x) {
        var li = el('li');
        var a = el('a', null, (x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy" width="56" height="42" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '<span><b>' + esc(x.p || '') + '</b> ' + esc(x.t || '') + '</span>');
        // keep the language of the page the visitor is on
        var u = x.u.replace(location.origin, '').replace(/^\/es(?=\/rentals)/, ''); a.href = P + u;
        var rm = el('button', 'cv-x', '×'); rm.type = 'button'; rm.setAttribute('aria-label', T.remove + ': ' + (x.t || ''));
        rm.addEventListener('click', function () { store(load().filter(function (y) { return y.u !== x.u; })); li.remove(); if (!ul.children.length) box.remove(); });
        li.appendChild(a); li.appendChild(rm); ul.appendChild(li);
      });
      box.appendChild(ul); box.appendChild(el('p', 'note', esc(T.note)));
      row.insertAdjacentElement('afterend', box);
    }
  }

  /* RealHunt Score note at the end of the page content */
  var ex = el('aside', 'cv-ext');
  ex.innerHTML = '<b>' + esc(T.extH) + '</b> <span>' + esc(T.ext) + '</span> <a href="' + P + '/extension?utm_source=rentals&amp;utm_medium=' + place + '">' + esc(T.extA) + ' →</a>';
  ex.querySelector('a').addEventListener('click', function () { ev('select_content', { content_type: 'extension', item_id: place }); });
  var foot = document.querySelector('footer');
  if (foot && foot.parentNode === main.parentNode) foot.insertAdjacentElement('beforebegin', ex); else main.appendChild(ex);
})();
