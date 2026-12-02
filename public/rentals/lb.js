(function(){var g=document.getElementById('gal');if(!g)return;var a=[].slice.call(g.querySelectorAll('a.g'));if(!a.length)return;
/* 1-dic-2026 errors: a photo the portal refuses to show is hidden (it used to stay as a broken image), the next photo
   takes its place in the grid, and it is left out of the full-screen viewer. If no photo loads, a line sends the
   visitor to the photos on the real advert. */
var es=document.documentElement.lang==='es';
function bad(im){var p=im.parentNode;if(p.classList.contains('bad'))return;var shown=!p.classList.contains('hid');p.classList.add('bad','hid');var k=a.indexOf(p);if(k>-1)a.splice(k,1);
if(shown){var nx=g.querySelector('a.g.hid:not(.bad)');if(nx){nx.classList.remove('hid');return}}
if(!g.querySelector('a.g:not(.hid)')&&!document.getElementById('nophoto')){var cta=document.querySelector('a.cta');var n=document.createElement('p');n.id='nophoto';n.className='note';n.textContent=es?'El portal no deja ver sus fotos fuera de su web. Las tienes en el anuncio real':'The portal does not let its photos show outside its own site. You can see them on the real advert';
if(cta){var l=document.createElement('a');l.href=cta.href;l.target='_blank';l.rel='noopener nofollow';l.textContent=es?': ver fotos':': see the photos';n.appendChild(l)}else n.textContent+='.';g.parentNode.insertBefore(n,g.nextSibling);g.style.display='none';var al=document.getElementById('allph');if(al)al.parentNode.style.display='none'}}
[].forEach.call(g.querySelectorAll('img'),function(im){if(im.complete&&im.naturalWidth===0&&im.getAttribute('src'))bad(im);else im.addEventListener('error',function(){bad(im)})});
var o,im,ct,i=0;
function mk(){o=document.createElement('div');o.className='lb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
o.setAttribute('aria-label',es?'Fotos a pantalla completa':'Photos full size');
o.innerHTML='<button type="button" class="lbx" aria-label="'+(es?'Cerrar las fotos':'Close the photos')+'">×</button><button type="button" class="lbp" aria-label="'+(es?'Foto anterior':'Previous photo')+'">‹</button><img alt=""><button type="button" class="lbn" aria-label="'+(es?'Foto siguiente':'Next photo')+'">›</button><div class="lbc" aria-live="polite"></div>';
document.body.appendChild(o);im=o.querySelector('img');ct=o.querySelector('.lbc');
o.querySelector('.lbx').onclick=cl;o.querySelector('.lbp').onclick=function(e){e.stopPropagation();go(-1)};o.querySelector('.lbn').onclick=function(e){e.stopPropagation();go(1)};
im.onclick=function(e){e.stopPropagation();go(1)};o.onclick=cl;
var x0=null;o.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});o.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>40)go(d<0?1:-1)});
if(a.length<2){o.querySelector('.lbp').style.display='none';o.querySelector('.lbn').style.display='none'}}
function sh(){o.classList.add('ld');var u=a[i].getAttribute('href');var t=new Image();t.onload=function(){if(a[i].getAttribute('href')===u){im.src=u;o.classList.remove('ld')}};t.onerror=function(){im.src=a[i].querySelector('img').src;o.classList.remove('ld')};t.src=u;t.referrerPolicy='no-referrer';im.referrerPolicy='no-referrer';ct.textContent=(i+1)+' / '+a.length;var ta=a[i].querySelector('img');im.alt=ta?ta.alt:'';
var nx=a[(i+1)%a.length];if(nx){var p=new Image();p.referrerPolicy='no-referrer';p.src=nx.getAttribute('href')}}
/* 2-dic-2026 bloque 8 (accesibilidad): al abrir, el foco va al botón de cerrar y no sale del visor con Tab; al cerrar vuelve a la foto o botón desde el que se abrió */
var back=null;
function op(k){if(!o)mk();back=document.activeElement;i=k;o.classList.add('on');document.documentElement.style.overflow='hidden';sh();o.querySelector('.lbx').focus()}
function cl(){o.classList.remove('on');document.documentElement.style.overflow='';if(back&&back.focus){try{back.focus()}catch(e){}}back=null}
function go(d){i=(i+d+a.length)%a.length;sh()}
a.forEach(function(el,k){el.addEventListener('click',function(e){e.preventDefault();op(k)})});
var b=document.getElementById('allph');if(b)b.addEventListener('click',function(){op(0)});
document.addEventListener('keydown',function(e){if(!o||!o.classList.contains('on'))return;if(e.key==='Escape')cl();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);else if(e.key==='Tab'){var f=[].filter.call(o.querySelectorAll('button'),function(x){return x.style.display!=='none'});if(!f.length)return;var k=f.indexOf(document.activeElement);e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
})();
