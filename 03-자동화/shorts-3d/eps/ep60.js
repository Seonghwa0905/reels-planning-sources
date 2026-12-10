import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#e0e1dd','#f1faee'));
const rug=box(3,.04,2,'#9d4edd');rug.position.set(0,.02,1);W.add(rug);
const door=new THREE.Group();const dp=box(1.4,2.8,.12,'#bc6c25');dp.position.y=1.4;const knob=ball(.12,'#ced4da',16);knob.material=new THREE.MeshStandardMaterial({color:'#ced4da',metalness:.9,roughness:.2});knob.position.set(.5,1.2,.12);door.add(dp,knob);door.userData.k=knob;W.add(door);
const cat=makeCat();W.add(cat);
const charges=[];for(let i=0;i<16;i++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.06),new THREE.MeshBasicMaterial({color:'#ffd60a'}));s.userData.o=Math.random();W.add(s);charges.push(s);}
const drops=[];for(let i=0;i<14;i++){const d=ball(.06,'#4cc9f0',8);d.userData.o=Math.random();W.add(d);drops.push(d);}
const bolt=new THREE.Group();for(let i=0;i<4;i++){const b=box(.05,.25,.05,'#ffd60a');b.material=new THREE.MeshBasicMaterial({color:'#fff3b0'});b.position.set((i%2?.06:-.06),i*.2,0);b.rotation.z=i%2?.5:-.5;bolt.add(b);}W.add(bolt);
const flash=K.rings(3,'#ffd60a');W.add(flash);
const sunB=basic(new THREE.SphereGeometry(.35,16,12),'#ffd166');W.add(sunB);const snow=K.snowfall(40,8);W.add(snow);
const key=new THREE.Group();const kh=new THREE.Mesh(new THREE.TorusGeometry(.1,.03,6,14),M('#ffc300'));const ks=box(.3,.05,.03,'#ffc300');ks.position.x=.24;key.add(kh,ks);W.add(key);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
const sw2=K.scarf();cat.userData.torso.add(sw2);
function base(){only(W);sky('#f1faee',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,door,bolt,flash,sunB,snow,key,...charges,...drops].forEach(o=>o.visible=false);sw2.visible=false;cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});rug.visible=true;}
function zap(t,x,y,z){bolt.visible=true;bolt.position.set(x,y-.3,z);bolt.rotation.z=Math.PI/2;bolt.scale.setScalar(1+Math.sin(t*40)*.2);flash.visible=true;flash.position.set(x,y,z);flash.userData.tick(t,.5);}
function charge(n,t,cx=0,cz=1){charges.forEach((s,i)=>{s.visible=i<n;const a=i*2.4+t*2;s.position.set(cx+Math.cos(a)*(.45+(i%3)*.12),.4+(i%5)*.3,cz+Math.sin(a)*.4);s.rotation.y=t*4;});}
function atDoor(){door.visible=true;door.position.set(1.1,0,-.2);cat.position.set(.1,0,1);cat.rotation.y=.6;}
return [
 (t,d)=>{base();atDoor();const k=t>d*.4;pose(cat,{armR:k?1.6:.6,shock:k?1:0});if(k){zap(t,.95,1.2,.05);bg.visible=true;bg.position.set(-.5,1.35,1);bg.scale.setScalar(.6);}camAt([-.3,1.6,4.6],[.4,1.2,.6]);},
 (t,d)=>{base();charge(16,t);pose(cat,{armL:-.3,armR:.3});cat.rotation.y=Math.sin(t)*.3;camAt([0,1.5,4.4],[0,1.15,1]);},
 (t,d)=>{base();cat.position.x=Math.sin(t*3)*.6;pose(cat,{walk:t*6});cat.rotation.y=Math.cos(t*3)>0?Math.PI/2:-Math.PI/2;charge(Math.floor(clamp(t/d)*16),t,cat.position.x,1);camAt([0,1.5,4.8],[0,1,1]);},
 (t,d)=>{base();sunB.visible=true;sunB.position.set(-1.4,2.4,0);charge(6,t);drops.forEach((dd,i)=>{dd.visible=true;const a=dd.userData.o*6.28+t;dd.position.set(Math.cos(a)*1.1,.6+dd.userData.o*1.4,1+Math.sin(a)*.5);});charges.forEach((s,i)=>{if(i<6){const q=(t*.5+i/6)%1;s.position.y+=q*1.2;}});camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{base();sky('#dee2e6',30,80);snow.visible=true;snow.userData.tick(t,.1);sw2.visible=true;charge(16,t);xm.visible=false;camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{base();atDoor();charge(16,t,.1,1);cat.position.x=lerp(-.6,.1,ease(clamp(t/d)));pose(cat,{walk:t*5,armR:clamp(t/d)*1.5});qm.visible=true;qm.scale.setScalar(.45);qm.position.set(.95,1.75,.3);camAt([-.3,1.6,4.6],[.4,1.2,.6]);},
 (t,d)=>{base();atDoor();pose(cat,{armR:1.6,shock:1});zap(t,.95,1.2,.05);charges.forEach((s,i)=>{s.visible=true;const q=clamp((t*1.2)-i*.03);s.position.set(lerp(.1+Math.cos(i)*.4,.95,q),lerp(.5+(i%5)*.3,1.2,q),lerp(1,.1,q));});camAt([-.3,1.6,4.2],[.5,1.2,.6]);},
 (t,d)=>{base();pose(cat,{shock:1,armL:-1.4,armR:1.4});sw.visible=true;sw.position.set(.45,1.65,1.2);qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();atDoor();key.visible=true;const k=ease(clamp(t/(d*.6)));pose(cat,{armR:1.5});key.position.set(lerp(.4,.78,k),1.15,lerp(.6,.15,k));key.rotation.y=-.6;if(k>=1){zap(t,.9,1.18,.1);bolt.scale.setScalar(.5);K.pop(ck,t,d*.65,.5);ck.position.set(-.5,2.1,1);}camAt([-.3,1.6,4.4],[.4,1.2,.6]);},
 (t,d)=>{base();atDoor();charges.forEach((s,i)=>{s.visible=true;const q=clamp(t*.6-i*.02);s.position.set(lerp(.1,.95+Math.cos(i)*1.5*q,q),lerp(.5+(i%5)*.3,1.2+Math.sin(i)*q*1.2,q),lerp(1,0,q));});pose(cat,{armsUp:t>.8?1:0});K.pop(ck,t,1,.6);ck.position.set(-.6,2.2,1);camAt([lerp(-.1,-.3,t/d),1.6,lerp(4.4,5.4,ease(t/d))],[.4,1.2,.6]);},
];}
