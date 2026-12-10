import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const O=reg(new THREE.Group());O.add(K.ground('#eef2f7'));
for(let i=0;i<7;i++){const tr=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.2,7),M('#2d6a4f'));tr.position.set(-10+i*3.4,1.6,-7-(i%2)*2);O.add(tr);const cp=new THREE.Mesh(new THREE.ConeGeometry(.7,1,7),M('#ffffff'));cp.position.set(tr.position.x,2.9,tr.position.z);O.add(cp);}
const snow=K.snowfall(90,18);O.add(snow);
const cat=makeCat();O.add(cat);const coat=K.coat('#3d5a80');cat.userData.torso.add(coat);const scarf=K.scarf();cat.userData.torso.add(scarf);
const gcoat=K.coat('#3d5a80');gcoat.scale.set(1.3,.35,1.1);O.add(gcoat);
const qm=K.qmark();O.add(qm);const bg=K.bang();O.add(bg);const ck=K.check();O.add(ck);
const glow=new THREE.Mesh(new THREE.SphereGeometry(.85,20,16),new THREE.MeshBasicMaterial({color:'#ff595e',transparent:true,opacity:.25}));O.add(glow);
const heat=K.rings(3,'#ff7b00');heat.rotation.x=Math.PI/2;O.add(heat);
const brain=K.brain();brain.scale.multiplyScalar(.5);O.add(brain);
const sign=new THREE.Group();const tri=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.1,3),M('#ffd60a'));tri.rotation.x=-Math.PI/2;sign.add(tri);
const sb=K.bang('#111');sb.scale.setScalar(.7);sb.position.set(0,.05,.1);sign.add(sb);const pole=cyl(.05,.05,1.6,'#888');pole.position.y=-1.3;sign.add(pole);O.add(sign);
const house=K.house();house.position.set(3.5,0,-3);O.add(house);
// vessel world
const V=reg(new THREE.Group());
const tube=new THREE.Mesh(new THREE.CylinderGeometry(1,1,16,28,1,true),new THREE.MeshStandardMaterial({color:'#ff8fa3',transparent:true,opacity:.45,side:THREE.DoubleSide}));tube.rotation.z=Math.PI/2;tube.position.y=1.6;V.add(tube);
const cells=[];for(let i=0;i<26;i++){const b=ball(.22,'#d00000',12);b.scale.set(1,1,.5);b.userData={o:Math.random(),r:Math.random(),a:Math.random()*6.28};V.add(b);cells.push(b);}
const vcat=makeCat();vcat.position.set(0,0,3);V.add(vcat);const vq=K.qmark();V.add(vq);
function vessel(t,w,sp){tube.scale.set(w,1,w);cells.forEach(b=>{const q=(t*sp+b.userData.o)%1;const r=b.userData.r*.7*w;b.position.set(-8+q*16,1.6+Math.sin(b.userData.a)*r,Math.cos(b.userData.a)*r);});}
function out(){only(O);sky('#1d3557',25,70);hemi.intensity=1.1;[gcoat,qm,bg,ck,glow,heat,brain,sign,house].forEach(o=>o.visible=false);cat.position.set(0,0,2);cat.rotation.set(0,0,0);coat.visible=scarf.visible=true;}
function inV(){only(V);sky('#590d22',30,80);hemi.intensity=1.4;vq.visible=false;}
const shiver=t=>Math.sin(t*40)*.03;
return [
 (t,d)=>{out();snow.userData.tick(t,.12);pose(cat,{squat:.3});cat.position.x=shiver(t);qm.visible=true;qm.scale.setScalar(.7);qm.position.set(.9,2.1+Math.sin(t*4)*.06,2);camAt([0,1.8,lerp(6.5,5.5,ease(t/d))],[0,1.2,1]);},
 (t,d)=>{out();snow.userData.tick(t,.12);coat.visible=false;gcoat.visible=true;gcoat.position.set(-1.4,.08,2.4);pose(cat,{armsUp:.4});cat.position.set(.6,0,1.6);camAt([lerp(-2,-.5,t/d),1.6,7],[-.4,.7,2]);},
 (t,d)=>{out();snow.userData.tick(t,.12);coat.visible=false;pose(cat,{shock:1,armsUp:.7});cat.rotation.y=Math.sin(t*6)*.4;bg.visible=true;bg.position.set(.8,1.6,2);camAt([0,1.8,5.2],[0,1.1,1.5]);},
 (t,d)=>{inV();vessel(t,1,.4);pose(vcat,{armR:1.6});vq.visible=true;vq.scale.setScalar(.6);vq.position.set(.8,2.1,3);camAt([0,2.2,lerp(10,8.5,t/d)],[0,1.4,0]);},
 (t,d)=>{inV();const w=lerp(1,.4,ease(t/1.2));vessel(t,w,.15);pose(vcat,{squat:.4,armsUp:.2});vcat.position.x=shiver(t);camAt([0,2,8.5],[0,1.3,0]);},
 (t,d)=>{inV();const k=ease(clamp((t-.5)/.3));const w=lerp(.4,1.5,k);vessel(t,w,lerp(.15,.9,k));pose(vcat,{shock:k>.5?1:0,armsUp:k});camAt([0,2,lerp(8.5,9.5,k)],[0,1.3,0]);},
 (t,d)=>{out();snow.userData.tick(t,.12);glow.visible=heat.visible=true;glow.position.set(0,1,2);glow.material.opacity=.18+Math.sin(t*5)*.08;heat.position.set(0,.1,2);heat.userData.tick(t,1.4);
   pose(cat,{armL:-1.2-Math.sin(t*8)*.3,armR:1.2+Math.sin(t*8)*.3});camAt([0,1.8,lerp(6,5.3,t/d)],[0,1.1,1.5]);},
 (t,d)=>{out();snow.userData.tick(t,.12);coat.visible=false;pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.8,1.6,2);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.7,lerp(5,4.4,t/d)],[0,1.2,1.5]);},
 (t,d)=>{out();snow.userData.tick(t,.12);brain.visible=true;brain.position.set(0,2.45,2);brain.rotation.z=Math.sin(t*9)*.25;const off=ease(clamp((t-.8)/.6));
   coat.visible=off<.05;gcoat.visible=off>=.05;gcoat.position.set(lerp(0,-1.8,off),lerp(1,.08,off),lerp(2.2,2.6,off));gcoat.rotation.z=off*3;pose(cat,{armsUp:off*.8});camAt([0,2.2,6.2],[0,1.5,1.5]);},
 (t,d)=>{out();sky('#9fc5e8',30,80);hemi.intensity=1.5;snow.userData.tick(t,.06);house.visible=true;sign.visible=true;sign.position.set(-1.5,2,1.5);sign.rotation.z=Math.sin(t*3)*.05;
   pose(cat,{armL:-2.3,armR:.4});cat.position.set(.5,0,2);ck.visible=t>.9;ck.position.set(1.5,2.4,2);ck.scale.setScalar(ease(clamp((t-.9)/.4)));camAt([lerp(.5,0,t/d),1.9,lerp(6,7.5,ease(t/d))],[-.3,1.4,1]);},
];}
