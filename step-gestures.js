export function installStepGestures(tracks,header,reduce,getIndex,choose,afterLast){
 let busyUntil=0,lastWheel=0,wheelConsumed=false,wheelDirection=0,navigationUntil=0;
 let touch=null,crossing=false,crossFrame=0;
 const navs=new Map();
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const stamp=()=>performance.now();
 for(const section of tracks){
  const nav=document.createElement('div');nav.className='step-navigation';
  nav.setAttribute('aria-label',section.id==='services'?'Переключение услуг':'Переключение этапов');
  const prev=document.createElement('button'),count=document.createElement('span'),next=document.createElement('button');
  prev.type=next.type='button';prev.textContent='Назад';next.textContent='Далее';
  count.className='step-count';count.setAttribute('aria-live','polite');count.setAttribute('aria-atomic','true');
  nav.append(prev,count,next);
  (section.id==='services'?section.firstElementChild.firstElementChild:section.firstElementChild).append(nav);
  navs.set(section,{prev,count,next});
  prev.onclick=()=>buttonStep(section,-1);next.onclick=()=>buttonStep(section,1);
 }
 function refresh(){
  for(const s of tracks){
   const i=Math.max(0,getIndex(s)),n=s.count||(s.id==='services'?8:5),ui=navs.get(s);
   ui.prev.disabled=i===0&&s===tracks[0];
   ui.prev.textContent=i===0&&s===tracks[1]?'К услугам':'Назад';
   ui.count.textContent=(i+1)+' из '+n;
   ui.next.textContent=i===n-1?(s.id==='process'?'Запустить':'К процессу'):'Далее';
  }
 }
 function cancelCross(){
  cancelAnimationFrame(crossFrame);crossFrame=0;crossing=false
 }
 function animateTo(target,settled){
  cancelCross();
  const from=scrollY,getTarget=typeof target==='function'?target:()=>target;
  if(reduce.matches){scrollTo(0,getTarget());settled?.();return}
  crossing=true;busyUntil=Infinity;
  let elapsed=0,last=stamp();
  const duration=clamp(560+Math.abs(getTarget()-from)*.27,650,960);
  function tick(now){
   elapsed+=Math.min(32,now-last);last=now;
   const t=clamp(elapsed/duration,0,1),e=t*t*(3-2*t);
   scrollTo(0,from+(getTarget()-from)*e);
   if(t<1)crossFrame=requestAnimationFrame(tick);
   else{crossFrame=0;crossing=false;busyUntil=stamp()+180;settled?.()}
  }
  crossFrame=requestAnimationFrame(tick)
 }
 function crossTo(s,index,forward){
  choose(s,index,forward,false);refresh();
  animateTo(()=>s.offsetTop-header.offsetHeight+(s.stepSize||0)*index)
 }
 function leave(s,d){
  if(s===tracks[0]&&d>0){crossTo(tracks[1],0,true);return}
  if(s===tracks[1]&&d<0){crossTo(tracks[0],tracks[0].count-1,false);return}
  if(s===tracks[1]&&d>0){busyUntil=stamp()+1250;afterLast(s);return}
  animateTo(s.offsetTop-header.offsetHeight-Math.min(innerHeight*.55,340))
 }
 function buttonStep(s,d){
  if(stamp()<busyUntil)return;
  const i=getIndex(s),n=s.count;
  if(i+d>=0&&i+d<n){busyUntil=stamp()+(reduce.matches?120:1250);choose(s,i+d,d>0)}
  else leave(s,d);
  refresh()
 }
 function locate(delta){
  const y=scrollY,target=y+delta;
  for(const s of (delta>0?tracks:[...tracks].reverse())){
   if(!s.stepSize)continue;
   const start=s.offsetTop-header.offsetHeight,end=start+(s.count-1)*s.stepSize;
   if(y>=start-3&&y<=end+3)return {s,start,end,inside:true};
   if(delta>0&&y<start&&target>=start)return {s,start,end,inside:false};
   if(delta<0&&y>end&&target<=end)return {s,start,end,inside:false};
  }
  return null
 }
 function canHandle(event){
  return !document.hidden&&!document.querySelector('dialog[open]')&&!document.querySelector('.intro-lock')&&
   !event.ctrlKey&&!event.metaKey&&!event.target.closest('dialog,input,textarea,select');
 }
 function act(found,d){
  const {s,start,end,inside}=found,now=stamp();
  if(now<busyUntil)return;
  if(!inside){crossTo(s,d>0?0:s.count-1,d>0);return}
  const i=getIndex(s),next=i+d;
  if(next>=0&&next<s.count){
   busyUntil=now+1250;choose(s,next,d>0);refresh();return
  }
  leave(s,d)
 }
 function onWheel(e){
  if(e.defaultPrevented||!canHandle(e)||stamp()<navigationUntil||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(document.documentElement.classList.contains('flight-lock')){e.preventDefault();return}
  if(crossing){e.preventDefault();lastWheel=stamp();wheelConsumed=true;return}
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(Math.abs(dy)<2)return;
  const found=locate(dy);if(!found)return;
  e.preventDefault();
  const now=stamp(),d=Math.sign(dy);
  if(now-lastWheel>190||d!==wheelDirection){wheelConsumed=false}
  lastWheel=now;wheelDirection=d;
  if(wheelConsumed)return;
  wheelConsumed=true;act(found,d)
 }
 addEventListener('wheel',onWheel,{passive:false});
 addEventListener('touchstart',e=>{
  if(e.touches.length!==1){touch=null;return}
  touch={x:e.touches[0].clientX,y:e.touches[0].clientY,used:false}
 },{passive:true});
 addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1||!canHandle(e)||stamp()<navigationUntil||e.defaultPrevented)return;
  const dx=touch.x-e.touches[0].clientX,dy=touch.y-e.touches[0].clientY;
  if(Math.abs(dx)>Math.abs(dy)||Math.abs(dy)<10)return;
  if(crossing){if(e.cancelable)e.preventDefault();touch.used=true;return}
  const found=locate(dy*1.9);
  if(!found&&!touch.used)return;
  if(e.cancelable)e.preventDefault();
  if(touch.used||Math.abs(dy)<38)return;
  touch.used=true;touch.found=found;touch.direction=Math.sign(dy)
 },{passive:false});
 addEventListener('touchend',e=>{
  const gesture=touch;touch=null;
  if(!gesture?.used)return;
  if(e.cancelable)e.preventDefault();
  if(!crossing&&gesture.found&&!document.documentElement.classList.contains('flight-lock'))act(gesture.found,gesture.direction)
 },{passive:false});
 addEventListener('touchcancel',()=>touch=null,{passive:true});
 addEventListener('keydown',e=>{
  if(!canHandle(e)||e.target.closest('button,a')||!['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(e.key))return;
  const d=['ArrowUp','PageUp'].includes(e.key)?-1:1,found=locate(d*innerHeight*.5);
  if(!found)return;
  e.preventDefault();act(found,d)
 });
 reduce.addEventListener('change',()=>{busyUntil=0;wheelConsumed=false});
 refresh();
 return {refresh,reset(id){const s=tracks.find(s=>s.id===id);if(s){choose(s,0,false);refresh()}},release(){cancelCross();navigationUntil=stamp()+120;busyUntil=0;wheelConsumed=false;touch=null}}
}


