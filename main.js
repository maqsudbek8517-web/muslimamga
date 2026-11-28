(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var audio=$('#audio'),player=$('#player'),prompt_=$('#musicPrompt');
var started=false;

/* ---- Shirin gaplar (osongina tahrirlash mumkin) ---- */
var SWEET=[
"Muslima, sen xonaga kirsang, kayfiyatim o'zgarib qoladi.",
"Sening ovozingni eshitish — kunimning eng yoqimli lahzalaridan biri.",
"Sening tabassuming kunimga yorug'lik olib keladi.",
"Sen yonimda bo'lganingda o'zimni xotirjam his qilaman.",
"Muslima, sening mehringni har kuni qadrlayman.",
"Sen bilan gaplashish hech qachon zerikarli emas.",
"G'amxo'rliging menga doim kuch beradi.",
"Muslima, sen borligingning o'zi allaqachon katta sovg'a.",
"Sen meni o'zimning yaxshi tomonlarimni ko'rishga o'rgatasan.",
"Hayotimda sen borligingdan juda xursandman."
];
var si=-1;

/* ---- Effektlar: yuraklar, gulbarglar, yaltiroq zarralar ---- */
var fx=$('#fx');
function rnd(a,b){return a+Math.random()*(b-a)}
function make(cls,n,fn){for(var i=0;i<n;i++){var e=document.createElement('div');e.className=cls;fn(e);fx.appendChild(e)}}
var small=innerWidth<500;
make('h',small?9:15,function(e){e.textContent=['❤','💗','💖'][Math.floor(rnd(0,3))];e.style.left=rnd(0,95)+'%';e.style.fontSize=rnd(14,30)+'px';e.style.animationDuration=rnd(9,18)+'s';e.style.animationDelay=-rnd(0,18)+'s';e.style.color='#ff5c86'});
make('pt',small?8:14,function(e){e.style.left=rnd(0,95)+'%';e.style.animationDuration=rnd(10,20)+'s';e.style.animationDelay=-rnd(0,20)+'s'});
make('sp',small?14:26,function(e){e.style.left=rnd(0,100)+'%';e.style.top=rnd(0,100)+'%';e.style.animationDuration=rnd(2,5)+'s';e.style.animationDelay=-rnd(0,5)+'s'});

function burst(x,y){
 for(var i=0;i<22;i++){
  var e=document.createElement('div');
  e.textContent=i%3?'🌹':'💖';
  e.style.cssText='position:fixed;z-index:30;pointer-events:none;left:'+x+'px;top:'+y+'px;font-size:'+rnd(14,26)+'px;transition:transform 1.8s cubic-bezier(.2,.8,.3,1),opacity 1.8s';
  document.body.appendChild(e);
  (function(e){requestAnimationFrame(function(){requestAnimationFrame(function(){
    e.style.transform='translate('+rnd(-150,150)+'px,'+rnd(-260,-40)+'px) rotate('+rnd(-200,200)+'deg)';e.style.opacity='0'})});
   setTimeout(function(){e.remove()},1900)})(e);
 }
}

/* ---- Vizualizator ---- */
var viz=$('#viz');
for(var i=0;i<26;i++){var b=document.createElement('i');b.style.animationDuration=rnd(.4,1.1)+'s';b.style.animationDelay=-rnd(0,1)+'s';viz.appendChild(b)}

/* ---- Musiqa ---- */
function fmt(t){if(!isFinite(t))return'0:00';var m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+(s<10?'0':'')+s}
var playBtn=$('#play'),seek=$('#seek');
audio.volume=.7;
audio.addEventListener('play',function(){player.classList.add('playing');playBtn.textContent='❚❚'});
audio.addEventListener('pause',function(){player.classList.remove('playing');playBtn.textContent='▶'});
audio.addEventListener('loadedmetadata',function(){$('#dur').textContent=fmt(audio.duration)});
audio.addEventListener('timeupdate',function(){$('#cur').textContent=fmt(audio.currentTime);if(audio.duration)seek.value=audio.currentTime/audio.duration*100});
seek.addEventListener('input',function(){if(audio.duration)audio.currentTime=seek.value/100*audio.duration});
$('#vol').addEventListener('input',function(e){audio.volume=e.target.value;audio.muted=false});
playBtn.addEventListener('click',function(e){e.stopPropagation();audio.paused?startMusic():audio.pause()});

function startMusic(){
 audio.muted=false;
 var p=audio.play();
 if(p&&p.then)p.then(function(){started=true;prompt_.hidden=true}).catch(function(){prompt_.hidden=false});
}
// sahifa ochilganda avtomatik urinish
var ap=audio.play();
if(ap&&ap.then)ap.then(function(){started=true}).catch(function(){
 // brauzer to'sdi: ovozsiz urinib ko'ramiz, so'ng birinchi bosishda ovozni yoqamiz
 audio.muted=true;
 audio.play().catch(function(){});
 prompt_.hidden=false;
});
prompt_.addEventListener('click',function(e){e.stopPropagation();startMusic()});
['pointerdown','touchstart','keydown'].forEach(function(ev){
 addEventListener(ev,function f(){ if(!started||audio.muted){ startMusic()} removeEventListener(ev,f)},{passive:true});
});

/* ---- Kirish -> asosiy ---- */
$('#openBtn').addEventListener('click',function(e){
 startMusic();
 $('#intro').classList.add('out');
 burst(e.clientX,e.clientY);
 setTimeout(function(){
  document.body.classList.remove('locked');
  var m=$('#main');m.hidden=false;player.hidden=false;
  requestAnimationFrame(function(){m.classList.add('show')});
  $('#intro').style.display='none';
  scrollTo(0,0);watch();
 },1200);
});

/* ---- Sekin paydo bo'lish ---- */
var io;
function watch(){
 if(io)io.disconnect();
 io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.25});
 document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
}

/* ---- Sovg'a qutisi ---- */
var box=$('#giftBox');
box.addEventListener('click',function(e){
 if(box.classList.contains('open'))return;
 box.classList.add('open');$('#giftMsg').classList.add('show');
 var r=box.getBoundingClientRect();burst(r.left+r.width/2,r.top+30);
 setTimeout(function(){burst(r.left+r.width/2,r.top+30)},500);
 setTimeout(function(){$('#giftMsg').scrollIntoView({behavior:'smooth',block:'center'})},900);
});
$('#sweetBtn').addEventListener('click',function(e){
 var n;do{n=Math.floor(Math.random()*SWEET.length)}while(n===si&&SWEET.length>1);si=n;
 var s=$('#sweet');s.style.animation='none';void s.offsetWidth;s.style.animation='';
 s.textContent=SWEET[n];burst(e.clientX,e.clientY);
});

/* ---- Qayta boshlash ---- */
$('#restart').addEventListener('click',function(){
 var m=$('#main');m.classList.remove('show');
 setTimeout(function(){
  m.hidden=true;player.hidden=true;
  document.querySelectorAll('.rv').forEach(function(el){el.classList.remove('in')});
  box.classList.remove('open');$('#giftMsg').classList.remove('show');$('#sweet').textContent='';si=-1;
  var i=$('#intro');i.style.display='';i.classList.remove('out');
  i.querySelectorAll('.i-name,.i-text,.i-btn').forEach(function(el){el.style.animation='none';void el.offsetWidth;el.style.animation=''});
  document.body.classList.add('locked');scrollTo(0,0);
  if(audio.paused)startMusic();
 },900);
});
})();
