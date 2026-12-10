import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.ground('#e0fbfc',80));const sea=K.sea('#0077b6');sea.position.set(0,-.3,-50);sea.scale.set(1,1,.4);W.add(sea);
const snow=K.snowfall(70,18);W.add(snow);
const pg=K.penguin();W.add(pg);const flock=[];for(let i=0;i<7;i++){const p=K.penguin();p.position.set(-6+i*2+Math.random(),0,-3-Math.random()*3);p.rotation.y=Math.random()-.5;W.add(p);flock.push(p);}
const cat=makeCat();W.add(cat);cat.userData.torso.add(K.coat('#3d5a80'));cat.userData.torso.add(K.scarf());
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const D=new THREE.Group();W.add(D);const tR=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,4,16,1,true),new THREE.MeshStandardMaterial({color:'#ef476f',transparent:true,opacity:.35,side:THREE.DoubleSide}));tR.position.x=-.4;
const tB=tR.clone();tB.material=tR.material.clone();tB.material.color.set('#4cc9f0');tB.position.x=.4;D.add(tR,tB);
const rc=[],bc=[];for(let i=0;i<8;i++){const r=ball(.12,'#d00000',8);D.add(r);rc.push(r);const b=ball(.12,'#4361ee',8);D.add(b);bc.push(b);}
const sparks=[];for(let i=0;i<6;i++){const s=basic(new THREE.SphereGeometry(.07,6,4),'#ff9f1c');D.add(s);sparks.push(s);}
const glow=K.rings(3,'#ff9f1c');W.add(glow);
function base(){only(W);sky('#bde0fe',40,120);hemi.intensity=1.5;[qm,bg,ck,glow,cat,...flock].forEach(o=>o.visible=false);D.visible=false;pg.visible=true;pg.position.set(0,0,1);pg.rotation.set(0,0,0);pg.scale.setScalar(1);pg.userData.feet.forEach(f=>f.material.color.set('#ff9f1c'));}
function flow(t,heat){D.visible=true;rc.forEach((r,i)=>{const q=(t*.4+i/8)%1;r.position.set(-.4,2-q*4,0);r.material.color.set(heat?new THREE.Color('#d00000').lerp(new THREE.Color('#ff8fa3'),q):'#d00000');});
 bc.forEach((b,i)=>{const q=(t*.4+i/8)%1;b.position.set(.4,-2+q*4,0);b.material.color.set(heat?new THREE.Color('#4361ee').lerp(new THREE.Color('#ff8fa3'),q):'#4361ee');});
 sparks.forEach((s,i)=>{s.visible=heat;const q=(t*1.2+i/6)%1;s.position.set(-.4+q*.8,1.5-i*.6,.1);});}
const wob=t=>Math.sin(t*3)*.08;
return [
 (t,d)=>{base();snow.userData.tick(t,.1);pg.position.set(.8,0,1);pg.rotation.z=wob(t);cat.visible=true;cat.position.set(-.8,0,1.2);cat.rotation.y=.4;pose(cat,{squat:.3});cat.position.x+=Math.sin(t*40)*.02;qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.2,2.1,1.2);camAt([0,1.6,lerp(5.6,5,t/d)],[0,1.1,.8]);},
 (t,d)=>{base();snow.userData.tick(t,.1);flock.forEach((p,i)=>{p.visible=true;p.rotation.z=wob(t+i);});pg.rotation.z=wob(t);cat.visible=true;cat.position.set(2.6,0,2);cat.rotation.y=-.6;pose(cat,{squat:.3});camAt([lerp(-2,2,t/d),3,9],[0,.8,-1]);},
 (t,d)=>{base();pg.position.set(-1.6,0,1);pg.scale.setScalar(.8);flow(t,false);D.position.set(.6,2,0);D.scale.setScalar(.75);D.children.forEach(o=>o.visible=true);sparks.forEach(s=>s.visible=false);camAt([0,2,6.5],[0,1.6,0]);},
 (t,d)=>{base();pg.visible=false;flow(t,false);D.position.set(0,2,0);D.scale.setScalar(.8);cat.visible=true;cat.position.set(-1.3,0,1.8);cat.rotation.y=.5;pose(cat,{armR:1.8});camAt([0,2,6.2],[0,1.6,0]);},
 (t,d)=>{base();pg.visible=false;flow(t,true);D.position.set(0,2,0);D.scale.setScalar(.8);cat.visible=true;cat.position.set(-1.3,0,1.8);cat.rotation.y=.5;pose(cat,{shock:1});camAt([0,2,6.2],[0,1.6,0]);},
 (t,d)=>{base();snow.userData.tick(t,.1);pg.userData.feet.forEach(f=>f.material.color.set(new THREE.Color('#ff9f1c').lerp(new THREE.Color('#90e0ef'),.5+Math.sin(t*3)*.2)));pg.position.set(0,0,1.5);camAt([0,.8,4.8],[0,.4,1.5]);},
 (t,d)=>{base();snow.userData.tick(t,.1);pg.userData.feet.forEach(f=>f.material.color.set('#90e0ef'));glow.visible=true;glow.position.set(0,1,1.1);glow.userData.tick(t,.9);pg.rotation.z=wob(t);cat.visible=true;cat.position.set(-1.2,0,1.8);cat.rotation.y=.4;pose(cat,{});camAt([0,1.5,5.4],[0,1,1]);},
 (t,d)=>{base();cat.visible=true;cat.position.set(0,0,1.4);pose(cat,{shock:1,armsUp:.95});pg.position.set(1.6,0,.4);bg.visible=true;bg.position.set(.75,1.35,1.4);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5,4.5,t/d)],[0,1.1,1]);},
 (t,d)=>{base();snow.userData.tick(t,.1);const k=ease(clamp((t-.4)/.6));pg.rotation.x=-.45*k;pg.position.set(.6,.0,1.2);cat.visible=true;cat.position.set(-1.3,0,1.4);cat.rotation.y=.4;pose(cat,{armR:2});camAt([2.5,1.2,4.5],[0,.6,1]);},
 (t,d)=>{base();snow.userData.tick(t,.06);pg.position.set(.8,Math.abs(Math.sin(t*5+1))*.15,1);cat.visible=true;cat.position.set(-.8,Math.abs(Math.sin(t*5))*.2,1.2);pose(cat,{armsUp:1});pg.userData.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.3+Math.abs(Math.sin(t*5))*.6));
   K.pop(ck,t,1,.6);ck.position.set(0,2.5,1);camAt([lerp(.3,0,t/d),1.6,lerp(5,6.5,ease(t/d))],[0,1.1,1]);},
];}
