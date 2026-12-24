export function serviceMotion(root,reduce){
 const canvas=root.querySelector('canvas');
 const poster=root.querySelector('img');
 let index=0,draw,task,frame=0,visible=false,dir=1,progress=1;
 function stop(){
  cancelAnimationFrame(frame);frame=0;
  canvas.getAnimations().forEach(a=>a.cancel());
  root.querySelectorAll('.departing').forEach(n=>n.remove())
 }
 function transition(){
  const old=document.createElement('canvas');
  old.width=canvas.width;old.height=canvas.height;
  old.className='departing';
  old.getContext('2d').drawImage(canvas,0,0);
  const style=getComputedStyle(canvas);
  const opacity=style.opacity, transform=style.transform;
  cancelAnimationFrame(frame);
  canvas.getAnimations().forEach(a=>a.cancel());
  root.insertBefore(old,canvas);
  const outgoing=old.animate([{opacity,transform},
    {opacity:0,transform:'translateY('+(-dir*24)+'%) scale(.73) rotate('+(-dir*9)+'deg)'}],
    {duration:650,easing:'cubic-bezier(.42,0,.28,1)',fill:'both'});
  outgoing.onfinish=()=>old.remove();
  canvas.animate([{opacity:0,transform:'translateY('+(dir*24)+'%) scale(.82)'},
    {opacity:1,transform:'none'}],
    {duration:850,delay:140,easing:'cubic-bezier(.21,.72,.27,1)',fill:'backwards'});
 }
 function fallback(){stop();canvas.hidden=true;poster.hidden=false}
 function paint(){
  if(!draw||!visible||reduce.matches||document.hidden)return;
  try{draw(index,progress,dir);poster.hidden=true;canvas.hidden=false}
  catch{draw=null;fallback()}
 }
 function play(swap=false){
  if(swap&&!canvas.hidden)transition();else stop();
  if(!visible||document.hidden||reduce.matches||!draw)return;
  let start;
  function tick(now){
   start??=now+(swap?90:0);
   progress=Math.max(0,Math.min(1,(now-start)/1200));
   paint();
   frame=progress<1&&draw?requestAnimationFrame(tick):0
  }
  frame=requestAnimationFrame(tick)
 }
 function load(){
  if(reduce.matches||document.hidden)return;
  if(draw){play();return}
  task??=import('./studio.js').then(({studioView})=>{
    draw=studioView(canvas,()=>{if(!frame)paint()});
    play()
  }).catch(fallback)
 }
 new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)load()
 },{rootMargin:'450px'}).observe(root);
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)load();else stop()
 }).observe(root);
 canvas.addEventListener('webglcontextlost',fallback);
 reduce.addEventListener('change',()=>reduce.matches?fallback():load());
 document.addEventListener('visibilitychange',()=>document.hidden?stop():visible&&load());
 return (i,direction)=>{
  if(index===i)return;
  index=i;dir=direction;
  poster.src='scene/service'+i+'.webp';
  if(!visible||reduce.matches||!draw){fallback();return}
  play(true)
 }
}
