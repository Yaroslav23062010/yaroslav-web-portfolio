import {installStepGestures} from './step-gestures.js?v=flow-smooth1';
import {serviceMotion} from './service-motion.js?v=mobile-steps3';

import './sky.js';
import {createStage} from './stages.js?v=flow-smooth1';
import {installFlight} from './flight.js';
let flight,stepControls;
import {projects} from './projects.js?v=flow-smooth1';
import {setupContact} from './contact.js';
const $=id=>document.getElementById(id),header=document.querySelector('header'),dialog=$('detail');
history.scrollRestoration='manual';
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let motion,previous,position=0,afterClose=null;
const base='media/';
const game='<img src="assets/gem.svg" alt="Графическая обложка Gem Jump">';
function createCard(project,i){
 const {name,id,tag}=project,featured=i<6;
 const el=document.createElement('button');
 el.id='card-'+id;el.className='card';el.dataset.view=id;
 el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-label','О проекте «'+name+'»');
 el.innerHTML='<span class="art">'+(id==='game'?game:'<img alt="" '+(featured?'':'loading="lazy"')+' src="'+base+id+'.jpg">')+'</span><span class="name">'+name+'</span>'+(i<9?'':'<span class="tag">'+tag+'</span>');
 $(i<9?'projects':'more').append(el);
 const poster=el.querySelector('img'),art=el.querySelector('.art'),label=el.querySelector('.name');
 if(id==='game')return;
 function makeClip(suffix){
   const v=document.createElement('video');
   v.muted=v.playsInline=true;v.preload='none';
   v.setAttribute('aria-hidden','true');v.className='clip';v.poster=poster.src;
   v.addEventListener('error',()=>v.hidden=true);
   v.src=base+id+suffix+'.mp4';art.append(v);return v
 }
 const video=featured?makeClip('-intro-hd'):null;
 let demo,hover=false,wanted=false;
 let frameReady=false;
 if(video){
  function decoded(){
   if(video.readyState>=2&&video.currentTime>.08){frameReady=true;if(wanted)video.style.opacity='1';return}
   if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(decoded)
  }
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(decoded);
  else video.addEventListener('timeupdate',decoded)
 }
 const play=v=>{if(v.paused&&!v.error)v.play().catch(()=>v.hidden=!!v.error)};
 function run(value){
   if(!featured)return;
   const next=value&&!video.ended&&!hover&&!dialog.open&&!document.hidden&&!reduce.matches;
   if(!next)video.style.opacity='0';if(wanted===next)return;wanted=next;
   if(next){video.style.opacity=frameReady?'1':'0';play(video)}else video.pause()
 }
 function demoOn(){
   if(reduce.matches||dialog.open||document.hidden||hover)return;
   hover=true;run(false);
   if(!demo){demo=makeClip('');demo.className='demo';demo.addEventListener('playing',()=>{if(hover)demo.classList.add('playing')})}
   play(demo)
 }
 function off(){
   if(!hover)return;hover=false;
   if(demo){demo.classList.remove('playing');demo.pause();demo.currentTime=0}
   motion?.sync()
 }
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')demoOn()});
 el.addEventListener('pointerleave',off);
 el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))demoOn()});
 el.addEventListener('blur',off);
 el.addEventListener('pointermove',e=>{
   if(i>=9||e.pointerType!=='mouse')return;
   const b=el.getBoundingClientRect();
   label.style.setProperty('--x',Math.min(b.width-label.offsetWidth-6,e.clientX-b.left+12)+'px');
   label.style.setProperty('--y',Math.min(b.height-label.offsetHeight-6,e.clientY-b.top+12)+'px')
 });
 return {el,video,poster,run,off}
}
const order=[0,1,2,3,4,5,8,6,9];
const cards=order.map((n,i)=>createCard(projects[n],i)).filter(Boolean);
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)cards.find(c=>c.el===e.target)?.off()}));
cards.forEach(c=>observer.observe(c.el));
function stop(){cards.forEach(c=>{c.off();c.run(false)})}
function playDetailVideo(){
 const video=$('inside').querySelector('video');
 if(!video||!dialog.open||document.hidden||reduce.matches||closingDetail)return;
 video.muted=video.defaultMuted=true;
 video.play().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stop();$('inside').querySelector('video')?.pause()}
 else if(dialog.open)playDetailVideo()
});
function toggleMenu(open){
 $('navigation').classList.toggle('open',open);$('menu').ariaExpanded=String(open);$('menu').textContent=open?'Закрыть':'Меню'
}
$('menu').onclick=()=>toggleMenu(!$('navigation').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&$('navigation').classList.contains('open')){toggleMenu(false);$('menu').focus()}});
function updateBar(){header.classList.toggle('home',scrollY<=3)}
addEventListener('scroll',updateBar,{passive:true});
function navigate(id,focus=true){
 stepControls?.release();
 flight?.cancel();
 motion?.finishIntro();
 toggleMenu(false);
 if(id==='projects'&&motion){scrollTo(0,0);motion.sync();if(focus)requestAnimationFrame(()=>$('projects').focus({preventScroll:true}));return}
 const el=$(id);if(!el)return;
 stepControls?.reset(id);
 el.scrollIntoView({block:'start',behavior:(id==='contact'&&scrollY>=$('launch').offsetTop-4&&!reduce.matches)?'smooth':'instant'});motion?.sync(true);
 if(focus){el.tabIndex=-1;el.focus({preventScroll:true})}
}
function remember(){history.replaceState({...history.state,offset:scrollY},'',location.href)}
function goto(id){remember();history.pushState({},'','#'+id);navigate(id)}
function reveal(id,origin,fromLink=false){
 const n=projects.findIndex(p=>p.id===id);if(n<0)return;
 const p=projects[n];
 if(!fromLink){remember();history.pushState({detail:id,returnUrl:location.href},'','#card-'+id)}
 previous=origin||$('card-'+id);position=scrollY;
 stop();$('counter').textContent=p.tag;
 const media=id==='game'?game:`<video class="project-demo" playsinline muted loop disablepictureinpicture disableremoteplayback ${reduce.matches?'':'autoplay'} poster="media/${id}.jpg" src="media/${id}.mp4" aria-label="Демонстрация сайта ${p.name}"></video><figure><img loading="lazy" src="media/${id}-m.jpg" alt="Мобильная версия проекта ${p.name}"></figure>`;
 $('inside').innerHTML=`<h2 id="title">${p.name}</h2><p class="lead">${p.summary}</p>
 <div class="actions"><a class="pill" href="${p.url}" target="_blank" rel="noopener noreferrer">${id==='game'?'Открыть в Telegram':'Открыть сайт'}</a><button class="pill secondary" data-inquire="${id}">Хочу похожий проект</button></div>
 <div class="show">${media}</div>
 <div class="explain"><div><h3>Задача</h3><p>${p.task}</p></div><div><h3>Решение</h3><p>${p.done}</p></div></div>
 ${p.note?'<p class="note">'+p.note+'</p>':''}`;
 const video=$('inside').querySelector('video');
 if(video){
  video.muted=video.defaultMuted=true;
  video.addEventListener('loadeddata',playDetailVideo,{once:true});
  video.addEventListener('pause',playDetailVideo);
 }
 dialog.showModal();dialog.scrollTop=0;motion?.sync();
 playDetailVideo();
 if(!reduce.matches&&origin){
  const r=origin.getBoundingClientRect();
  dialog.animate([{clipPath:'inset('+[r.top,innerWidth-r.right,innerHeight-r.bottom,r.left].map(v=>Math.max(0,v)+'px').join(' ')+' round 16px)'},{clipPath:'inset(0 round 0)'}],{duration:380,easing:'cubic-bezier(.22,.8,.2,1)'})
 }
}
let closingDetail=false;
async function finishClose(){
 if(closingDetail||!dialog.open)return;
 closingDetail=true;
 const activeVideo=$('inside').querySelector('video');
 activeVideo?.pause();
 try{
  if(document.fullscreenElement&&dialog.contains(document.fullscreenElement)){
   await document.exitFullscreen()
  }
  if(activeVideo?.webkitDisplayingFullscreen){
   await new Promise(resolve=>{
    activeVideo.addEventListener('webkitendfullscreen',resolve,{once:true});
    activeVideo.webkitExitFullscreen();
    setTimeout(resolve,500)
   })
  }
 }catch{}
 dialog.getAnimations().forEach(animation=>animation.cancel());
 dialog.close();$('inside').replaceChildren();scrollTo(0,position);motion?.sync(true);
 const restore=previous,y=position,fn=afterClose;
 afterClose=null;closingDetail=false;
 requestAnimationFrame(()=>{
   if(dialog.open)return;
   scrollTo(0,y);motion?.sync(true);
   requestAnimationFrame(()=>{
     if(dialog.open)return;
     if(fn)fn();else if(restore?.matches(':focus-visible'))restore.focus({preventScroll:true});else restore?.blur()
   })
 })
}
function close(){
 if(!dialog.open||closingDetail)return;
 // Restore the portfolio directly, including inside in-app and mobile browsers.
 const destination=history.state?.returnUrl||((previous?.closest('#more'))?'#others':'#projects');
 history.replaceState({offset:position},'',destination);
 finishClose()
}
dialog.addEventListener('pointerup',playDetailVideo,{passive:true});
$('close').onclick=close;
dialog.oncancel=e=>{e.preventDefault();close()};
const offers=[
 ['Лендинг','kvartira','Соберу страницу для одной услуги или продукта. Подготовлю структуру, адаптирую дизайн под телефон и подключу форму заявки.','До 4 блоков',15300,4,'До 8 блоков',25500,7],
 ['Многостраничный сайт','forma','Разделю услуги, примеры работ и контакты по страницам. Настрою навигацию и формы обратной связи.','До 5 страниц',20200,12,'До 10 страниц',35500,20],
 ['Сайт с онлайн-записью','barber','Покажу услуги, цены и специалистов. Подключу готовый сервис записи, чтобы клиент мог выбрать время.','Один специалист',22300,9,'Команда',35200,15],
 ['Интернет-магазин','polotno','Соберу каталог, карточки товаров и корзину. В расширенный вариант входят фильтры и подключение онлайн-оплаты.','До 20 товаров',30500,12,'До 100 товаров',45300,20],
 ['Telegram-бот','tarelke','Настрою сбор заявок и уведомления. Для расширенного варианта добавлю передачу данных в CRM.','Бот для заявок',10200,5,'Интеграция с CRM',20500,10],
 ['Telegram Mini App','game','Разработаю приложение внутри Telegram. Базовая версия включает интерфейс и форму, расширенная — личный кабинет и хранение данных.','Базовая версия',20300,10,'С кабинетом',30200,25],
 ['Веб-приложение','personal-system','Спроектирую рабочие экраны и логику сервиса. Во второй вариант входят регистрация и синхронизация данных.','Локальная версия',25500,15,'С сервером',40300,28],
 ['3D-презентация','husqvarna','Подготовлю интерактивный просмотр вашей готовой модели. В расширенной версии покажу отдельные детали и анимацию сборки.','Обзор модели',10200,10,'С анимацией',20500,18]
];
const illustrate=serviceMotion(document.querySelector('.service-stage'),reduce);
const types=$('types');
function pick(i){
 const [name,id,desc,...rates]=offers[i];
 [...types.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const price=j=>`<div class="rate"><span>${rates[j]}</span><strong>от ${rates[j+1].toLocaleString('ru-RU')} <span class="currency">₽</span></strong><small>от ${rates[j+2]} раб. дн.</small></div>`;
 $('quote').innerHTML=`<p>${desc}</p>${price(0)}${price(3)}<p class="terms">Предварительная оценка. Сроки считаю с момента получения материалов. Хостинг и платные сервисы оплачиваются отдельно.</p><div class="quote-links"><button class="pill">Обсудить проект</button><a class="pill" href="#process">К процессу</a></div>`;
 $('quote').querySelector('button').onclick=()=>{if(!$('project-reference').hidden)$('clear-reference').click();document.querySelectorAll('[data-brief]').forEach(b=>{if(b.dataset.brief===name)b.click()});goto('contact')};
}
document.querySelector('.brief-options').innerHTML=[...offers.map(o=>o[0]),'Сайт-портфолио','Редизайн сайта','Своя идея'].map(t=>'<button data-brief="'+t+'">'+t+'</button>').join('');
offers.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(services,i);types.append(b)});
pick(0);
const about=$('about'),services=$('services'),quote=$('quote');
const ease='cubic-bezier(.22,.78,.23,1)';
function animate(node,frames,duration,delay=0){
 if(reduce.matches)return;
 node.getAnimations().forEach(a=>a.cancel());
 node.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
}
function rise(node,delay=0){animate(node,[{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}],540,delay)}
function present(){
 if(reduce.matches)return;
  rise(services.querySelector('h2'));
  [...types.children].forEach((b,i)=>rise(b,65+i*48));
  showRate(1);
}
let current=0;
function showRate(dir){
 illustrate(current,dir);
 quote.querySelectorAll('p,.rate span,.rate small').forEach(n=>animate(n,[{opacity:0,translate:'0 '+dir*19+'px',filter:'blur(4px)'},{opacity:1,translate:'0 0',filter:'none'}],475));
 quote.querySelectorAll('.rate strong').forEach(n=>animate(n,[
  {opacity:0,translate:'0 '+dir*12+'px'},
  {opacity:1,translate:'0 0'}
 ],620));
}
function marker(){
 const b=types.children[current];
 types.style.setProperty('--spot',b.offsetTop+b.offsetHeight/2-6+'px');
}
function change(i){
 const dir=i>=current?1:-1;current=i;marker();
 if(innerWidth<=900)types.scrollTo({left:types.children[i].offsetLeft-15,behavior:reduce.matches?'instant':'smooth'});
 showRate(dir)
}
const nameTitle=about.querySelector('.bio-photo + div h2');
const nameText=nameTitle.textContent;
nameTitle.setAttribute('aria-label',nameText);
nameTitle.replaceChildren(...Array.from(nameText.split(' до ').map((part,i)=>i?'до '+part:part),letter=>{
 const span=document.createElement('span');
 span.textContent=letter;
 span.setAttribute('aria-hidden','true');
 return span
}));
const observerSections=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting)present(e.target)}),{rootMargin:'0px 0px -22% 0px'});

observerSections.observe(services.firstElementChild);
addEventListener('resize',marker);document.fonts.ready.then(marker);marker();
reduce.addEventListener('change',()=>{if(reduce.matches)[about,services].forEach(s=>s.getAnimations({subtree:true}).forEach(a=>a.cancel()))});


setupContact(projects,()=>{if(!dialog.open){goto('contact');return}afterClose=()=>goto('contact');close()});
document.addEventListener('click',e=>{
 if(!header.contains(e.target))toggleMenu(false);
 const card=e.target.closest('[data-view]');if(card){reveal(card.dataset.view,card);return}
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.ctrlKey&&!e.metaKey){e.preventDefault();goto(a.hash.slice(1))}
});
function route(){
 motion?.finishIntro();
 const id=location.hash.slice(1);
 if(dialog.open){finishClose();return}
 if(id.startsWith('card-')&&$(id)){
   if($('projects').contains($(id)))navigate('projects',false);
   else $(id).scrollIntoView({block:'center'});
   reveal(id.slice(5),null,true)
 }else if(history.state?.offset!=null){scrollTo(0,history.state.offset);motion?.sync(true)}
 else if(id)navigate(id,false);
 else scrollTo(0,0);
}
addEventListener('popstate',route);
function fallback(){document.body.classList.remove("boot");motion?.dispose();motion=null;stop();updateBar()}
async function init(){
 if(!reduce.matches){
   try{const lib=await import('./ribbon.js?v=ready-frames1');motion=lib.ribbon(cards.slice(0,6),fallback)}
   catch(e){console.warn('Сетка без WebGL',e.message);fallback()}
 }
 document.body.classList.remove('boot');
 updateBar();route();
 if(!location.hash && scrollY===0)motion?.start()
}
reduce.addEventListener('change',()=>{const shown=document.body.classList.contains('ready');fallback();if(!reduce.matches)init();else if(shown)navigate('projects')});
init();



const processSection=$('process'),frames=processSection.querySelector('.frames');
const chapters=[
 ['Созвон','Обсуждение проекта','На первой встрече определим цели сайта, целевую аудиторию и основные действия посетителей. Обсудим ваши пожелания и примеры сайтов.'],
 ['План','План работ','Подготовлю структуру сайта и перечень функций. До начала работ согласуем стоимость, сроки и даты промежуточных показов.'],
 ['Дизайн','Дизайн сайта','Представлю макеты основных страниц для компьютера и телефона. Вместе проверим путь посетителя от выбора услуги до отправки заявки.'],
 ['Разработка','Разработка сайта','Сверстаю страницы, настрою анимацию и подключу согласованные сервисы. Проверю формы и навигацию на разных экранах.'],
 ['Запуск','Публикация сайта','После вашего утверждения размещу сайт на домене, проверю его работу и передам вам доступы для управления сайтом.']
];
let chapter=-1;
const art=createStage(frames,reduce);
chapters.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;
 b.onclick=()=>{if(i===4&&chapter===4)flight.start();else choose(processSection,i)};
 $('steps').append(b);
});
flight=installFlight(processSection,frames,reduce,art);
function selectStage(section,index,forward=true){
 if(section===services){
   if(current!==index){pick(index);change(index);stepControls?.refresh()}
   return
 }
 if(chapter===index)return;
 const dir=index>chapter?1:-1;
 chapter=index;flight.select(index,forward);
 art.select(index);
 [...$('steps').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 const [,title,text]=chapters[index];
 $('chapter').innerHTML='<h3>'+title+'</h3><p>'+text+'</p>';
 stepControls?.refresh();
 [...$('chapter').children].forEach((node,j)=>animate(node,[{opacity:0,translate:dir*56+'px 0',filter:'blur(5px)'},{opacity:1,translate:'0 0',filter:'none'}],610,j*85));
}
const tracks=[services,processSection];
stepControls=installStepGestures(tracks,header,reduce,s=>s===services?current:chapter,choose,s=>{if(s===processSection)flight.start();else choose(processSection,0)});
function choose(section,i,forward=true,align=true){
 if(align&&section.stepSize)scrollTo(0,section.offsetTop-header.offsetHeight+i*section.stepSize);
 selectStage(section,i,forward)
}
let measuredTrackWidth=0,measuredTrackHeight=0;
function measureTracks(force=false){
 const coarse=matchMedia('(pointer:coarse)').matches;
 // Browser chrome changing height is not a new service or process step.
 if(!force&&coarse&&measuredTrackWidth===innerWidth)return;
 if(measuredTrackWidth!==innerWidth)measuredTrackHeight=innerHeight;
 measuredTrackWidth=innerWidth;
 const trackHeight=coarse?measuredTrackHeight:innerHeight;
 for(const s of tracks){
  s.count=s===services?offers.length:chapters.length;
  const room=trackHeight-header.offsetHeight;
  s.stepSize=!reduce.matches&&room>=s.firstElementChild.scrollHeight-2?Math.max(180,Math.round(trackHeight*(s===services?.34:.52))):0;
  s.style.setProperty('--travel',(s.count-1+(s===processSection?.45:0))*s.stepSize+'px')
 }
 stepControls?.refresh()
}
selectStage(processSection,0);
addEventListener('resize',()=>measureTracks());
reduce.addEventListener('change',()=>measureTracks(true));
document.fonts.ready.then(()=>measureTracks(true));
measureTracks(true);
