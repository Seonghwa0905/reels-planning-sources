import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());
W.add(K.ground('#f8fafc'));
const mt=K.mountain(16,11);mt.position.set(0,0,-18);W.add(mt);
const mt2=K.mountain(10,8);mt2.position.set(-13,0,-22);W.add(mt2);const mt3=K.mountain(11,8);mt3.position.set(13,0,-24);W.add(mt3);
const flag=K.flag('#ef476f');flag.scale.setScalar(1.6);flag.position.set(0,16,-18);W.add(flag);
const rocks=[];for(let i=0;i<10;i++){const r=ball(.4+Math.random()*.5,'#6c757d',8);r.position.set((Math.random()-.5)*14,0,-2-Math.random()*8);r.scale.y=.6;W.add(r);rocks.push(r);}
// green boots marker
const mound=ball(1,'#e9ecef',20);mound.scale.set(1.3,.45,.8);mound.position.set(2.2,0,0);W.add(mound);
const boots=new THREE.Group();for(const s of[-1,1]){const b=box(.28,.32,.55,'#2dc653');b.position.set(s*.2,.2,0);boots.add(b);}boots.position.set(1.4,.15,.4);boots.rotation.y=-.5;W.add(boots);
const cat=makeCat();W.add(cat);const sc=K.scarf();cat.userData.torso.add(sc);const hel=K.helmet();cat.userData.torso.add(hel);
const cat2=makeCat();W.add(cat2);cat2.userData.torso.add(K.scarf('#219ebc'));
const rope=cyl(.03,.03,1.6,'#ffb703');rope.rotation.z=Math.PI/2;W.add(rope);
const qm=K.qmark();W.add(qm);const bg=K.bang();W.add(bg);const xm=K.xmark();W.add(xm);const ck=K.check();W.add(ck);
const sw=[K.sweat(),K.sweat()];sw.forEach(s=>W.add(s));
const snow=K.snowfall(90,20);W.add(snow);
const airs=[];for(let i=0;i<3;i++){const a=ball(.45,'#90e0ef',20);a.material.transparent=true;a.material.opacity=.8;W.add(a);airs.push(a);}
const ice=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.1,1.2),new THREE.MeshStandardMaterial({color:'#caf0f8',transparent:true,opacity:.85,roughness:.15}));W.add(ice);
const iceBoots=boots.clone();W.add(iceBoots);
const heli=new THREE.Group();const hb=ball(1,'#e63946',20);hb.scale.set(1.4,1,1);const ht=cyl(.15,.08,2.4,'#e63946');ht.rotation.z=Math.PI/2;ht.position.set(-2,.2,0);
const rot=box(4.5,.06,.25,'#222');rot.position.y=1.15;const win=ball(.6,'#bde0fe',16);win.position.set(.8,.15,0);win.scale.set(.8,.8,1.2);
for(const z of[-.6,.6]){const sk=box(2.2,.08,.08,'#333');sk.position.set(0,-1.05,z);heli.add(sk);}heli.add(hb,ht,rot,win);W.add(heli);
const tent=new THREE.Mesh(new THREE.ConeGeometry(1.2,1.4,4),M('#ff9f1c'));tent.position.set(-2.6,.7,-1);tent.rotation.y=Math.PI/4;W.add(tent);
function base(){only(W);sky('#a9d6f5',40,120);hemi.intensity=1.5;[cat2,rope,qm,bg,xm,ck,ice,iceBoots,heli,tent,...airs,...sw].forEach(o=>o.visible=false);
 cat.visible=true;cat.position.set(0,0,2);cat.rotation.set(0,0,0);hel.visible=false;boots.visible=true;mound.visible=true;snow.visible=true;}
function dark(){sky('#4a4e69',25,70);hemi.intensity=1.1;}
return [
 (t,d)=>{base();snow.userData.tick(t,.1);pose(cat,{});cat.rotation.y=Math.sin(t*1.5)*.3;qm.visible=true;qm.scale.setScalar(.7);qm.position.set(.9,2.2+Math.sin(t*4)*.08,2);camAt([0,1.8,lerp(7.5,6.5,ease(t/d))],[0,3.2,-6]);},
 (t,d)=>{base();cat.visible=false;snow.userData.tick(t,.1);const k=ease(t/d);camAt([lerp(-3,0,k),lerp(4,15,k),lerp(4,-4,k)],[0,lerp(5,15,k),-18]);flag.rotation.y=Math.sin(t*3)*.3;},
 (t,d)=>{base();snow.userData.tick(t,.1);pose(cat,{walk:t*6,armR:1.4});cat.position.set(lerp(-2,-.6,clamp(t/1.5)),0,1.2);cat.rotation.y=.4;camAt([0,2.2,5.5],[.6,.4,.5]);},
 (t,d)=>{base();snow.userData.tick(t,.1);pose(cat,{shock:1,armsUp:.9});cat.position.set(0,0,2);bg.visible=true;bg.position.set(.8,1.6,2);bg.scale.setScalar(1+Math.sin(t*10)*.08);camAt([0,1.9,lerp(5.6,4.8,t/d)],[0,1.2,1.5]);},
 (t,d)=>{base();dark();boots.visible=mound.visible=false;hel.visible=true;snow.userData.tick(t,.25,1);pose(cat,{walk:t*3});cat.position.set(lerp(-3,0,t/d),0,1);cat.rotation.y=Math.PI/2;camAt([lerp(-1,2,t/d),2.5,7],[0,1.2,0]);},
 (t,d)=>{base();dark();boots.visible=mound.visible=false;hel.visible=true;snow.userData.tick(t,.25,1);pose(cat,{squat:.6});cat.position.set(-.6,0,1.5);
   airs.forEach((a,i)=>{a.visible=true;const gone=i>0?ease(clamp((t-.6-i*.5)/.6)):0;a.position.set(1+i*1.1,1.2+gone*3,1.5);a.scale.setScalar(1-gone);});
   sw[0].visible=true;sw[0].position.set(-.6,2,2.1-(t%1)*.05);camAt([.8,1.8,7],[.8,1.1,1.5]);},
 (t,d)=>{base();dark();boots.visible=mound.visible=false;hel.visible=true;ice.visible=iceBoots.visible=true;ice.position.set(.8,.55,1);iceBoots.position.set(1.3,1.05,1.2);
   pose(cat,{armsUp:.35,squat:.3});cat.position.set(-1.05+Math.sin(t*30)*.02,0,1);cat.rotation.y=Math.PI/2;sw.forEach((s,i)=>{s.visible=true;s.position.set(-1.3+i*.4,1.9-((t+i*.4)%1)*.6,1.2);});camAt([0,2.2,6],[0,.8,1]);},
 (t,d)=>{base();dark();boots.visible=mound.visible=false;cat.visible=false;snow.userData.tick(t,.3,1.5);heli.visible=true;rot.rotation.y=t*25;
   const up=Math.sin(clamp(t/d)*Math.PI)*2;heli.position.set(0,2+up+Math.sin(t*7)*.25,0);heli.rotation.z=Math.sin(t*5)*.2;
   xm.visible=t>d*.55;xm.position.set(0,5.2,0);camAt([0,4,10],[0,3,0]);},
 (t,d)=>{base();dark();boots.visible=mound.visible=false;hel.visible=true;snow.userData.tick(t,.35,2);cat2.visible=rope.visible=true;
   pose(cat,{walk:t*3,armsUp:.3});pose(cat2,{walk:t*3+1,shock:t>d*.5?1:0,armsUp:t>d*.5?.8:0});cat.position.set(-.8,0,1);cat2.position.set(.9,0,1);cat.rotation.y=cat2.rotation.y=Math.PI/2;
   cat2.rotation.z=t>d*.5?Math.sin(t*12)*.25:0;rope.position.set(.05,.7,1);xm.visible=false;camAt([0,2.2,6],[0,.9,1]);},
 (t,d)=>{base();boots.visible=mound.visible=false;snow.userData.tick(t,.06);tent.visible=true;const j=Math.abs(Math.sin(t*5))*.35;pose(cat,{armsUp:1});cat.position.set(0,j,1.5);
   ck.visible=t>.6;ck.position.set(1.3,2.6,1.5);ck.scale.setScalar(ease(clamp((t-.6)/.4)));camAt([lerp(1,0,t/d),lerp(2.4,3.5,t/d),lerp(5.5,9,ease(t/d))],[0,1.5,0]);},
];}
