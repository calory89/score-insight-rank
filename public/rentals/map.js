/* 1-dic-2026 errors: some portals (boligportal.dk) now refuse to show their photos on other sites. A flat whose
   real photo does not load is taken off the list and off the map ("si hay dudas, fuera") instead of a broken image. */
(function(){function off(c){if(c.style.display==='none')return;c.style.display='none';var r=c.closest('.rel');if(r&&![].some.call(r.querySelectorAll('.card'),function(x){return x.style.display!=='none'}))r.style.display='none';var e=document.querySelector('#map .pin[data-s="'+c.id.slice(2)+'"]');var mk=e&&e.closest('.leaflet-marker-icon');if(mk)mk.style.display='none'}
[].forEach.call(document.querySelectorAll('.card[id^="c-"] .ph img'),function(im){var c=im.closest('.card');if(!c)return;if(im.complete&&im.naturalWidth===0&&im.getAttribute('src'))off(c);else im.addEventListener('error',function(){off(c)})});})();
/* 1-dic-2026 speed: on a flat's page the small map sits below the photos, so it is built (and its ~15 map tiles
   downloaded) only when the visitor scrolls near it. The big map at the top of a city page is built at once. */
(function(){var el=document.getElementById('map');if(!el||!window.L)return;var one=window.ONE;
function go(){
var m=L.map(el,{scrollWheelZoom:false});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(m);
ST.forEach(function(s){L.marker([s.la,s.ln],{icon:L.divIcon({html:'<div class="st">M</div>',iconSize:[20,20],iconAnchor:[10,10]}),keyboard:false,zIndexOffset:-100}).addTo(m).bindTooltip(s.n+' (metro)')});
var b=[];PINS.forEach(function(p){var hc=document.getElementById('c-'+p.s);if(!one&&hc&&hc.style.display==='none')return;b.push([p.la,p.ln]);var mk=L.marker([p.la,p.ln],{icon:L.divIcon({html:'<span class="pin'+(p.x?'':' ap')+'" data-s="'+p.s+'">'+p.r+'</span>',iconSize:[0,0]}),title:p.t+' '+p.r}).addTo(m);
if(!one){mk.bindPopup('<div class="pop">'+(p.i?'<img src="'+p.i+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">':'')+'<b>'+p.r+' '+KR+'</b><br>'+p.t+' · '+p.q+' '+(p.u||'m²')+'<br>'+(p.l||('M '+p.m+' · '+p.d+' m'))+'<br><a href="'+P+'/rentals/'+(window.CITY||'copenhagen')+'/'+p.s+'">'+SEE+' →</a></div>');
mk.on('popupopen',function(){var c=document.getElementById('c-'+p.s);document.querySelectorAll('.card.hi').forEach(function(x){x.classList.remove('hi')});if(c)c.classList.add('hi')})}});
if(one&&!ST.length){m.setView([PINS[0].la,PINS[0].ln],15)}else if(one){var p=PINS[0];var near=ST.slice().sort(function(a,c){return Math.hypot(a.la-p.la,(a.ln-p.ln)*.56)-Math.hypot(c.la-p.la,(c.ln-p.ln)*.56)})[0];m.fitBounds([[p.la,p.ln],[near.la,near.ln]],{padding:[50,50],maxZoom:16})}else m.fitBounds(b,{padding:[40,40],maxZoom:15});
m.on('click',function(){m.scrollWheelZoom.enable()});
if(!one)document.querySelectorAll('.card[id^="c-"]').forEach(function(c){var s=c.id.slice(2);c.addEventListener('mouseenter',function(){var e=el.querySelector('.pin[data-s="'+s+'"]');if(e)e.classList.add('hi')});c.addEventListener('mouseleave',function(){var e=el.querySelector('.pin[data-s="'+s+'"]');if(e)e.classList.remove('hi')})});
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
