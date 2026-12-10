import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#f1f5f9',120));
const sea=K.sea('#1d4e89');sea.position.set(0,-.3,-60);sea.scale.set(1,1,.4);A.add(sea);
const base=new THREE.Group();const b1=box(4,2,2.5,'#e63946');b1.position.y=1;const b2=box(2.5,1.6,2,'#f1faee');b2.position.set(3.4,.8,.3);const ant=cyl(.05,.05,2.5,'#adb5bd');ant.position.set(-1.2,3.2,0);
for(let i=0;i<4;i++){const w=basic(new THREE.PlaneGeometry(.5,.4),'#ffd166');w.position.set(-1.4+i*.9,1.2,1.26);base.add(w);}base.add(b1,b2,ant);base.position.set(-1,0,-6);A.add(base);
const snow=K.snowfall(80,20);A.add(snow);
function mkCat(col){const k=makeCat();k.userData.torso.add(K.coat(col));k.userData.torso.add(K.scarf());A.add(k);return k;}
const cat=mkCat('#3d5a80');const cats=[mkCat('#ffb703'),mkCat('#2a9d8f')];
const mask=box(.42,.24,.08,'#ffffff');mask.position.set(0,.74,.52);cat.userData.torso.add(mask);
function virus(){const g=new THREE.Group();const b=ball(.3,'#70e000',14);g.add(b);for(let i=0;i<12;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(.06,.22,6),M('#38b000'));const v=new THREE.Vector3().randomDirection();s.position.copy(v.clone().multiplyScalar(.33));s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);g.add(s);}
 const e1=basic(new THREE.SphereGeometry(.04,8,6),'#111');e1.position.set(-.1,.06,.29);const e2=e1.clone();e2.position.x=.1;g.add(e1,e2);return g;}
const vir=[];for(let i=0;i<14;i++){const v=virus();v.userData={o:Math.random(),a:Math.random()*6.28};A.add(v);vir.push(v);}
const ship=new THREE.Group();const hull=box(9,1.6,3,'#264653');hull.position.y=.4;const deck=box(3,1.6,2.4,'#f1faee');deck.position.set(-1.5,2,0);const fun=cyl(.4,.4,1.4,'#e63946');fun.position.set(-1.5,3.4,0);ship.add(hull,deck,fun);A.add(ship);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>A.add(o));const sw=K.sweat();A.add(sw);
function scene(){only(A);sky('#bde0fe',40,140);hemi.intensity=1.5;[qm,bg,ck,xm,sw,ship,...vir,...cats].forEach(o=>o.visible=false);mask.visible=false;cat.visible=true;cat.position.set(0,0,2);cat.rotation.set(0,0,0);}
const shiv=t=>Math.sin(t*40)*.025;
return [
 (t,d)=>{scene();snow.userData.tick(t,.12);pose(cat,{});cat.rotation.y=Math.sin(t*1.4)*.3;qm.visible=true;qm.scale.setScalar(.6);qm.position.set(.85,2.1+Math.sin(t*4)*.05,2);camAt([lerp(1.5,.5,t/d),2,lerp(8,6.8,ease(t/d))],[0,1.5,-1]);},
 (t,d)=>{scene();snow.userData.tick(t,.25,1);pose(cat,{squat:.4,armL:-.1,armR:.1});cat.position.x=shiv(t);sw.visible=true;sw.position.set(.5,1.9-(t%1)*.4,2.3);camAt([0,1.7,5.2],[0,1.2,1.5]);},
 (t,d)=>{scene();snow.userData.tick(t,.12);pose(cat,{armR:1.7});cat.position.set(-1.2,0,2);cat.rotation.y=.4;const v=vir[0];v.visible=true;v.scale.setScalar(2.2);v.position.set(1.1,1.6+Math.sin(t*3)*.1,1.6);v.rotation.y=Math.sin(t)*.4-.4;camAt([0,1.9,6.3],[0,1.4,1]);},
 (t,d)=>{scene();snow.userData.tick(t,.08);cats.forEach((k,i)=>{k.visible=true;k.position.set(-2.2+i*1.4,0,-3.4);pose(k,{wave:t*6+i});});pose(cat,{wave:t*6});cat.position.set(1.2,0,-3.4);cat.rotation.y=0;
   const v=vir[1];v.visible=true;v.scale.setScalar(1);v.position.set(3.2,1.4,-2.4);xm.visible=t>.7;xm.position.set(3.2,1.4,-2.2);xm.scale.setScalar(.55*ease(clamp((t-.7)/.3)));const k=ease(t/d);camAt([lerp(0,4,k),lerp(8,5,k),lerp(14,9,k)],[0,1,-4]);},
 (t,d)=>{scene();snow.userData.tick(t,.06);cats.forEach((k,i)=>{k.visible=true;k.position.set(-1.6+i*3.2,Math.abs(Math.sin(t*5+i))*.25,1.4);pose(k,{armsUp:1});});pose(cat,{armsUp:1});cat.position.y=Math.abs(Math.sin(t*5+2))*.25;
   ck.visible=t>.6;ck.position.set(0,2.8,1.6);ck.scale.setScalar(.7*ease(clamp((t-.6)/.4)));camAt([0,2,7.5],[0,1.4,1]);},
 (t,d)=>{scene();snow.userData.tick(t,.06);pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.45,2);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.7,lerp(5,4.5,t/d)],[0,1.2,1.5]);},
 (t,d)=>{scene();snow.userData.tick(t,.06);ship.visible=true;ship.position.set(lerp(-16,-3,ease(clamp(t/(d*.7)))),0,-14);pose(cat,{shock:t>d*.6?1:0,armR:2});cat.position.set(2.2,0,0);cat.rotation.y=-.5;
   vir.forEach((v,i)=>{if(i<8&&t>d*.6){v.visible=true;v.scale.setScalar(.8);const q=clamp((t-d*.6)/(d*.4));v.position.set(ship.position.x+(i%4-1.5)*1.2,2+q*2+Math.sin(t*4+i)*.2,-14+q*5);}});camAt([2,3.5,10],[-2,1.5,-8]);},
 (t,d)=>{scene();snow.userData.tick(t,.06);cats.forEach((k,i)=>{k.visible=true;k.position.set(-1.8+i*3.6,0,1);pose(k,{shock:1});});pose(cat,{shock:1,armsUp:.6});cat.position.set(0,0,1.4);
   vir.forEach((v,i)=>{if(i<9){v.visible=true;v.scale.setScalar(.7);const tgt=[cat,...cats][i%3].position;const q=ease(clamp(t/d*1.2-i*.05));const a=v.userData.a+t;v.position.set(lerp(tgt.x+Math.cos(a)*5,tgt.x+Math.cos(a)*.9,q),lerp(5,1.6+Math.sin(a*2)*.3,q),lerp(-6,tgt.z+Math.sin(a)*.5,q));}});camAt([0,2.6,8],[0,1.4,0]);},
 (t,d)=>{scene();snow.userData.tick(t,.06);[cat,...cats].forEach((k,i)=>{k.visible=true;k.position.set(-1.8+i*1.8,0,1.4);pose(k,{squat:.5,armL:-.1,armR:.1});k.position.x+=shiv(t+i);const sn=(t*1.3+i*.4)%1.6<.15;k.userData.torso.rotation.x=sn?.4:.1;});
   [vir[0],vir[3],vir[5]].forEach((v,i)=>{v.visible=true;v.scale.setScalar(.5);v.position.set(-1.8+i*1.8+Math.cos(t*2+i)*.6,2.2+Math.sin(t*3+i)*.15,1.8);});sw.visible=true;sw.position.set(.4,1.9-(t%1)*.4,1.8);camAt([0,2,6.5],[0,1.3,1]);},
 (t,d)=>{scene();snow.userData.tick(t,.06);mask.visible=true;pose(cat,{armsUp:1});cat.position.y=Math.abs(Math.sin(t*5))*.25;ship.visible=true;ship.position.set(-6,0,-14);
   ck.visible=t>.8;ck.position.set(1.2,2.3,2);ck.scale.setScalar(.7*ease(clamp((t-.8)/.4)));camAt([lerp(.5,0,t/d),2,lerp(5.6,7.5,ease(t/d))],[0,1.4,0]);},
];}
