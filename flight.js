export function installFlight(section,frames,reduce,art){
 const launch=document.createElement('button');
 launch.className='ignite';launch.setAttribute('aria-label','Запустить ракету и перейти к контактам');
 launch.hidden=true;frames.parentNode.append(launch);
 const {ship,bead}=art;
 const horizon=document.getElementById('launch');
 const title=document.getElementById('launch-title');
 let queued=0,active=false,flying=false,timer=0,lastY=scrollY,raf=0,overlay;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function align(){
   launch.style.top=frames.offsetTop+'px';
   launch.style.height=frames.offsetHeight+'px'
 }
 new ResizeObserver(align).observe(frames);
 let locked=false;
 function blockScroll(event){
   if(event.ctrlKey||event.touches?.length>1)return;
   if(event.type==='keydown'&&![' ','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(event.key))return;
   if(event.cancelable)event.preventDefault()
 }
 function lock(value){
   if(locked===value)return;
   locked=value;
   const root=document.documentElement;
   root.classList.toggle('reserve-scrollbar',value&&innerWidth>root.clientWidth);
   root.classList.toggle('flight-lock',value);
   for(const event of ['wheel','touchmove','keydown']){
     if(value)window.addEventListener(event,blockScroll,{passive:false,capture:true});
     else window.removeEventListener(event,blockScroll,true)
   }
 }
 function clean(){
   lock(false);
   cancelAnimationFrame(raf);overlay?.remove();ship.style.visibility=bead.style.visibility='';
   document.body.classList.remove('in-orbit');flying=false;lastY=scrollY
 }
 function cancel(){
   clearTimeout(timer);timer=0;
   cancelAnimationFrame(queued);queued=0;
   if(flying)clean()
 }
 function inView(){
   const rect=frames.getBoundingClientRect();
   const center=rect.top+rect.height/2;
   return center>0 && center<innerHeight && !document.hidden
 }
 function schedule(){
   if(reduce.matches||!inView())return;
   // Let the rocket settle on the wire before ignition.
   timer=setTimeout(()=>{
     timer=0;
     if(inView())fly(section.contains(document.activeElement))
   },1350)
 }
 function fly(clicked=false){
   if(flying||!active)return;
   clearTimeout(timer);timer=0;
   if(reduce.matches){horizon.scrollIntoView({block:'start'});title.focus({preventScroll:true});return}
   if(art.moving){
     if(!queued)queued=requestAnimationFrame(()=>{queued=0;fly(clicked)});
     return
   }
   cancelAnimationFrame(queued);queued=0;
   flying=true;lock(true);
   const rect=frames.getBoundingClientRect();
   let arrived=false;
   const h=innerHeight, y=rect.top+rect.height/2;
   overlay=document.createElement('div');overlay.className='liftoff';overlay.ariaHidden='true';
   overlay.innerHTML='<div class="night"><div class="stars"></div></div><div class="craft"><div class="engine"></div><img src="scene/item4.webp" alt=""></div>';
   document.body.append(overlay);
   const sky=overlay.firstChild,craft=overlay.lastChild;
   Object.assign(craft.style,{height:rect.height+'px',width:rect.height+'px',left:(rect.width-rect.height)/2+'px',top:rect.top+'px'});
   ship.style.visibility=bead.style.visibility='hidden';document.body.classList.add('in-orbit');
   const begin=performance.now();
   function render(now){
    const t=clamp((now-begin)/2430),part=(a,b)=>smooth((t-a)/(b-a));
    const shake=part(0,.05)*(1-part(.11,.25)),rise=part(.12,.65),rush=part(.43,.72);
    const dx=shake*Math.sin(t*248)*1.6+rect.height*.07*part(.04,.23)*(1-rise);
    const dy=shake*Math.cos(t*182)*1.7-(y-h*.28)*rise-h*.44*rush;
    const size=(1+.08*part(.08,.25))*(1-.58*rise)*(1-.98*rush);
    craft.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+(-30.37*part(.045,.29)+shake*Math.sin(t*287))+ 'deg) scale('+size+')';
    craft.style.opacity=1-part(.59,.71);
    sky.style.opacity=part(0,.24)*(1-part(.48,.93));
    sky.style.transform='translateY('+(-23*(1-part(0,.51)))+'%)';
    // Position Earth under the opaque sky, then reveal it as the rocket departs.
    if(t>.32&&!arrived){
      arrived=true;
      if(scrollY<horizon.offsetTop)scrollTo(0,horizon.offsetTop)
    }
    if(t>=.89)lock(false);
    if(t<1)raf=requestAnimationFrame(render);
    else{clean();if(clicked)title.focus({preventScroll:true})}
   }
   raf=requestAnimationFrame(render)
 }
 launch.onclick=()=>fly(true);
 function onScroll(){
   const y=scrollY,back=y<lastY-2;lastY=y;
   if((timer||queued)&&(back||!inView()))cancel()
 }
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('wheel',e=>{if(!flying&&e.deltaY<0)cancel()},{passive:true});
 addEventListener('keydown',e=>{if(['Escape','Tab'].includes(e.key)||(!flying&&['PageUp','ArrowUp','Home'].includes(e.key)))cancel()});
 let touch=0;
 addEventListener('touchstart',e=>touch=e.touches[0].clientY,{passive:true});
 addEventListener('touchmove',e=>{if(!flying&&e.touches[0].clientY>touch+8)cancel()},{passive:true});
 addEventListener('popstate',cancel);addEventListener('pagehide',cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 reduce.addEventListener('change',cancel);
 return {cancel,start:()=>fly(true),select(i,forward){
   cancel();active=i===4;launch.hidden=!active;
   if(active){align();if(forward)schedule()}
 }}
}

