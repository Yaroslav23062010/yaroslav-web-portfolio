const left='M-1000 0H-550 C-440 0 -436 -7 -380 -7 ';
const right=' C470 0 500 0 550 0H1000';
function coil(){return left+'C-290 -7 -225 25 -118 43'}
const wires=[
 [coil(),'M97 -14 C174 -20 175 87 254 65 S348 -60 293 -47 S269 50 398 5'+right],
 [left+'C-284 -7 -250 65 -212 23 C-169 -27 -208 -61 -222 -24 S-186 48 -88 9','M90 15 C184 26 121 -76 238 -61 S311 67 396 11'+right],
 [left+'C-295 -14 -293 82 -230 56 S-200 -74 -147 -38 Q-114 -16 -109 85','M-109 85 C80 95 101 -48 204 -63 S274 83 391 6'+right],
 [left+'C-276 -21 -284 -80 -216 -65 S-202 36 -107 28','M113 -29 C186 -30 150 -92 222 -63 S152 19 211 55 S306 -52 393 0'+right],
 [left+'C-298 -7 -293 63 -225 12 C-166 -31 -227 -79 -245 -39 S-202 21 -169 51 S-103 117 -54 93','M-51 91 C6 149 172 118 228 55 S283 -75 393 -8'+right]
];
const seats=[[-4,-61,10],[3,8,9],[-65,48,7],[-11,-20,10],[9,-14,21]];
export function createStage(frame,reduce){
 const rail=document.createElement('div'),bead=document.createElement('span');
 rail.className='pathway';bead.className='marble';frame.replaceChildren(rail,bead);
 const plates=wires.map((lines,i)=>{
  const plate=document.createElement('div');plate.className='station';
  const d=lines.join(' ');
  plate.innerHTML=`<svg viewBox="-640 -160 1280 320" preserveAspectRatio="xMidYMid slice"><path d="${d}" stroke="#092569" stroke-width="12"/><path d="${d}" stroke="#1549b8" stroke-width="9" transform="translate(0 -1)"/><path d="${d}" stroke="#387cff" stroke-width="5" transform="translate(0 -2)"/><path d="${d}" stroke="#9ccaff" stroke-width="1.3" transform="translate(0 -3)"/></svg><img alt="" src="scene/item${i}.webp" width="960" height="960" draggable="false">`;
  if(i===0||i===3)plate.insertAdjacentHTML('beforeend','<img class="detail" alt="" src="scene/item'+(i+5)+'.webp" width="960" height="960" draggable="false">');
  if(i===1)plate.insertAdjacentHTML('beforeend','<div class="needle"></div>');
  rail.append(plate);return plate
 });
 frame.querySelectorAll('img').forEach(img=>img.decode().catch(()=>{}));
 let lastHop=0,pos=0,selected=-1,frameId=0,lastSize=0;
 function paint(value,hop){
   pos=value;lastHop=hop;
   const unit=lastSize/320,travel=lastSize*4;
   rail.style.transform='translate3d('+(-value*travel)+'px,0,0)';
   const a=Math.floor(value),b=Math.min(a+1,4),k=value-a;
   const mix=j=>seats[a][j]*(1-k)+seats[b][j]*k;
   const scale=(mix(2)+hop*5)*unit/10;
   bead.style.transform='translate3d('+(mix(0)*unit)+'px,'+((mix(1)-hop*84)*unit)+'px,0) scale('+scale+')';
 }
 function size(){
   lastSize=frame.clientHeight;
   plates.forEach((el,i)=>el.style.transform='translateX('+i*lastSize*4+'px)');
   paint(pos,lastHop);
 }
 const observer=new IntersectionObserver(([entry])=>{
   frame.classList.toggle('onstage',entry.isIntersecting);
 },{threshold:.14});
 observer.observe(frame);
 const resize=new ResizeObserver(size);resize.observe(frame);size();
 function select(index){
   if(index===selected)return;
   const startHop=lastHop,from=pos,dist=index-from;selected=index;
   cancelAnimationFrame(frameId);
   plates.forEach((p,i)=>p.classList.toggle('live',i===index));
   if(reduce.matches||Math.abs(dist)<.001||frame.getBoundingClientRect().top>innerHeight){paint(index,0);return}
   const start=performance.now(),duration=1040+Math.min(3,Math.abs(dist)-1)*75;
   function tick(now){
    const t=Math.min(1,Math.max(0,(now-start)/duration));
    const u=t*t*(3-2*t)+.82*t*t*(1-t)*(1-t);
    const jump=Math.sin(Math.PI*u)*(1-startHop*(1-u)**2)+startHop*(1-u)**3;
    paint(from+dist*u,jump);
    if(t<1)frameId=requestAnimationFrame(tick)
   }
   frameId=requestAnimationFrame(tick)
 }
 reduce.addEventListener('change',()=>{cancelAnimationFrame(frameId);paint(Math.max(0,selected),0)});
 return {select,get moving(){return Math.abs(pos-selected)>.0001},ship:plates[4].querySelector('img'),bead}
}

