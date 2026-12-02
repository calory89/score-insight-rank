/* 2-dic-2026 bloque 15/30 (home y navegación, segunda ronda) para las páginas de alquiler.
   - Ficha de piso: se apunta en "Vistos hace poco" (solo en este navegador, localStorage; no se manda nada).
   - Portada, ciudades y fichas: caja "Vistos hace poco" con los últimos pisos abiertos (en la ciudad, solo los suyos;
     en la ficha, sin el piso que estás viendo). Foto real del anuncio; si no carga, ese piso no sale ("si hay dudas, fuera").
   - Ficha de piso: las flechas del teclado ← → pasan al piso anterior / siguiente (los mismos enlaces de abajo).
   - Botón "Volver arriba" en páginas largas.
   Lo carga map.js (ciudades y fichas) y directamente las dos portadas. Se puede cargar dos veces sin efecto. */
(function(){
if(window.__rhnav15)return;window.__rhnav15=1;
var ES=(document.documentElement.lang||'').slice(0,2)==='es';
function T(en,es){return ES?es:en}
var KEY='rh_rent_recent',MAX=10;
function read(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(function(x){return x&&typeof x.u==='string'&&/^\/(es\/)?rentals\/[a-z]+\/[^/]+$/.test(x.u)&&/^https:\/\//.test(x.i||'')}):[]}catch(e){return[]}}
function write(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,MAX)))}catch(e){}}
var path=location.pathname.replace(/\/+$/,'');
var flat=!!document.querySelector('nav.pn');
var m=/^\/(?:es\/)?rentals\/([a-z]+)(?:\/([^/]+))?$/.exec(path);
var city=m?m[1]:'';
/* la ficha apunta el piso (dirección sin /es, para que valga en los dos idiomas) */
var key=path.replace(/^\/es(?=\/)/,'');
if(flat&&m&&m[2]){
  var og=document.querySelector('meta[property="og:image"]');
  var img=og?og.getAttribute('content')||'':'';
  var tt=(document.title||'').split(' · ');
  if(/^https:\/\//.test(img)&&!/og-default/.test(img)){
    var it={u:key,t:(tt[0]||'').slice(0,90),p:(tt[1]||'').slice(0,30),i:img,c:city};
    write([it].concat(read().filter(function(x){return x.u!==key})));
  }
}
/* la caja "Vistos hace poco" */
function box(){
  var list=read().filter(function(x){return x.u!==key&&(!city||x.c===city)}).slice(0,6);
  if(!list.length)return;
  var foot=document.querySelector('footer')||document.querySelector('.foot');
  var main=document.querySelector('main')||document.body;
  var sec=document.createElement('section');sec.className='cv-saved rh-seen';sec.setAttribute('aria-labelledby','rh-seen-h');
  var h=document.createElement('h2');h.id='rh-seen-h';h.textContent=T('Recently viewed','Vistos hace poco');sec.appendChild(h);
  var ul=document.createElement('ul');
  list.forEach(function(x){
    var li=document.createElement('li'),a=document.createElement('a');
    a.href=(ES?'/es':'')+x.u;
    var im=document.createElement('img');im.alt='';im.loading='lazy';im.decoding='async';im.width=56;im.height=42;im.referrerPolicy='no-referrer';
    im.onerror=function(){li.remove();if(!ul.children.length)sec.remove()};
    im.src=x.i;
    var sp=document.createElement('span');sp.textContent=x.t+(x.p?' · '+x.p:'');
    a.appendChild(im);a.appendChild(sp);li.appendChild(a);ul.appendChild(li);
  });
  sec.appendChild(ul);
  var clr=document.createElement('button');clr.type='button';clr.className='rh-seen-clr';clr.textContent=T('Clear the list','Borrar la lista');
  clr.setAttribute('aria-label',T('Clear recently viewed rentals (kept in this browser only)','Borrar los alquileres vistos hace poco (solo se guardan en este navegador)'));
  clr.onclick=function(){try{localStorage.removeItem(KEY)}catch(e){}sec.remove()};
  sec.appendChild(clr);
  if(foot&&foot.parentNode&&main.contains(foot))foot.parentNode.insertBefore(sec,foot);else main.appendChild(sec);
}
/* ficha: ← → al piso de antes / después (no mientras escribes ni con el visor de fotos abierto) */
function keys(){
  var pn=document.querySelector('nav.pn');if(!pn)return;
  var as=pn.querySelectorAll('a');if(as.length<2)return;
  var prev=/←/.test(as[0].textContent)?as[0]:null,next=/→/.test(as[as.length-1].textContent)?as[as.length-1]:null;
  if(prev)prev.setAttribute('rel','prev');if(next)next.setAttribute('rel','next');
  document.addEventListener('keydown',function(e){
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    var t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
    if(document.querySelector('.lb.on'))return;
    var a=e.key==='ArrowLeft'?prev:e.key==='ArrowRight'?next:null;
    if(a){e.preventDefault();location.href=a.href}
  });
  var hint=document.createElement('p');hint.className='rh-keys';hint.textContent=T('Tip: the ← → keys move to the previous or next home.','Truco: las flechas ← → del teclado pasan al piso anterior o siguiente.');
  pn.insertAdjacentElement('afterend',hint);
}
/* volver arriba */
function totop(){
  var b=document.createElement('button');b.type='button';b.className='rh-totop';b.hidden=true;
  b.setAttribute('aria-label',T('Back to top','Volver arriba'));b.title=T('Back to top','Volver arriba');b.textContent='↑';
  b.onclick=function(){var r=false;try{r=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}window.scrollTo({top:0,behavior:r?'auto':'smooth'});var h=document.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}};
  document.body.appendChild(b);
  var raf=0;function on(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){b.hidden=!(window.scrollY>window.innerHeight*2.5)})}
  window.addEventListener('scroll',on,{passive:true});on();
}
function go(){try{box()}catch(e){}try{if(flat)keys()}catch(e){}try{totop()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
