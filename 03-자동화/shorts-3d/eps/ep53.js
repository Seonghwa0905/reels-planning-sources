import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#cdeac0','#f1faee'));
const cat=makeCat();W.add(cat);
const fur=[];for(let i=0;i<40;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.04,.22,5),M('#f0a050'));const v=new THREE.Vector3().randomDirection();v.y=Math.abs(v.y)*.6+.1;f.position.copy(v.clone().multiplyScalar(.42)).add(new THREE.Vector3(0,.55,0));f.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);f.userData.v=v;cat.userData.torso.add(f);fur.push(f);}
const sk=new THREE.Group();const skin=box(3.4,.5,1.4,'#ffcdb2');skin.position.y=-.25;sk.add(skin);
const hairs=[],mus=[],bumps=[];for(let i=0;i<5;i++){const x=-1.3+i*.65;const h=cyl(.025,.025,.8,'#6f4518',6);h.geometry.translate(0,.4,0);h.position.set(x,-.1,.3);h.rotation.z=1.1;sk.add(h);hairs.push(h);
 const m=cyl(.05,.05,.35,'#e63946',8);m.position.set(x+.15,-.25,.71);m.rotation.z=.9;sk.add(m);mus.push(m);const b=ball(.14,'#ffb4a2',12);b.scale.y=.5;b.position.set(x,0,.3);sk.add(b);bumps.push(b);}
W.add(sk);
const snow=K.snowfall(50,8);W.add(snow);
const air=[];for(let i=0;i<20;i++){const a=basic(new THREE.SphereGeometry(.05,6,4),'#bde0fe',.6);W.add(a);air.push(a);}
const snake=new THREE.Group();for(let i=0;i<8;i++){const s=ball(.18,'#52b788',10);s.position.set(i*.3,.18+Math.max(0,3-i)*.15,Math.sin(i)*.2);snake.add(s);}const se=basic(new THREE.SphereGeometry(.04,6,4),'#111');se.position.set(-.05,.75,.12);snake.add(se);W.add(snake);
const ghost=new THREE.Group();const gh=ball(.5,'#f8f9fa',14);gh.scale.y=1.3;const g1=basic(new THREE.SphereGeometry(.07,8,6),'#111');g1.position.set(-.15,.15,.45);const g2=g1.clone();g2.position.x=.15;ghost.add(gh,g1,g2);gh.material.transparent=true;gh.material.opacity=.85;W.add(ghost);
const caveman=makeCat();W.add(caveman);const cfur=[];for(let i=0;i<60;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.05,.28,5),M('#9c6644'));const v=new THREE.Vector3().randomDirection();v.y=Math.abs(v.y)*.7+.05;f.position.copy(v.clone().multiplyScalar(.45)).add(new THREE.Vector3(0,.55,0));f.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);caveman.userData.torso.add(f);cfur.push(f);}
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat(),hr=K.heart();[qm,bg,ck,xm,sw,hr].forEach(o=>W.add(o));
function base(){only(W);sky('#f1faee',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,hr,sk,snow,snake,ghost,caveman,...air].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);pose(cat,{});puff(0);}
function puff(k){fur.forEach(f=>{f.visible=k>0;f.scale.setScalar(.3+k*.9);});}
function skinK(k){mus.forEach(m=>m.scale.set(1,1-k*.4,1));hairs.forEach(h=>h.rotation.z=lerp(1.1,.1,k));bumps.forEach(b=>b.scale.set(1,lerp(.3,1.2,k),1));}
const shiv=t=>Math.sin(t*45)*.03;
return [
 (t,d)=>{base();sky('#caf0f8',30,80);snow.visible=true;snow.userData.tick(t,.15);const k=ease(clamp(t/(d*.6)));puff(k);cat.position.x=shiv(t);pose(cat,{armL:-.3,armR:.3,shock:k});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.9,2.1,1);camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;sk.visible=true;sk.position.set(0,1,1);skinK(0);mus.forEach(m=>m.material.emissive=new THREE.Color(Math.sin(t*4)>0?'#550000':'#000'));camAt([0,1.6,4],[0,1,1]);},
 (t,d)=>{base();cat.visible=false;sk.visible=true;sk.position.set(0,1,1);const k=ease(clamp((t-.4)/1));skinK(k);K.pop(bg,t,1.2,.5);bg.position.set(1.4,2.2,1);camAt([0,1.6,4],[0,1,1]);},
 (t,d)=>{base();cat.visible=false;sk.visible=true;sk.position.set(0,1,1);skinK(1);bumps.forEach((b,i)=>b.scale.y=1.2+Math.sin(t*5+i)*.1);camAt([.6,1.5,3],[0,1.05,1]);},
 (t,d)=>{base();cat.visible=false;caveman.visible=true;caveman.position.set(0,0,1);pose(caveman,{wave:1});caveman.rotation.y=Math.sin(t)*.2;K.pop(ck,t,1,.5);ck.position.set(.9,2.2,1);camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;caveman.visible=true;caveman.position.set(0,0,1);sky('#caf0f8',30,80);snow.visible=true;snow.userData.tick(t,.15);cfur.forEach(f=>f.scale.setScalar(1.3));air.forEach((a,i)=>{a.visible=true;const ang=i/20*Math.PI*2+t*.5;a.position.set(Math.cos(ang)*.85,.9+Math.sin(i*1.7)*.5,1+Math.sin(ang)*.85);});hr.visible=true;hr.scale.setScalar(.3);hr.position.set(.9,2.2,1);camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{cfur.forEach(f=>f.scale.setScalar(1));base();cat.visible=false;caveman.visible=true;caveman.position.set(-.5,0,1);const k=ease(clamp(t/1));caveman.scale.setScalar(1.15*(1+k*.35));cfur.forEach(f=>f.scale.setScalar(1+k*.8));pose(caveman,{armsUp:k});snake.visible=true;snake.position.set(.9,0,1.3);snake.rotation.y=Math.PI;snake.scale.setScalar(lerp(1,.7,k));camAt([0,1.3,6.2],[.2,.8,1]);},
 (t,d)=>{caveman.scale.setScalar(1.15);cfur.forEach(f=>f.scale.setScalar(1));base();pose(cat,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();const k=.4+Math.sin(t*3)*.1;puff(k);pose(cat,{armR:1.2});caveman.visible=true;caveman.position.set(1.6,0,-.5);caveman.scale.setScalar(.9);cfur.forEach(f=>f.scale.setScalar(1));caveman.userData.torso.children.forEach(o=>{if(o.material)o.material.transparent=true;});caveman.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.45;}});cat.position.x=-.4;camAt([0,1.5,5],[.3,1.2,.6]);},
 (t,d)=>{caveman.traverse(o=>{if(o.material){o.material.opacity=1;}});base();snow.visible=true;sky('#caf0f8',30,80);snow.userData.tick(t,.15);const k=ease(clamp(t/.8));puff(k);pose(cat,{armsUp:t>.8?1:0});hr.visible=t>1;hr.scale.setScalar(.35);hr.position.set(.9,2.1,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.4,5.6,ease(t/d))],[0,1.2,1]);},
];}
