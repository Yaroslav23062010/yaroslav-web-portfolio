const hero=document.getElementById('launch'), video=hero.querySelector('video');
const sky=document.getElementById('contact'),arc=sky.querySelector('.rainbow');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let scheduled=0,visible=false,dx=200,dy=120,cy=0;
function paint(){
 scheduled=0;
 const r=sky.getBoundingClientRect(),h=innerHeight;
 document.body.classList.toggle('space-head',hero.getBoundingClientRect().top<45&&r.bottom>60);
 if(r.top>=h||r.bottom<=0||document.hidden)return;
 const p=Math.min(1,Math.max(0,(h-r.top)/(h+r.height)));
 const x=motion.matches||p>.12&&p<.92?0:200;
 const y=motion.matches?0:120-280*p;
 const factor=motion.matches?1:.04;
 dx+=(x-dx)*factor;dy+=(y-dy)*(motion.matches?1:.06);cy+=(-50*p-cy)*factor;
 arc.style.transform='translate3d(0,'+dy+'px,0)';
 sky.style.setProperty('--drift',dx+'px');
 sky.style.setProperty('--lift',cy+'px');
 sky.style.setProperty('--alpha',1-dx/200);
 if(Math.abs(x-dx)+Math.abs(y-dy)+Math.abs(-50*p-cy)>.25)schedule()
}
function schedule(){if(!scheduled)scheduled=requestAnimationFrame(paint)}
function playback(){
 if(visible&&!document.hidden&&!motion.matches){
  if(!video.src)video.src='scene/earth.mp4';
  video.play().catch(()=>video.pause())
 }else video.pause();
 schedule()
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;playback()},{rootMargin:'250px'}).observe(hero);
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
document.addEventListener('visibilitychange',playback);motion.addEventListener('change',playback);schedule();
