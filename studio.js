import * as T from './three.js'
export function studioView(canvas,refresh){
const V=(...a)=>new T.Vector3(...a);
const scene=new T.Scene(),cam=new T.OrthographicCamera(-4.8,4.8,3,-3,.1,100);
cam.position.z=18;
const rend=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
rend.setSize(960,600,false);
const studio=new T.Scene();studio.background=new T.Color(0x384258);
function panel(x,y,z,w,h,bright){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(bright,bright,bright),side:T.DoubleSide}));
 m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m);
}
panel(-4,6,4,9,4,3);panel(6,2,1,2,12,5);panel(-6,0,0,.7,14,6);panel(0,-6,3,12,6,.6);panel(0,2,-5,12,2,3);panel(0,0,7,5,6,.025);

panel(3,6,1,1,7,5);panel(-4,-3,3,1.8,9,.85);panel(3,-2,6,2,7,.18);
const gen=new T.PMREMGenerator(rend);scene.environment=gen.fromScene(studio,.04).texture;

rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFShadowMap;
const key=new T.DirectionalLight(0xfff8ee,2.1);
key.position.set(-4,7,11);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-4,near:1,far:24});
key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);
key.shadow.normalBias=.018;key.shadow.bias=-.0003;key.shadow.radius=4;scene.add(key);
scene.add(new T.HemisphereLight(0xffffff,0x8493b0,.6));
for(const [x,y,z,i] of [[4,-1,3,.38],[0,4,-5,1.7]]){let l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);scene.add(l)}
function mat(color,metalness=.25,roughness=.23){return new T.MeshStandardMaterial({color,metalness,roughness})}
const blue=mat(0x1752df,.42,.21),white=mat(0xf2f1ec,.1,.38),silver=mat(0xd2d8e3,.87,.25),black=mat(0x141823,.52,.28),dark=mat(0x09101e,.2,.47),glass=mat(0x081833,.81,.09);
const PI=Math.PI;
function add(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
function group(g,x,y,z){return add(g,new T.Group(),x,y,z)}
function mesh(g,geo,m,x,y,z){const o=add(g,new T.Mesh(geo,m),x,y,z);o.receiveShadow=true;o.castShadow=!m.transparent&&!geo.isPlaneGeometry;return o}
const ball=(g,m,r,...p)=>mesh(g,new T.SphereGeometry(r,32,20),m,...p);
function cyl(g,m,r,h,x,y,z,r2=r){return mesh(g,new T.CylinderGeometry(r,r2,h,100),m,x,y,z)}
function disc(g,m,r,h,x,y,z,r2){let a=cyl(g,m,r,h,x,y,z,r2);a.rotation.x=PI/2;return a}
function ring(g,m,r,t,...p){return mesh(g,new T.TorusGeometry(r,t,18,112),m,...p)}
function tube(g,m,r,pts){let c=new T.CatmullRomCurve3(pts.map(p=>V(...p)));return mesh(g,new T.TubeGeometry(c,Math.max(80,pts.length*3),r,18,false),m)}
function shape(g,m,pts,d,b,x,y,z){
 const path=new T.Shape(pts.map(p=>new T.Vector2(...p)));path.closePath();
 return mesh(g,new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5}),m,x,y,z)
}
function box(g,m,w,h,d,b,x,y,z){
 const X=w/2+b,Y=h/2+b,r=Math.min(X*.94,Y*.94,b*1.62),v=Math.min(b*.48,.07);
 const p=new T.Shape();
 p.moveTo(X-r,Y-v);
 p.lineTo(-X+r,Y-v);p.quadraticCurveTo(-X+v,Y-v,-X+v,Y-r);
 p.lineTo(-X+v,-Y+r);p.quadraticCurveTo(-X+v,-Y+v,-X+r,-Y+v);
 p.lineTo(X-r,-Y+v);p.quadraticCurveTo(X-v,-Y+v,X-v,-Y+r);
 p.lineTo(X-v,Y-r);p.quadraticCurveTo(X-v,Y-v,X-r,Y-v);
 const geo=new T.ExtrudeGeometry(p,{depth:d+2*(b-v),bevelThickness:v,bevelSize:v,bevelSegments:4,curveSegments:6});
 return mesh(g,geo,m,x,y,z-b+v)
}
function body(g,m,profile,x=0,y=0,z=0){return mesh(g,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),128),m,x,y,z)}
const ice=mat(0xa6bce8,.3,.2);
const pi=Math.PI;
function print(g,w,h,x,y,z,draw){
 const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);
 const ctx=c.getContext('2d');ctx.scale(768/400,768/400);draw(ctx,400,400*h/w);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true}),x,y,z)
}
const ink='#1a1e23',cobalt='#2457d6';
function label(g,str,w,h,x,y,z,color=ink){
 return print(g,w,h,x,y,z,(c,W,H)=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+H*.89+'px Arial';c.fillText(str,200,H*.55,398)})
}
function shade(g,w,h,x,y,z,strength=.42){
 const layer=print(g,w,h,x,y,z,(c,W,H)=>{
  c.scale(W,H);
  const fade=c.createRadialGradient(.5,.5,.02,.5,.5,.5);
  fade.addColorStop(0,'rgba(7,16,38,'+strength+')');
  fade.addColorStop(.68,'rgba(7,16,38,'+strength*.4+')');
  fade.addColorStop(1,'rgba(7,16,38,0)');
  c.fillStyle=fade;c.fillRect(0,0,1,1)
 });
 layer.material.depthWrite=false;return layer
}
const textureCache=new Map();
function screen(g,id,w,h,y,z){
 if(!textureCache.has(id))textureCache.set(id,new T.TextureLoader().load(id==='game'?'assets/gem.svg':'media/'+id+'.jpg',refresh));
 const t=textureCache.get(id);
 t.colorSpace=T.SRGBColorSpace;
 t.anisotropy=Math.min(4,rend.capabilities.getMaxAnisotropy());
 const surface=new T.MeshStandardMaterial({map:t,color:0xaaaaaa,emissive:0xbdbdbd,emissiveMap:t,roughness:.32,metalness:.04,envMapIntensity:.36});
 mesh(g,new T.PlaneGeometry(w,h),surface,0,y,z);
 print(g,w,h,0,y,z+.007,(c,W,H)=>{
 const grad=c.createLinearGradient(0,0,W,H*.74);
 grad.addColorStop(0,'#ffffff38');grad.addColorStop(.43,'#ffffff0a');grad.addColorStop(.431,'#ffffff00');grad.addColorStop(1,'#00122b14');
 c.fillStyle=grad;c.fillRect(0,0,W,H);
 })
}
function pointer(g,x,y,z){
 const a=group(g,x,y,z);
 shape(a,blue,[[-.86,.96],[.97,.24],[.27,-.01],[.94,-.69],[.55,-1.04],[-.12,-.3],[-.39,.41]].map(([u,v],i)=>i===6?[-.54,-.74]:[u,v]),.18,.045,0,0,0);
 a.rotation.y=-.28;return a
}
function laptop(g){
 g.rotation.set(.29,-.42,.085);g.position.y=.105;
 const lid=group(g,0,-1.49,0);
 box(lid,silver,5.1,3.23,.12,.12,0,1.7,-.18);box(lid,black,5.08,3.21,.04,.086,0,1.7,.012);
 screen(lid,'kvartira',5,2.85,1.72,.16);
 const deck=group(g,0,-1.51,1.48);deck.rotation.x=-pi/2;
 box(deck,silver,5.11,2.74,.083,.1,0,0,-.13);
 box(deck,black,4.6,1.23,.02,.068,0,.52,.015);
 const keycap=new T.BoxGeometry(.323,.207,.057);
 const keys=new T.InstancedMesh(keycap,new T.MeshBasicMaterial({color:0x242735}),65);
 deck.add(keys);keys.castShadow=true;
 for(let j=0;j<5;j++)for(let i=0;i<13;i++)keys.setMatrixAt(j*13+i,new T.Matrix4().makeTranslation((i-6)*.357,.015+j*.252,.114));
 print(deck,4.65,1.26,0,.52,.148,(c,W,H)=>{
 c.fillStyle='#eee';c.font='8px Arial';c.textAlign='center';
 ['ctrl  alt    ','ZXCVBNM,./   ','ASDFGHJKL;   ','QWERTYUIOP   ','1234567890-= '].forEach((row,j)=>[...row].forEach((ch,i)=>c.fillText(ch,(i+.5)*W/13,(4.5-j)*H/5+3)))
 });
 box(deck,dark,1.86,.79,.005,.038,0,-.72,.024);
 box(deck,mat(0x939cae,.55,.45),1.84,.77,.01,.035,0,-.72,.033);
 cyl(g,black,.078,4.35,0,-1.38,.08).rotation.z=pi/2;
 disc(lid,glass,.052,.025,0,3.26,.15);disc(lid,ice,.017,.012,0,3.26,.168);
 for(const f of [.63,1.05])box(g,dark,.021,.021,.21,.024,2.67,-1.51,f);
 shade(lid,1.94,1.54,1.52,.93,.18);
 const a=pointer(g,2,-.5,1.6);
 return (u,s)=>{lid.rotation.x=.96*(1-u)-.11;a.position.set(2.3+1.2*(1-u)-.22*s,-.65-.95*(1-u)+.19*s,1.65-.6*s);a.scale.setScalar(.87-.09*s)}
}
function pages(g){
 g.rotation.set(.09,-.19,.055);
 const stack=[-1,1,0].map((side,i)=>{
 const a=group(g,0,0,i*.46);
 box(a,i===2?white:ice,4.44,2.73,.09,.11,0,0,-.16);
 screen(a,['coffee','impuls','forma'][i],4.42,2.36,-.18,.06);
 for(let j=0;j<3;j++)disc(a,[dark,ice,blue][j],.052,.02,-2.04+j*.16,1.21,.065);
 box(a,white,2.56,.112,.022,.058,.16,1.21,.045);
 label(a,['АМБРА','ИМПУЛЬС','FORMA'][i],1.2,.165,.16,1.21,.145);
 for(let j=0;j<3;j++)box(a,black,.25,.012,.009,.005,1.93,1.14+j*.066,.064);
 return {side,a}
 });
 return (u,s)=>stack.forEach(({side,a})=>{a.rotation.z=-side*(.29*u+.05*s);a.position.x=side*(1.24*u+.1*s);a.position.y=side?.44*u:-.48*u})
}
function calendar(g){
 const book=group(g,-1.1,0,0);book.rotation.set(.09,-.34,.09);
 box(book,silver,3.1,3.4,.44,.16,0,0,-.48);box(book,white,3.16,3.42,.1,.12,0,0,.03);
 box(book,blue,3.18,.63,.16,.095,0,1.42,.16);
 for(let j=-3;j<=3;j++){
  disc(book,dark,.089,.012,j*.41,1.63,.42);
  ring(book,silver,.31,.049,j*.41,1.88,.205).rotation.y=1.33
 }
 label(book,'ЗАПИСЬ',1.51,.37,0,1.32,.44,'white');
 for(let j=0;j<4;j++)box(book,white,3.21,3.48,.01,.052,0,0,-.39+j*.1);
 screen(book,'barber',3.02,1.79,.12,.28);label(book,'15',1,.94,-.84,-1.25,.28);label(book,'12:30',1.29,.56,.56,-1.25,.28,cobalt);
 shade(book,1.4,2.62,1.32,-.45,.315);
 const watch=group(g,1.78,-.54,.56);watch.rotation.set(-.1,.3,-.15);
 disc(watch,silver,1.48,.39,0,0,0);disc(watch,white,1.38,.09,0,0,.19);ring(watch,blue,1.394,.068,0,0,.26);
 ring(watch,silver,1.46,.041,0,0,.26);
 ring(watch,silver,1.31,.022,0,0,.26);
 print(watch,2.57,2.57,0,0,.29,(c,W,H)=>{
  c.translate(200,200);c.fillStyle=ink;c.textAlign='center';c.font='bold 29px Arial';
  for(let i=0;i<60;i++){c.fillRect(-1.7,-194,3.4,i%5?9:20);c.rotate(pi/30)}
  for(let i=1;i<=12;i++)c.fillText(i,151*Math.sin(i*pi/6),-151*Math.cos(i*pi/6)+10);
 });
 const hand=group(watch);box(hand,blue,.075,1.19,.04,.03,0,.48,.35);box(watch,black,.082,.88,.04,.03,.102,.39,.318).rotation.z=-.26;ball(watch,blue,.13,0,0,.41);
 return (u,s)=>{watch.position.x=1.78+(1-u)*1.5;hand.rotation.z=2.6-(2.6+pi)*u-s*.5;book.rotation.x=.09+(1-u)*.65}
}
function bags(g){
 const bags=[-1,1].map((dir,i)=>{
 const bag=group(g,dir*1.15,-.58,-i*.96);bag.rotation.y=dir*.44;bag.rotation.z=-dir*.11;
 const paper=mat(i?0xa6bce8:0x204cca,.08,.51);
 for(const side of [-1,1]){
 box(bag,paper,2.67,2.55,.032,.025,0,0,.45*side);
 box(bag,paper,.035,2.55,.87,.02,side*1.322,0,-.42);
 disc(bag,silver,.098,.032,side*.73,1.02,.52);
 ring(bag,dark,.069,.022,side*.73,1.02,.55);
 }
 box(bag,dark,2.48,.01,.78,.015,0,.93,-.38);
 bag.rotation.x=.19;
 for(const z of [-.405,.55])tube(bag,i?blue:black,.073,[[-.73,1.02,z],[-.67,2.19,z],[0,2.59,z],[.67,2.19,z],[.73,1.02,z]]);
 if(!i){screen(bag,'polotno',2.55,1.58,.18,.59);label(bag,'ПОЛОТНО',2.01,.38,0,-.97,.59,'white')}
 return bag});
 const card=group(g,1.78,-.84,1.34);card.rotation.set(.15,.16,-.22);
 box(card,mat(0x314972,.59,.32),2.62,1.58,.022,.065,0,0,0);
 print(card,2.6,1.56,0,0,.095,(c,W,H)=>{
 const gloss=c.createLinearGradient(0,0,W,H);gloss.addColorStop(0,'#b2d0ff4d');gloss.addColorStop(.5,'#a6bce800');gloss.addColorStop(1,'#6691ff4d');c.fillStyle=gloss;c.fillRect(0,0,W,H);c.fillStyle='#ffcfa0';c.beginPath();c.roundRect(28,73,69,54,9);c.fill();
 c.strokeStyle='#886d49';c.lineWidth=2;c.strokeRect(51,84,22,32);
 for(let y=91;y<120;y+=15){c.fillStyle='#886d49';c.fillRect(28,y,23,2);c.fillRect(73,y,24,2)}
 c.fillStyle='white';c.font='bold 21px Arial';c.fillText('ЯРОСЛАВ',28,40);c.font='22px monospace';c.fillText('••••   ••••   ••••   2457',28,171);
 });
 for(let i=0;i<2;i++)disc(card,i?blue:dark,.24,.015,.58+i*.31,-.52,.12+i*.02);
 return (u,s)=>{bags[0].position.y=-.58+(1-u)*1.6;bags[1].position.y=-.29-(1-u)*2;card.rotation.y=.16+(1-u)*1.53;card.position.y=-.84+s*.24}
}
function plane(g){
 const menu=group(g,-1.43,.14,-.9);menu.rotation.set(.09,-.25,.11);
 box(menu,white,4.78,2.94,.12,.12,0,0,-.21);
 screen(menu,'tarelke',4.67,2.86,0,.055);
 shade(menu,2.7,1.84,1.97,-.28,.08);
 const jet=group(g,-.44,.08,.46);jet.scale.setScalar(.74);
 const v=[[-2.62,.04,.48],[2.26,1.85,0],[-1,-.43,.02],[-.87,-1.76,-.4],[-.43,-.65,.73],[1.31,-1.83,.18]];
 for(const a of [0,2,4,5]){
  const start=V(...v[a]),end=V(...v[1]),delta=end.clone().sub(start);
  const edge=cyl(jet,a===4?ice:blue,.016,delta.length(),...start.lerp(end,.5).toArray());
  edge.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
 }
 for(const [a,b,c,m] of [[0,2,1,blue],[2,3,1,dark],[3,4,1,ice],[4,5,1,blue]]){
  const geo=new T.BufferGeometry().setFromPoints([V(...v[a]),V(...v[b]),V(...v[c])]);geo.computeVertexNormals();let material=mat(a===0?0x326cff:a===4?0x1445bd:m.color,.28,.26);material.side=T.DoubleSide;mesh(jet,geo,material)
 }
 const pop=group(g,2.65,-1.36,1);pop.rotation.z=-.14;
 box(pop,white,1.48,.42,.16,.31,0,0,0);
 shape(pop,white,[[.32,-.4],[.68,-.69],[.65,-.35]],.14,.035,0,0,0);
 for(let i=-1;i<=1;i++)ball(pop,black,.119,i*.46,0,.49);
 box(g,dark,1.77,.33,.13,.21,-2.3,1.69,0).rotation.z=.14;
 label(g,'Бот онлайн',1.86,.31,-2.3,1.70,.39,'white').rotation.z=.14;
 return (u,s)=>{jet.position.set(1.76-2.4*(1-u)+.16*s,.48-1.74*(1-u)+.1*s,.46);jet.rotation.set(-.18,.16+.52*(1-u),-.1+.21*(1-u));pop.scale.setScalar(.01+.99*u)}
}
function phone(g){
 const a=group(g,-.32,0,0);a.rotation.set(.09,-.38,.17);
 box(a,silver,1.81,4,.21,.26,0,0,-.19);box(a,black,1.79,3.99,.12,.24,0,0,.075);
 box(a,white,1.75,3.97,.05,.19,0,0,.27);
 box(a,black,.54,.057,.018,.055,0,1.91,.465);
 disc(a,blue,.039,.009,.21,1.91,.548);
 for(const y of [.54,1.02])box(a,silver,.036,.29,.085,.028,-1.16,y,.037);
 box(a,black,.57,.016,.01,.018,0,-1.94,.472);
 label(a,'9:41',.31,.112,-.72,1.9,.49);label(a,'5G',.31,.112,.72,1.9,.49);

 label(a,'Mini App',1.48,.31,0,1.3,.52);
 screen(a,'game',1.96,1.225,.34,.52);
 const gem=mesh(a,new T.OctahedronGeometry(.44),blue,0,-.75,.77);
 box(a,blue,1.45,.21,.03,.12,0,-1.47,.52);label(a,'Играть',1,.27,0,-1.47,.69,'white');
 const badge=group(g,-2.46,-.54,1.1);badge.rotation.set(-.19,-.41,.16);
 disc(badge,blue,.93,.29,0,0,0);ring(badge,blue,.86,.085,0,0,.13);
 shape(badge,white,[[-.58,0],[.48,.43],[.28,-.45],[-.2,-.16],[.2,.18],[-.36,-.1]],.035,.02,0,0,.18);
 const score=group(g,1.86,-.86,1);score.rotation.z=-.17;box(score,dark,1.78,.49,.21,.19,0,0,0);label(score,'+ 1 500',1.77,.5,0,0,.44,'white');
 return (u,s)=>{a.rotation.y=-.38-(1-u)*1.63;score.position.y=-.86+.2*s-(1-u)*1.38;badge.rotation.y=-.41+3.14*(1-u);gem.rotation.y=3*u+s}
}
function dashboard(g){
 g.rotation.set(.17,-.34,.055);
 box(g,dark,5.16,3.17,.21,.2,0,0,-.22);
 screen(g,'personal-system',5.12,2.95,0,.24);
 disc(g,glass,.051,.02,0,1.61,.23);
 shade(g,2.55,2.88,2.06,.23,.28);shade(g,3.89,2.17,-1.19,-.67,.28,.61);
 const chart=group(g,-1.63,-.59,1);chart.rotation.y=.36;
 box(chart,white,2.44,1.68,.14,.18,0,0,0);
 for(let j=0;j<4;j++)box(chart,ice,2.23,.005,.008,.004,0,-.78+j*.49,.337);
 const bars=[.62,1.06,.79,1.44].map((h,i)=>box(chart,i%2?blue:ice,.32,h,.21,.055,-.89+i*.58,0,.33));
 const dial=group(g,2.52,.63,.85);
 disc(dial,blue,.99,.27,0,0,0);ring(dial,ice,.81,.06,0,0,.17);
 tube(dial,white,.086,[[-.43,0,.22],[-.11,-.29,.22],[.45,.34,.22]]);
 return (u,s)=>{bars.forEach((bar,i)=>{const k=Math.max(.03,Math.min(1,u*1.55-i*.18));bar.scale.y=k;bar.position.y=-.74+bar.geometry.parameters.shapes.getPoints()[2].y*k});dial.rotation.z=(1-u)*3;dial.scale.setScalar(.52+.48*u+.07*s)}
}
function exploded(parent){
 const display=group(parent,-.65,.21,-1);display.rotation.set(.08,-.28,.07);
 box(display,silver,5.53,3.4,.1,.13,0,0,-.19);screen(display,'husqvarna',5.54,3.4,0,.065);
 shade(display,2.5,2.53,2.34,-.98,.078);
 const g=group(parent,2.29,-.69,1.35);g.scale.setScalar(.53);
 const pieces=[];
 const ceramic=mat(0x1648db,.43,.13);
 for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){
  const cube=box(g,x*y*z>0?ceramic:y>0?ice:silver,1.24,1.24,1.24,.13,0,0,0);
  cube.geometry.center();pieces.push({cube,x,y,z})
 }
 ball(g,dark,.61,0,0,0);
 return (u,s)=>{g.rotation.set(.47+u*.16,-1.72+u*.96+s*.13,.12);for(const {cube,x,y,z} of pieces){let k=.8+.31*(1-u)+s*.18;cube.position.set(x*k,y*k,z*k)}}
}


 const objects=[];
 for(const id of ['kvartira','coffee','impuls','forma','barber','polotno','tarelke','game','personal-system','husqvarna']){
  const texture=new T.TextureLoader().load(id==='game'?'assets/gem.svg':'media/'+id+'.jpg',refresh);
  texture.colorSpace=T.SRGBColorSpace;
  textureCache.set(id,texture)
 }
 function paint(index,t=1,dir=1){
  const u=1-(1-t)**2,s=Math.sin(Math.PI*t)**2;
  if(!objects[index]){
    const holder=group(scene),model=group(holder);
    const pose=[laptop,pages,calendar,bags,plane,phone,dashboard,exploded][index](model);
    objects[index]={holder,pose}
  }
  objects.forEach(({holder},i)=>holder.visible=i===index);
  const {holder,pose}=objects[index];pose(u,s);
  holder.position.y=0;
  holder.rotation.y=-dir*(1-u)*.49;
  holder.scale.setScalar([1.19,1.10,1.22,1.15,1.12,1.13,1.29,1.19][index]*(.68+.32*u));
  rend.render(scene,cam)
 }
 return paint
}






