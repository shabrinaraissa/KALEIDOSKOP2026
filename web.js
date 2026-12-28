{
const $=s=>document.querySelector(s), pages=[...document.querySelectorAll('#lib>.pg')], N=pages.length;
const stage=$('#stage'), book=$('#book'), root=document.documentElement;
const names=JSON.parse($('#names').textContent);
let cur=0, one=false, zoom=false, busy=false, mv=true;
// urutan muncul
for(const p of pages) for(const q of ['.phi','.tile','.jc','.toc>a']) p.querySelectorAll(q).forEach((e,i)=>e.style.setProperty('--i',i));
document.querySelectorAll('.stag').forEach(s=>[...s.children].forEach((e,i)=>e.style.setProperty('--i',i)));
// mobil: dua arah hadap
document.querySelectorAll('.car').forEach(c=>{c.dataset.l=c.style.left;c.dataset.t=c.style.top;const k=/car_(.)/.exec(c.innerHTML)[1];c.dataset.k=k;
  c.innerHTML='<img class="cy" src="img/car_y.png" alt=""><img class="cx" src="img/car_x.png" alt="">';face(c,k)});
function face(c,k){c.querySelector('.cx').style.opacity=k==='x'?1:0;c.querySelector('.cy').style.opacity=k==='y'?1:0}
// halaman yang tampil bersama: [1] [2,3] ... [40]
// di HP, bentangan Championship (hal. 16-17) tampil sebagai satu halaman panjang
const HP=names.indexOf('Championship: pain point'),hp=$('#hp'),tall=i=>one&&i===HP,el=i=>tall(i)?hp:pages[i];
const pair=i=>one?[i]:i===0?[null,0]:i%2?[i,i+1<N?i+1:null]:[i-1,i];
const lead=i=>one?(i===HP+1?HP:i):i===0?0:i%2?i:i-1;
function side(cls,i){const d=document.createElement('div');d.className='side '+cls;if(i!=null)d.append(el(i));return d}
function fit(){const T=!busy&&stage.clientWidth<stage.clientHeight*1.05&&(cur===HP||cur===HP+1);const w=stage.clientWidth,h=stage.clientHeight;const was=one;one=w<h*1.05;const W=one?794:1588,pad=w<700?0:22;
  let s=Math.min((w-pad*2)/W,(h-pad*2)/1123);if(zoom)s=Math.max(s*1.9,Math.min(1.25,w/794));
  if(T)s=Math.min(w-pad*2,560)/794*(zoom?1.5:1);const PH=T?hp.offsetHeight||3600:1123;stage.classList.toggle('tall',T);
  const bw=W*s,bh=PH*s;book.style.width=W+'px';book.style.height=PH+'px';book.style.transform=`scale(${s})`;
  let x=Math.max(0,(w-bw)/2);if(!one&&!zoom&&!busy){if(cur===0)x-=bw/4;if(cur===N-1)x+=bw/4}
  book.style.left=x+'px';book.style.top=Math.max(0,(h-bh)/2)+'px';stage.classList.toggle('z',zoom);book.classList.toggle('one',one);if(was!==one&&!busy)show(cur)}
function show(i){cur=lead(i);const [a,b]=pair(cur);pages.forEach(stop);stop(hp);book.replaceChildren();if(a!=null)book.append(side('L',a));if(b!=null)book.append(side('R',b));fit();
  [a,b].forEach(k=>k!=null&&start(el(k)));ui();warm()}
function ui(){const v=pair(cur).filter(x=>x!=null).map(x=>x+1);if(tall(cur))v.push(HP+2);$('#no').textContent=v.join('–')+' / '+N;$('#prev').disabled=v[0]===1;$('#next').disabled=v.at(-1)===N;try{history.replaceState(null,'','#hal-'+v[0])}catch{}}
function warm(){for(const k of [cur-2,cur-1,cur+2,cur+3])pages[k]?.querySelectorAll('img').forEach(i=>i.decode?.().catch(()=>{}))}
function start(p){p.classList.add('on');if(p===hp)hp.querySelectorAll('.hb').forEach(b=>{b.classList.remove('see');io.observe(b)});if(!mv)return;
  p.querySelectorAll('.art[data-v]').forEach(a=>{const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src='vid/'+a.dataset.v+'.mp4';v.style.cssText='position:absolute;inset:0;opacity:0;object-position:'+a.firstChild.style.objectPosition;
    if(getComputedStyle(a).position==='static')a.style.position='relative';v.addEventListener('playing',()=>v.style.opacity=1,{once:true});a.append(v);v.play().catch(()=>{})});
  p.querySelectorAll('.cnt').forEach(count)}
const io=new IntersectionObserver(q=>q.forEach(x=>{if(x.isIntersecting){x.target.classList.add('see');io.unobserve(x.target)}}),{root:stage,rootMargin:'0px 0px -12% 0px'});
function stop(p){p.classList.remove('on');p.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();v.remove()});
  p.querySelectorAll('.cnt').forEach(e=>{if(e.dataset.f)e.textContent=e.dataset.f})}
function count(e){const f=e.dataset.f??=e.textContent,m=/^(±?)(\d+)(?:,(\d+))?(%?)$/.exec(f);if(!m)return;const d=m[3]?.length||0,to=+(m[2]+'.'+(m[3]||0)),t0=performance.now(),p=e.closest('.pg');
  (function k(t){if(!p.classList.contains('on')){e.textContent=f;return}const u=Math.min(1,Math.max(0,(t-t0)/1300)),q=1-(1-u)**4;e.textContent=u===1?f:m[1]+(to*q).toFixed(d).replace('.',',')+m[4];if(u<1)requestAnimationFrame(k)})(t0)}
function go(i){if(busy)return;i=Math.max(0,Math.min(N-1,i));const to=lead(i);if(to===cur)return;const f=to>cur;
  if(!mv){show(to);stage.scrollTo(0,0);return}
  busy=true;stage.scrollTo(0,0);pages.forEach(stop);stop(hp);const [a,b]=pair(cur),[c,d]=pair(to);book.replaceChildren();fit();
  const done=()=>{busy=false;show(to);stage.scrollTo(0,0)};
  if(one){const o=side('L',a),n=side('L',c);book.append(o,n);const s=f?1:-1;o.animate([{transform:'none'},{transform:`translateX(${-s*30}%)`,opacity:.4}],{duration:380,easing:'ease'});n.animate([{transform:`translateX(${s*100}%)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'}).finished.then(done,done);return}
  const leaf=document.createElement('div');leaf.className='leaf';const fr=document.createElement('div'),bk=document.createElement('div');bk.className='bk';leaf.append(fr,bk);
  if(f){if(a!=null)book.append(side('L',a));if(d!=null)book.append(side('R',d));if(b!=null)fr.append(pages[b]);if(c!=null)bk.append(pages[c])}
  else{if(c!=null)book.append(side('L',c));if(b!=null)book.append(side('R',b));if(d!=null)fr.append(pages[d]);if(a!=null)bk.append(pages[a])}
  book.append(leaf);const A='rotateY(0deg)',B='rotateY(-180deg)';
  leaf.animate([{transform:f?A:B},{transform:f?B:A}],{duration:820,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'}).finished.then(done,done)}
const next=()=>go(cur+(one?(tall(cur)?2:1):cur===0?1:2)),prev=()=>go(cur-1);
$('#next').onclick=next;$('#prev').onclick=prev;
addEventListener('keydown',e=>{if(document.querySelector('.lb')){if(e.key==='Escape')document.querySelector('.lb').remove();return}if(!$('#menu').hidden){if(e.key==='Escape')$('#menu').hidden=true;return}
  if(e.key==='ArrowRight'||e.key==='PageDown')next();else if(e.key==='ArrowLeft'||e.key==='PageUp')prev();else if(e.key==='Home')go(0);else if(e.key==='End')go(N-1)});
let sx=null,sy;stage.addEventListener('touchstart',e=>{sx=e.touches.length===1?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchend',e=>{if(sx==null||zoom)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4)dx<0?next():prev()},{passive:true});
const tog=()=>{root.classList.toggle('mv',mv);$('#anim').textContent=mv?'Animasi: hidup':'Animasi: mati';$('#anim').setAttribute('aria-pressed',mv)};
$('#anim').onclick=()=>{mv=!mv;tog();show(cur)};
$('#zoom').onclick=()=>{zoom=!zoom;$('#zoom').textContent=zoom?'Perkecil':'Perbesar';fit()};
$('#toc').onclick=()=>{$('#menu').hidden=false;$('#menu .x').focus()};$('#menu .x').onclick=()=>$('#menu').hidden=true;
names.forEach((n,i)=>{const b=document.createElement('button'),im=document.createElement('i');im.style.backgroundPosition=`${i%8/7*100}% ${(i>>3)/4*100}%`;b.append(im,`${i+1}. ${n}`);b.onclick=()=>{$('#menu').hidden=true;go(i)};$('#mg').append(b)});
// mobil di peta perjalanan: melaju menyambung ke halaman sebelah
const road=x=>{const u=((x%794)+794)%794;return 760-(u<397?u:794-u)*.5774};
(function drive(t){requestAnimationFrame(drive);if(!mv||busy)return;const v=[...book.querySelectorAll('.on .car')];if(!v.length)return;const W=794*v.length+130,X=(t/1000*150)%W-65;
  v.forEach((c,i)=>{const x=X-794*i;c.style.left=x+'px';c.style.top=road(x)-1+'px';face(c,((x%794)+794)%794<397?'y':'x')})})(0);
// foto diperbesar
function light(src,cap){const l=document.createElement('div');l.className='lb';const f=document.createElement('div'),i=new Image;i.src=src;i.alt=cap||'';f.append(i);if(cap){const p=document.createElement('p');p.textContent=cap;f.append(p)}l.append(f);l.onclick=()=>l.remove();document.body.append(l)}
book.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a)return go(a.dataset.go-1);const p=e.target.closest('.phi');if(p)light(p.firstChild.src,p.parentNode.querySelector('figcaption')?.textContent)});
// slot foto: isi foto/slot.json dengan {"nama-slot":"nama-file.jpg"}, file fotonya di folder foto/
let mt;const say=s=>{$('#msg').textContent=s;clearTimeout(mt);mt=setTimeout(()=>$('#msg').textContent='',3000)};
const slots=new Map;pages.forEach(p=>p.querySelectorAll('.slot').forEach(s=>slots.set(s.dataset.key,s)));
slots.forEach(s=>{const cap=s.querySelector('span').textContent;s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label',cap);
  s.onclick=()=>{const i=s.querySelector('img.fill');i?light(i.src,i.alt):say('Foto menyusul: '+cap)};
  s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();s.onclick()}}});
fetch('foto/slot.json').then(r=>r.json()).then(m=>{for(const [k,f] of Object.entries(m)){const s=slots.get(k);if(!s||!f)continue;
  const i=new Image;i.className='fill';i.alt=s.querySelector('span').textContent;i.onload=()=>{s.append(i);s.classList.add('full')};i.src='foto/'+encodeURIComponent(f)}}).catch(()=>{});
addEventListener('resize',fit);tog();const h=/^#hal-(\d+)$/.exec(location.hash);one=stage.clientWidth<stage.clientHeight*1.05;show(h?Math.min(N,+h[1])-1:0);
document.fonts?.ready.then(fit);
}
