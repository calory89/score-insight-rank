(function(){var g=document.getElementById('gal');if(!g)return;var a=[].slice.call(g.querySelectorAll('a.g'));if(!a.length)return;
[].forEach.call(g.querySelectorAll('img'),function(im){im.addEventListener('error',function(){var p=im.parentNode;p.classList.add('bad')})});
var o,im,ct,i=0;
function mk(){o=document.createElement('div');o.className='lb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
o.innerHTML='<button class="lbx" aria-label="Close">×</button><button class="lbp" aria-label="Previous">‹</button><img alt=""><button class="lbn" aria-label="Next">›</button><div class="lbc"></div>';
document.body.appendChild(o);im=o.querySelector('img');ct=o.querySelector('.lbc');
o.querySelector('.lbx').onclick=cl;o.querySelector('.lbp').onclick=function(e){e.stopPropagation();go(-1)};o.querySelector('.lbn').onclick=function(e){e.stopPropagation();go(1)};
im.onclick=function(e){e.stopPropagation();go(1)};o.onclick=cl;
var x0=null;o.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});o.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>40)go(d<0?1:-1)});
if(a.length<2){o.querySelector('.lbp').style.display='none';o.querySelector('.lbn').style.display='none'}}
function sh(){o.classList.add('ld');var u=a[i].getAttribute('href');var t=new Image();t.onload=function(){if(a[i].getAttribute('href')===u){im.src=u;o.classList.remove('ld')}};t.onerror=function(){im.src=a[i].querySelector('img').src;o.classList.remove('ld')};t.src=u;t.referrerPolicy='no-referrer';im.referrerPolicy='no-referrer';ct.textContent=(i+1)+' / '+a.length;
var nx=a[(i+1)%a.length];if(nx){var p=new Image();p.referrerPolicy='no-referrer';p.src=nx.getAttribute('href')}}
function op(k){if(!o)mk();i=k;o.classList.add('on');document.documentElement.style.overflow='hidden';sh()}
function cl(){o.classList.remove('on');document.documentElement.style.overflow=''}
function go(d){i=(i+d+a.length)%a.length;sh()}
a.forEach(function(el,k){el.addEventListener('click',function(e){e.preventDefault();op(k)})});
var b=document.getElementById('allph');if(b)b.addEventListener('click',function(){op(0)});
document.addEventListener('keydown',function(e){if(!o||!o.classList.contains('on'))return;if(e.key==='Escape')cl();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)});
})();
