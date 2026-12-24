export function profileScroll(section,header,reduce){
 const panel=section.firstElementChild;
 const [art,bio,word]=panel.children;
 const [title,intro,info,cta]=bio.children;
 const mobile=matchMedia('(max-width:900px)');
 const clamp=x=>Math.max(0,Math.min(1,x));
 const cards=[];
 let current,goal,raf=0,last=0,dx,dy;
 function draw(p){
  const phase=(a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
  const enter=phase(-.55,-.015),move=phase(.22,.66),left=1-move;
  const leave=phase(1.05,1.72);
  const cover=phase(.34,.60);
  art.style.setProperty('--cover',cover);
  art.style.opacity=.24+.76*enter;
  const zoom=1-left*(mobile.matches?Math.max(0,1-panel.clientWidth*.385/art.offsetWidth):.04);
  art.style.transform='translate3d('+dx*left/zoom+'px,'+(dy*left/zoom+(1-enter)*66)+'px,0)';
  art.style.scale=zoom;
  const fade=phase(.16,.41);
  word.style.opacity=(1-fade)*enter;
  [...word.children].forEach((el,i)=>el.style.transform='translateX('+((i?1:-1)*(fade*88+(1-enter)*95))+'%)');
  panel.style.opacity=1-leave*.92;
  cards.forEach((card,i)=>{
   const exit=phase(-.85,-.18);
   card.style.transform=exit&&!mobile.matches&&!reduce.matches?'translateY('+(-exit*(i===1?11:19))+'%) rotate('+((i-1)*exit*7)+'deg) scale('+(1-exit*.12)+')':'';
  });
  function reveal(node,a,b){
   const t=phase(a,b);
   node.style.opacity=t;
   node.style.transform='translate3d(0,'+(1-t)*28+'px,0)'
  }

  [...title.children].forEach((el,i)=>el.style.transform='translateY('+(1-phase(.42+i*.024,.63+i*.024))*112+'%)');
  reveal(intro,.54,.76);reveal(info,.62,.84);reveal(cta,.69,.91);
  cta.style.pointerEvents=p<=.69?'none':'auto';
 }
 function tick(now){
  const dt=Math.min(48,now-last);
  const f=1-Math.exp(-dt/(mobile.matches?120:115));
  last=now;
  const speed=dt/(mobile.matches?1150:1000);
  current+=Math.max(-speed,Math.min(speed,(goal-current)*f));
  if(Math.abs(goal-current)<.001)current=goal;
  draw(current);
  raf=current===goal?0:requestAnimationFrame(tick)
 }
 function update(){
  const range=section.offsetHeight-panel.offsetHeight;
  goal=reduce.matches||range<1?1:Math.max(-.85,Math.min(1.72,Math.min((header.offsetHeight-section.getBoundingClientRect().top)/range,1+Math.max(0,innerHeight-section.getBoundingClientRect().bottom)/range)));
  if(current==null||reduce.matches){
   current=goal;draw(current)
  }else if(!raf&&current!==goal){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function measure(){
  dx=mobile.matches?0:(panel.clientWidth-art.offsetWidth)/2-art.offsetLeft;
  dy=mobile.matches?(innerHeight-header.offsetHeight)*.42-art.offsetHeight/2-art.offsetTop:0;
  update();draw(current)
 }
 section.addEventListener('focusin',e=>{
  if(bio.contains(e.target)&&(current<.91||current>1.08)){
   scrollTo(0,section.offsetTop+section.offsetHeight-panel.offsetHeight-header.offsetHeight);
   current=goal=1;draw(1)
  }
 });

 let finger=null;
 addEventListener('touchstart',e=>{
  if(e.touches.length!==1){finger=null;return}
  finger={x:e.touches[0].clientX,y:e.touches[0].clientY,spent:0}
 },{passive:true});
 addEventListener('touchmove',e=>{
  if(!finger||!mobile.matches||reduce.matches||e.touches.length!==1||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  const point=e.touches[0],dx=finger.x-point.clientX,delta=finger.y-point.clientY;
  finger.x=point.clientX;finger.y=point.clientY;
  if(Math.abs(dx)>Math.abs(delta))return;
  const start=section.offsetTop-header.offsetHeight,range=section.offsetHeight-panel.offsetHeight,end=start+range;
  if(range<1||scrollY<start-1&&scrollY+delta<start||scrollY>end+1&&scrollY+delta>end)return;
  if(scrollY>=end-1&&delta>0||scrollY<=start+1&&delta<0)return;
  if(e.cancelable)e.preventDefault();
  const budget=range*.72,amount=Math.sign(delta)*Math.min(Math.abs(delta)*.92,Math.max(0,budget-finger.spent));
  finger.spent+=Math.abs(amount);
  scrollTo(0,Math.max(start,Math.min(end,scrollY+amount)))
 },{passive:false});
 addEventListener('touchend',()=>finger=null,{passive:true});
 addEventListener('touchcancel',()=>finger=null,{passive:true});
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',measure);reduce.addEventListener('change',measure);
 new ResizeObserver(measure).observe(panel);
 document.fonts.ready.then(measure);measure()
}






