import * as THREE from './three.js';
import {buildPath,poseGrid,poseRibbon,vs,fs,NX,NY,CARD_W,CARD_H,STEP,PATH_L} from './geometry.js?v=crisp-intro1';
const $=id=>document.getElementById(id);
const clamp=x=>Math.max(0,Math.min(1,x));
const span=(x,a,b)=>clamp((x-a)/(b-a));
const out=t=>1-(1-t)**3;
const $stage=document.querySelector('.stage'), grid=$('projects'), gl=$('gl');
export function ribbon(items,fail){
 const renderer=new THREE.WebGLRenderer({canvas:gl,antialias:true,alpha:true});
 renderer.setClearColor(0,0);
 renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);
 let simple=navigator.connection?.saveData||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=3;
 let p=1,raf=0,active=true,lastTime=0,lastFrame=0,slow=0,ready=false,disposed=false;
 let cols,rows,W,H,layout,riseLimit;
 // The timed intro occupies one screen and never drives page scroll.
 let mode='finished',elapsed=0;
 const below=document.querySelectorAll('main>section:not(#track),footer');
 function lock(value){
   document.documentElement.classList.toggle('intro-lock',value);
   below.forEach(section=>section.inert=value);
 }
 // A continuous curve avoids the former two slow spots in the ribbon.
 const duration=3500,finish=.76;
 function progressAt(ms){
  const t=clamp(ms/duration);
  return finish*t*t*(3-2*t)
 }
 function setMode(value){
   mode=value;
   lock(value!=='finished');
 }
 function finishIntro(){
   if(mode==='finished')return;
   p=1;setMode('finished');lastTime=0;sync()
 }
 function start(){
   if(disposed)return;
   scrollTo(0,0);
   elapsed=p=lastTime=0;
   $('l1').style.transform='translate3d(-110vw,0,0)';
   $('l2').style.transform='translate3d(110vw,0,0)';
   setMode('auto');sync()
 }
 const controller=new AbortController(),signal=controller.signal;
 gl.addEventListener('webglcontextlost',fail,{signal});
 buildPath();
 const cards=items.map(({video,poster},i)=>{
   const tex=new THREE.VideoTexture(video);
   tex.minFilter=tex.magFilter=THREE.LinearFilter;
   const still=new THREE.Texture(poster);
   still.generateMipmaps=true;still.minFilter=THREE.LinearMipmapLinearFilter;
   still.magFilter=THREE.LinearFilter;still.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   let posterReady=false,videoReady=false,frameCallback;
   function loaded(){
    poster.decode().then(()=>{
     if(disposed)return;
     still.needsUpdate=true;renderer.initTexture(still);posterReady=true;wake()
    }).catch(()=>{})
   }
   function decoded(){
    if(disposed)return;
    if(video.readyState>=2&&video.videoWidth&&video.currentTime>.08){
     tex.needsUpdate=true;renderer.initTexture(tex);videoReady=true;wake();return
    }
    if(video.requestVideoFrameCallback)frameCallback=video.requestVideoFrameCallback(decoded)
   }
   if(video.requestVideoFrameCallback)frameCallback=video.requestVideoFrameCallback(decoded);
   else video.addEventListener('timeupdate',decoded,{signal});
   if(poster.complete&&poster.naturalWidth)loaded();
   else poster.addEventListener('load',loaded,{signal});
   const geo=new THREE.PlaneGeometry(1,1,NX,NY);
   const uniforms={map:{value:still},cover:{value:new THREE.Vector2(1,1)},aspect:{value:CARD_W/CARD_H},ready:{value:0},radius:{value:.08}};
   const mat=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,transparent:true,uniforms});
   const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);
   return {i,tex,still,geo,mat,uniforms,mesh,video,poster,get posterReady(){return posterReady},get videoReady(){return videoReady},cancelFrame(){if(frameCallback)video.cancelVideoFrameCallback(frameCallback)}}
 });
 function quality(){
  const ratio=Math.min(devicePixelRatio||1,3,Math.max(1,Math.sqrt(8000000/(W*H))));
  renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);
  gl.style.width=W+'px';gl.style.height=H+'px'
 }
 function resize(){
   if(W===$stage.clientWidth&&matchMedia('(pointer:coarse)').matches)return;
   W=$stage.clientWidth;H=$stage.clientHeight;
   // Keep both title passes clear of the bottom links even on short screens.
   riseLimit=Math.max(0,Math.min(34,100*($('base').offsetTop-$('l2').offsetTop-$('l2').offsetHeight-12)/H));
   quality();
   const asp=W/H,tan=asp<16/9?.561/asp:Math.tan(35*Math.PI/360);
   camera.aspect=asp;camera.fov=Math.atan(tan)*360/Math.PI;camera.updateProjectionMatrix();
   cols=asp<.9?2:3;rows=6/cols;
   const g=.017,ratio=CARD_H/CARD_W;
   const gw=W*.92;
   const gap=gw*g,cw=(gw-gap*(cols-1))/cols,ch=cw*ratio,gh=ch*rows+gap*1.6*(rows-1);
   const k=16*tan/H, origin=H/2-document.querySelector('header').offsetHeight-22;
   layout=i=>{const c=i%cols,r=Math.floor(i/cols);return {x:k*(-gw/2+cw/2+c*(cw+gap)),y:k*(origin-ch/2-r*(ch+gap*1.6)),w:k*cw,h:k*ch,vw:k*W,vh:k*H,c,r}};
   for(const [key,value] of Object.entries({cols,gw:gw+'px',gx:gap+'px',gy:gap*1.6+'px'}))grid.style.setProperty('--'+key,value);
   sync(true)
 }
 function sync(){
   active=scrollY<H&&!document.hidden&&!$('detail').open;
   if(!active){
     cancelAnimationFrame(raf);raf=0;items.forEach(item=>item.run(false));lastTime=0;return
   }
   wake()
 }
 function wake(){if(!raf&&active&&!disposed)raf=requestAnimationFrame(tick)}
 function tick(now){
   raf=0;
   if(!active||disposed)return;
   const dt=lastTime?now-lastTime:0;lastTime=now;
   const moving=mode==='auto';
   if(moving){
     elapsed+=dt;
     p=progressAt(elapsed);
     if(elapsed>=duration)setMode('finished')
   }
   const done=mode==='finished';
   $('intro').style.opacity=1-span(p,.54,.58);
   if(done!==ready){ready=done;document.body.classList.toggle('ready',done)}
   grid.inert=!done;
   const blend=done?1:span(elapsed,duration-320,duration);
   document.body.classList.toggle("handoff",blend>0&&!done);
   grid.style.opacity=done?"":String(blend);gl.style.opacity=String(1-blend);
   const t=clamp(elapsed/duration),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
   const entry=ease(span(t,0,.28)),exit=ease(span(t,.34,.74));
   const shift=-110*(1-entry)+110*exit,rise=(1-entry)*Math.min(riseLimit,10);
   $('l1').style.transform='translate3d('+shift+'vw,'+rise+'svh,0)';
   $('l2').style.transform='translate3d('+(-shift)+'vw,'+rise+'svh,0)';
   $('intro').inert=p>.55;
   $('intro').style.setProperty('--glow',1-span(p,0,.05));
   $('base').inert=done;
   const rail=p>.14&&!done;
   gl.hidden=!rail;
   if(rail&&moving&&!simple){
     slow=dt>35&&dt<250?slow+1:Math.max(0,slow-1);
     if(slow>9){simple=true}
   }
   const length=PATH_L+cards.length*STEP,head=length*span(p,.14,.63),end=PATH_L-CARD_W;
   let playing=false;
   for(const c of cards){
     const {i,mesh,uniforms,video,poster}=c,s=head-i*STEP;
     mesh.visible=rail&&s>CARD_W;
     const live=done?(!simple||i<2):mesh.visible&&(!simple||Math.abs(s/PATH_L-.5)<.09);
     if(video.loop!==rail)video.loop=rail;
     items[i].run(live);
     if(!mesh.visible)continue;
     if(s<end)poseRibbon(c,head);
     else{
       const start=.14+.49*(end+i*STEP)/length,q=out(span(p,start,start+.13));
       mesh.visible=q>.001;poseGrid(c,q,layout,cols,rows)
     }
     const useVideo=c.videoReady&&video.readyState>=2&&!video.error;
     if(useVideo&&uniforms.map.value!==c.tex)c.tex.needsUpdate=true;
     uniforms.map.value=useVideo?c.tex:c.still;
     uniforms.ready.value=useVideo||c.posterReady?1:0;
     playing ||= live&&!video.paused;
   }
   if(rail&&(moving||now-lastFrame>32||!playing||!lastTime)){renderer.render(scene,camera);lastFrame=now}
   if(moving||playing)wake();else lastTime=0
 }
 renderer.compile(scene,camera);
 document.body.classList.add('motion');
 resize();
 addEventListener('resize',resize,{signal});
 addEventListener('scroll',sync,{passive:true,signal});
 document.addEventListener('visibilitychange',sync,{signal});
 return {sync,start,finishIntro,dispose(){
   lock(false);
   disposed=true;controller.abort();cancelAnimationFrame(raf);
   for(const c of cards){c.cancelFrame();for(const key of ['geo','mat','tex','still'])c[key].dispose()}
   renderer.dispose();document.body.classList.remove('motion','ready','handoff');
   grid.style.opacity='';gl.style.opacity='';
   $('intro').inert=grid.inert=false;
   for(const id of ['l1','l2','intro'])$(id).removeAttribute('style');
   items.forEach(item=>item.run(false))
 }}
}



