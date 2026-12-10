import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#e9ecef',200));
const road=box(60,.05,4,'#343a40');road.position.y=.02;A.add(road);
const lines=[];for(let i=0;i<15;i++){const l=box(1.2,.06,.12,'#ffd60a');l.position.set(-28+i*4,.03,0);A.add(l);lines.push(l);}
const ice=new THREE.Mesh(new THREE.BoxGeometry(8,.07,3.8),new THREE.MeshStandardMaterial({color:'#caf0f8',roughness:.05,metalness:.3,transparent:true,opacity:.35}));ice.position.set(4,.04,0);A.add(ice);
const shine=[];for(let i=0;i<6;i++){const s=basic(new THREE.PlaneGeometry(.6,.06),'#ffffff');s.rotation.x=-Math.PI/2;s.rotation.z=.6;s.position.set(1+i*1.2,.09,(i%3-1)*1.1);A.add(s);shine.push(s);}
const bridge=new THREE.Group();[-1,1].forEach(z=>{const r=box(10,.5,.15,'#adb5bd');r.position.set(4,.5,z*2.1);bridge.add(r);for(let i=0;i<6;i++){const p=box(.15,.8,.15,'#6c757d');p.position.set(-.5+i*1.8,.4,z*2.1);bridge.add(p);}});A.add(bridge);
const car=new THREE.Group();const cb=box(2,.55,1.1,'#ef476f');cb.position.y=.5;const ct=box(1.1,.45,1,'#caf0f8');ct.position.set(-.15,.98,0);car.add(cb,ct);const wh=[];[[-.65,.55],[.65,.55],[-.65,-.55],[.65,-.55]].forEach(([x,z])=>{const w=cyl(.25,.25,.14,'#212529',14);w.rotation.x=Math.PI/2;w.position.set(x,.25,z);car.add(w);wh.push(w);});A.add(car);
const drv=makeCat();drv.scale.setScalar(.38);drv.position.set(-.1,.75,0);drv.rotation.y=Math.PI/2;car.add(drv);
const cat=makeCat();A.add(cat);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const ruler=new THREE.Group();const r1=box(4,.08,.2,'#2dc653');r1.position.set(2,.1,0);const r2=box(10,.08,.2,'#ef233c');r2.position.set(5,.1,.4);ruler.add(r1,r2);A.add(ruler);
const brakeA=arrow(.6,'#ef233c',.06);brakeA.rotation.z=Math.PI;A.add(brakeA);
function base(){only(A);sky('#dee2e6',30,120);hemi.intensity=1.6;sun.intensity=1.8;[qm,bg,ck,xm,sw,bridge,cat,ruler,brakeA].forEach(o=>o.visible=false);car.visible=true;car.position.set(0,0,0);car.rotation.set(0,0,0);ice.visible=true;shine.forEach(s=>s.visible=true);pose(drv,{});}
const roll=(sp,t)=>wh.forEach(w=>w.rotation.y=0)||wh.forEach(w=>{w.rotation.set(Math.PI/2,0,0);w.rotateY(-t*sp);});
return [
 (t,d)=>{base();car.visible=false;shine.forEach((s,i)=>s.material.color.set(Math.sin(t*4+i)>.3?'#ffffff':'#adb5bd'));camAt([lerp(-2,2,t/d),3,7],[4,0,0]);},
 (t,d)=>{base();car.visible=false;ice.material.opacity=lerp(.05,.5,clamp(t/d*1.5));cat.visible=true;cat.position.set(0,0,2.6);cat.rotation.y=.4;pose(cat,{armR:1.4});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.6,2,2.6);camAt([-1,2.4,7],[2,.6,0]);},
 (t,d)=>{base();car.visible=false;bridge.visible=true;sky('#adb5bd',30,120);camAt([lerp(-4,-2,t/d),4,9],[4,0,0]);},
 (t,d)=>{base();car.position.x=lerp(-8,-1,ease(clamp(t/(d*.8))));roll(6,t);qm.visible=true;qm.scale.setScalar(.5);qm.position.set(car.position.x,2.2,0);camAt([car.position.x+1,2.5,6.5],[car.position.x+1.5,.6,0]);},
 (t,d)=>{base();const k=ease(clamp(t/d));car.position.x=lerp(-1,7,k);car.rotation.y=k*1.6;pose(drv,{shock:1,armsUp:1});brakeA.visible=true;brakeA.position.set(car.position.x,2.3,0);bg.visible=true;bg.position.set(car.position.x+1,2.3,0);bg.scale.setScalar(.6);camAt([3,3.5,8],[3,.5,0]);},
 (t,d)=>{base();ice.visible=false;shine.forEach(s=>s.visible=false);car.visible=false;cat.visible=true;cat.position.set(0,0,1);pose(cat,{shock:1,armL:-1.4,armR:1.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();car.visible=false;cat.visible=true;cat.position.set(2,0,2);pose(cat,{walk:t*4});const s=Math.sin(t*4)*.5;cat.rotation.z=s*.6;cat.position.x=2+s*.6;cat.rotation.y=0;sw.visible=true;sw.position.set(2.5+s*.6,1.7,2.2);xm.visible=true;xm.scale.setScalar(.5);xm.position.set(1,2.2,2);camAt([2,1.5,6],[2,1,1]);},
 (t,d)=>{base();ruler.visible=true;r1.scale.x=clamp(t/.8);r1.position.x=-2+2*r1.scale.x;r2.scale.x=clamp((t-.8)/1.2);r2.position.x=-2+5*r2.scale.x;car.visible=false;camAt([3,5,7],[3,0,0]);},
 (t,d)=>{base();car.position.x=lerp(-6,6,t/d*.7);roll(2,t);pose(drv,{armR:1.2});K.pop(ck,t,.8,.6);ck.position.set(car.position.x,2.1,0);camAt([car.position.x,2.4,6.5],[car.position.x,.6,0]);},
 (t,d)=>{base();car.visible=false;cat.visible=true;cat.position.set(0,0,2);cat.userData.torso.add?0:0;pose(cat,{armL:-.2,armR:1.5});K.pop(bg,t,.5,.8);bg.position.set(1,1.5,2);shine.forEach((s,i)=>s.material.color.set(Math.sin(t*5+i)>.2?'#ffffff':'#adb5bd'));camAt([lerp(0,1,t/d),2.2,lerp(6,7.5,ease(t/d))],[1.5,.8,0]);},
];}
