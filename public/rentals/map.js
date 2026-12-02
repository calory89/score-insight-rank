/* 1-dic-2026 errors: some portals (boligportal.dk) now refuse to show their photos on other sites. A flat whose
   real photo does not load is taken off the list and off the map ("si hay dudas, fuera") instead of a broken image. */
(function(){function off(c){if(c.style.display==='none')return;c.style.display='none';var r=c.closest('.rel');if(r&&![].some.call(r.querySelectorAll('.card'),function(x){return x.style.display!=='none'}))r.style.display='none';var e=document.querySelector('#map .pin[data-s="'+c.id.slice(2)+'"]');var mk=e&&e.closest('.leaflet-marker-icon');if(mk)mk.style.display='none'}
[].forEach.call(document.querySelectorAll('.card[id^="c-"] .ph img'),function(im){var c=im.closest('.card');if(!c)return;if(im.complete&&im.naturalWidth===0&&im.getAttribute('src'))off(c);else im.addEventListener('error',function(){off(c)})});})();
/* 1-dic-2026 speed: on a flat's page the small map sits below the photos, so it is built (and its ~15 map tiles
   downloaded) only when the visitor scrolls near it. The big map at the top of a city page is built at once. */
(function(){var el=document.getElementById('map');if(!el||!window.L)return;var one=window.ONE;
function go(){
var m=L.map(el,{scrollWheelZoom:false});/* bloque 12: Leaflet credit tooltip in Spanish on /es pages */try{var ac=m.attributionControl;if(ac&&/^es/.test(document.documentElement.lang||'')&&typeof ac.options.prefix==='string')ac.setPrefix(ac.options.prefix.replace('A JavaScript library for interactive maps','Una biblioteca de JavaScript para mapas interactivos'))}catch(e){}L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(m);
ST.forEach(function(s){L.marker([s.la,s.ln],{icon:L.divIcon({html:'<div class="st">M</div>',iconSize:[20,20],iconAnchor:[10,10]}),keyboard:false,zIndexOffset:-100}).addTo(m).bindTooltip(s.n+' (metro)')});
var b=[];PINS.forEach(function(p){var hc=document.getElementById('c-'+p.s);if(!one&&hc&&hc.style.display==='none')return;b.push([p.la,p.ln]);var mk=L.marker([p.la,p.ln],{icon:L.divIcon({html:'<span class="pin'+(p.x?'':' ap')+'" data-s="'+p.s+'">'+p.r+'</span>',iconSize:[0,0]}),title:p.t+' '+p.r,riseOnHover:true}).addTo(m);mk._s=p.s;(window.__rhMk=window.__rhMk||{})[p.s]=mk;
if(!one){mk.bindPopup('<div class="pop">'+(p.i?'<img src="'+String(p.i).replace('-cc_ft_960.','-cc_ft_576.').replace('width=900&height=560','width=600&height=373')+'" alt="" loading="lazy" decoding="async" width="300" height="'+(/zillow/.test(p.i)?200:187)+'" referrerpolicy="no-referrer" onerror="this.remove()">':'')+'<b>'+p.r+' '+KR+'</b><br>'+p.t+' · '+p.q+' '+(p.u||'m²')+'<br>'+(p.l||('M '+p.m+' · '+p.d+' m'))+'<br><a href="'+P+'/rentals/'+(window.CITY||'copenhagen')+'/'+p.s+'">'+SEE+' →</a></div>');
mk.on('popupopen',function(){var c=document.getElementById('c-'+p.s);document.querySelectorAll('.card.hi').forEach(function(x){x.classList.remove('hi')});if(c)c.classList.add('hi')})}});window.__rhMap=m;window.__rhBox=b.slice();if(window.__rhMapReady)window.__rhMapReady(m);
if(one&&!ST.length){m.setView([PINS[0].la,PINS[0].ln],15)}else if(one){var p=PINS[0];var near=ST.slice().sort(function(a,c){return Math.hypot(a.la-p.la,(a.ln-p.ln)*.56)-Math.hypot(c.la-p.la,(c.ln-p.ln)*.56)})[0];m.fitBounds([[p.la,p.ln],[near.la,near.ln]],{padding:[50,50],maxZoom:16})}else m.fitBounds(b,{padding:[40,40],maxZoom:15});
m.on('click',function(){m.scrollWheelZoom.enable()});
if(!one)document.querySelectorAll('.card[id^="c-"]').forEach(function(c){var s=c.id.slice(2);c.addEventListener('mouseenter',function(){var e=el.querySelector('.pin[data-s="'+s+'"]');if(e)e.classList.add('hi');var k=window.__rhMk&&window.__rhMk[s];if(k)k.setZIndexOffset(2000)});c.addEventListener('mouseleave',function(){var e=el.querySelector('.pin[data-s="'+s+'"]');if(e)e.classList.remove('hi');var k=window.__rhMk&&window.__rhMk[s];if(k)k.setZIndexOffset(0)})});
}
if(el.classList.contains('small')&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();go()}},{rootMargin:'400px 0px'});io.observe(el)}else go();
})();
/* 2-dic-2026 bloque 5 (navegación): el filtro de barrio de una ciudad va en la dirección (?nb=Lincoln%20Park), así
   se puede compartir, volver atrás y llegar ya filtrado desde la ficha de un piso ("Ver todos en Lincoln Park"). */
(function(){var bs=document.querySelectorAll('.nbf');if(!bs.length||!window.history||!history.replaceState)return;
/* bloque 8 (accesibilidad): cada botón de barrio dice si está pulsado (aria-pressed), igual que su estilo .on */
function sync(){[].forEach.call(bs,function(x){x.setAttribute('aria-pressed',x.classList.contains('on')?'true':'false')})}sync();
[].forEach.call(bs,function(b){b.addEventListener('click',function(){setTimeout(sync,0);try{var u=new URL(location.href),n=b.getAttribute('data-nb');if(n)u.searchParams.set('nb',n);else u.searchParams.delete('nb');history.replaceState(null,'',u.toString())}catch(e){}})});
var q=null;try{q=new URLSearchParams(location.search).get('nb')}catch(e){}if(!q)return;
for(var i=0;i<bs.length;i++){if(bs[i].getAttribute('data-nb')===q){bs[i].click();var l=document.querySelector('.nbs');if(l&&l.scrollIntoView)l.scrollIntoView({block:'start'});break}}})();
/* 2-dic-2026 conversion block 9: share, save on this device and the RealHunt Score note live in cv.js. */
(function(){if(window.__rhcv)return;var s=document.createElement('script');s.src='/rentals/cv.js?v=9';s.async=true;document.head.appendChild(s)})();
/* 2-dic-2026 bloque 10 (listados, mapa y filtros): el filtro de barrio también mueve el mapa (solo quedan sus pines y se
   acerca a ellos), un contador vivo, ordenar la lista (mejor nota / más barato / más grande, en la dirección ?sort=),
   pines pequeños cuando el mapa está lejos para que no se monten, "Ver todos" en el mapa, "Ver en la lista" en cada
   pin, y en el móvil un dedo mueve la página (el mapa se mueve tras tocarlo) para no quedarse atrapado. */
(function(){if(window.__rhb10)return;window.__rhb10=1;var ES=(document.documentElement.lang||'').slice(0,2)==='es';
function T(en,es){return ES?es:en}
var el=document.getElementById('map'),touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
var cards=[].slice.call(document.querySelectorAll('.card[id^="c-"]'));
cards.forEach(function(c,i){c.__i=i});
function num(t){var d=String(t||'').replace(/[^\d]/g,'');return d?Number(d):0}
function rent(c){var e=c.querySelector('.pr');return e?num((e.firstChild&&e.firstChild.nodeValue)||e.textContent):0}
function size(c){var m=(c.textContent||'').match(/(\d{2,4})\s*m²/);return m?Number(m[1]):0}
function shown(c){return c.style.display!=='none'}
function dead(c){var im=c.querySelector('.ph img');return !!(im&&im.complete&&im.naturalWidth===0&&im.getAttribute('src'))}
/* 1. contador vivo y botón para ordenar, encima de la primera lista */
var grids=[].slice.call(document.querySelectorAll('.grid')).filter(function(g){return !g.classList.contains('cities')&&g.querySelector('.card[id^="c-"]')&&!g.closest('.rel')});
if(grids.length&&cards.length>3){
var bar=document.createElement('div');bar.className='rh-sortbar';bar.setAttribute('role','group');bar.setAttribute('aria-label',T('Sort the flats','Ordenar los pisos'));
var opts=[['score',T('Best score','Mejor nota')],['rent',T('Lowest rent','Más baratos')],['size',T('Biggest','Más grandes')]];
var cnt=document.createElement('p');cnt.className='rh-count';cnt.setAttribute('aria-live','polite');
var lab=document.createElement('span');lab.className='rh-sortlab';lab.textContent=T('Sort:','Ordenar:');bar.appendChild(lab);
var cur='score';try{var q0=new URLSearchParams(location.search).get('sort');if(q0==='rent'||q0==='size')cur=q0}catch(e){}
opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.setAttribute('data-sort',o[0]);b.textContent=o[1];b.addEventListener('click',function(){sortBy(o[0],true)});bar.appendChild(b)});
var nbs=document.querySelector('.nbs');if(nbs)nbs.parentNode.insertBefore(bar,nbs.nextSibling);else grids[0].parentNode.insertBefore(bar,grids[0]);
bar.parentNode.insertBefore(cnt,bar.nextSibling);
function sortBy(k,user){cur=k;[].forEach.call(bar.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-sort')===k?'true':'false')});
grids.forEach(function(g){var cs=[].slice.call(g.querySelectorAll(':scope > .card[id^="c-"]'));cs.sort(function(a,b){if(k==='rent')return (rent(a)||9e9)-(rent(b)||9e9)||a.__i-b.__i;if(k==='size')return size(b)-size(a)||a.__i-b.__i;return a.__i-b.__i});cs.forEach(function(c){g.appendChild(c)})});
if(user)try{var u=new URL(location.href);if(k==='score')u.searchParams.delete('sort');else u.searchParams.set('sort',k);history.replaceState(null,'',u.toString())}catch(e){}}
sortBy(cur,false);
window.__rhCount=function(){var all=cards.filter(function(c){return !dead(c)}),v=all.filter(shown).length;cnt.textContent=v<all.length?T('Showing '+v+' of '+all.length+' flats','Se ven '+v+' de '+all.length+' pisos'):T(all.length+' flats','Los '+all.length+' pisos')};
}
/* 2. el filtro de barrio también filtra el mapa */
function syncMap(fit){var m=window.__rhMap,mk=window.__rhMk;if(!m||!mk)return;var pts=[];
cards.forEach(function(c){var k=mk[c.id.slice(2)];if(!k)return;var e=k.getElement&&k.getElement();var on=shown(c);if(e)e.style.display=on?'':'none';if(on)pts.push(k.getLatLng())});
if(fit&&pts.length)m.fitBounds(pts,{padding:[40,40],maxZoom:15});}
var nbBtns=document.querySelectorAll('.nbf');
[].forEach.call(nbBtns,function(b){b.addEventListener('click',function(){setTimeout(function(){cards.forEach(function(c){if(dead(c))c.style.display='none'});syncMap(true);if(window.__rhCount)window.__rhCount()},0)})});
/* fotos rotas (las quita el primer bloque): no cuentan y no vuelven al pulsar "Todos" */
setTimeout(function(){if(window.__rhCount)window.__rhCount()},1500);
if(window.__rhCount)window.__rhCount();
if(!el)return;
function ready(m){if(!m)return;
/* 3. pines pequeños cuando el mapa está lejos */
var city=!window.ONE;function zc(){el.classList.toggle('rh-far',city&&m.getZoom()<13)}m.on('zoomend',zc);zc();
/* 4. "Ver todos" vuelve a encuadrar los pisos que se ven */
if(city){var Btn=L.Control.extend({options:{position:'topright'},onAdd:function(){var d=L.DomUtil.create('button','rh-fitall');d.type='button';d.textContent=T('See all','Ver todos');L.DomEvent.disableClickPropagation(d);d.addEventListener('click',function(){var mk=window.__rhMk||{},pts=[];cards.forEach(function(c){var k=mk[c.id.slice(2)];if(k&&shown(c))pts.push(k.getLatLng())});if(pts.length)m.fitBounds(pts,{padding:[40,40],maxZoom:15})});return d}});new Btn().addTo(m);
/* 5. "Ver en la lista" en el globo del pin */
m.on('popupopen',function(e){var pp=e.popup,s=pp&&pp._source&&pp._source._s,h=pp&&pp.getContent&&pp.getContent();if(!s||typeof h!=='string'||h.indexOf('rh-inlist')>-1||!document.getElementById('c-'+s))return;pp.setContent(h.replace(/<\/div>\s*$/,'<button type="button" class="rh-inlist" data-s="'+s+'">'+T('Show in the list ↓','Ver en la lista ↓')+'</button></div>'))});el.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('.rh-inlist');if(!a)return;var c=document.getElementById('c-'+a.getAttribute('data-s'));if(!c)return;m.closePopup();document.querySelectorAll('.card.hi').forEach(function(x){x.classList.remove('hi')});c.classList.add('hi');c.scrollIntoView({behavior:'smooth',block:'center'});try{c.focus({preventScroll:true})}catch(x){}})}
/* 6. móvil: un dedo mueve la página; el mapa se mueve después de tocarlo */
if(touch){m.dragging.disable();var hint=document.createElement('div');hint.className='rh-maphint';hint.textContent=T('Tap the map to move it','Toca el mapa para moverlo');el.appendChild(hint);
var arm=function(){m.dragging.enable();el.classList.add('rh-armed')};m.on('click',arm);m.on('zoomstart',arm);el.addEventListener('touchstart',function(ev){if(ev.touches&&ev.touches.length>1)arm()},{passive:true});
document.addEventListener('touchstart',function(ev){if(!el.contains(ev.target)&&el.classList.contains('rh-armed')){m.dragging.disable();el.classList.remove('rh-armed')}},{passive:true})}
var q=null;try{q=new URLSearchParams(location.search).get('nb')}catch(x){}if(q)syncMap(true);}
if(window.__rhMap)ready(window.__rhMap);else window.__rhMapReady=ready;
})();
/* 2-dic-2026 bloque 15 (navegación): vistos hace poco, flechas ← → en la ficha y volver arriba viven en nav.js. */
(function(){if(window.__rhnav15)return;var s=document.createElement('script');s.src='/rentals/nav.js?v=15';s.async=true;document.head.appendChild(s)})();
/* 2-dic-2026 bloque 18 (accesibilidad, 2ª ronda): en las páginas de ciudad el mapa tiene 50-79 pines que se
   recorren con Tab uno a uno; un enlace "Saltar el mapa" lleva a la lista. El mapa pasa de role=application (el
   lector deja de leer con sus teclas normales) a una región con nombre que dice cuántos pisos hay y cómo moverse.
   El icono "M" de metro de las tarjetas se lee "Metro". */
(function(){try{var es=/^es/.test(document.documentElement.lang||'');var el=document.getElementById('map');
if(el&&!el.classList.contains('small')&&!document.getElementById('rh-skipmap')){
var after=el.nextElementSibling;while(after&&after.classList&&after.classList.contains('note'))after=after.nextElementSibling;
if(after){if(!after.id)after.id='rh-aftermap';if(!after.hasAttribute('tabindex'))after.setAttribute('tabindex','-1');
var a=document.createElement('a');a.id='rh-skipmap';a.className='rh-skipmap';a.href='#'+after.id;a.textContent=es?'Saltar el mapa: ir a la lista de pisos':'Skip the map: go to the list of flats';
a.addEventListener('click',function(ev){ev.preventDefault();try{after.focus({preventScroll:true})}catch(x){after.focus()}after.scrollIntoView({block:'start'})});
el.parentNode.insertBefore(a,el)}
var n=document.querySelectorAll('.card[id^="c-"]').length;el.setAttribute('role','region');
el.setAttribute('aria-label',(es?'Mapa de los ':'Map of the ')+(n?n+' ':'')+(es?'pisos (precio en cada pin)':'flats (rent on each pin)'));
var h=document.createElement('p');h.id='rh-maphelp';h.className='sr-only';h.textContent=es?'Con el teclado: flechas para mover el mapa, + y - para acercar, Tab para ir de un pin a otro y Enter para abrir su ficha.':'With a keyboard: arrow keys move the map, + and - zoom, Tab goes from pin to pin and Enter opens its details.';
el.parentNode.insertBefore(h,el);el.setAttribute('aria-describedby','rh-maphelp')}
[].forEach.call(document.querySelectorAll('i.m'),function(i){if(i.textContent.trim()==='M'){i.setAttribute('role','img');i.setAttribute('aria-label','Metro')}});
}catch(e){}})();
