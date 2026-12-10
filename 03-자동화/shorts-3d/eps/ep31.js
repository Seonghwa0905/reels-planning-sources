import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());const floor=K.ground('#f4d58d',80);W.add(floor);
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const oc=new THREE.Group();const headM=new THREE.MeshStandardMaterial({color:'#c1121f',transparent:true,opacity:1,roughness:.5});const head=new THREE.Mesh(new THREE.SphereGeometry(.8,28,20),headM);head.scale.set(1,1.25,1);head.position.y=1.5;oc.add(head);
for(const s of[-1,1]){const e=ball(.16,'#ffffff',12);e.position.set(s*.32,1.25,.68);const p=basic(new THREE.SphereGeometry(.07,8,6),'#111');p.position.set(s*.32,1.25,.82);oc.add(e,p);}
const tents=[];for(let i=0;i<8;i++){const tg=new THREE.Group();const a=i/8*6.28;tg.position.set(Math.cos(a)*.45,.75,Math.sin(a)*.45);tg.rotation.y=-a;const segs=[];let parent=tg;for(let j=0;j<5;j++){const sg=new THREE.Group();sg.position.x=j?.22:0;const m=cyl(.12-j*.02,.1-j*.02,.24,'#c1121f',8);m.rotation.z=Math.PI/2;m.position.x=.11;sg.add(m);parent.add(sg);segs.push(sg);parent=sg;}oc.add(tg);tents.push(segs);}
W.add(oc);
function wave(t,amp=.35){tents.forEach((segs,i)=>segs.forEach((s,j)=>{s.rotation.z=-.35+Math.sin(t*3+i+j*.6)*amp*.6;}));}
const hearts=[K.heart('#ff4d6d'),K.heart('#ff4d6d'),K.heart('#ff4d6d')];hearts.forEach(h=>oc.add(h));
function heartsIn(t,hi){hearts.forEach((h,i)=>{h.visible=true;h.position.set((i-1)*.42,1.5+(i===1?.15:-.05),.1);const big=i===1?1.25:.8;h.scale.setScalar(.35*big*(1+Math.max(0,Math.sin(t*6+i))*.2)*(hi===undefined||hi===i||(hi==='g'&&i!==1)?1.25:.8));});}
const gills=[0,1].map(()=>{const g=K.rings(2,'#ffafcc');oc.add(g);return g;});
const o2=[];for(let i=0;i<8;i++){const b=basic(new THREE.SphereGeometry(.07,6,4),'#caf0f8');W.add(b);o2.push(b);}
const pump=K.rings(3,'#4cc9f0');W.add(pump);
const drop=new THREE.Group();const db=ball(.35,'#3a86ff',20);db.position.y=.35;const dt=new THREE.Mesh(new THREE.ConeGeometry(.3,.5,20),db.material);dt.position.y=.75;drop.add(db,dt);W.add(drop);
const rdrop=new THREE.Group();const rb=ball(.35,'#d00000',20);rb.position.y=.35;const rt=new THREE.Mesh(new THREE.ConeGeometry(.3,.5,20),rb.material);rt.position.y=.75;rdrop.add(rb,rt);W.add(rdrop);
const coin=cyl(.35,.35,.08,'#b87333',24);coin.rotation.x=Math.PI/2;W.add(coin);const iron=box(.6,.25,.3,'#6c757d');W.add(iron);
const bub=[];for(let i=0;i<20;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:'#caf0f8',transparent:true,opacity:.6}));b.userData={x:(Math.random()-.5)*6,z:(Math.random()-.5)*3,o:Math.random()};W.add(b);bub.push(b);}
function base(){only(W);sky('#48cae4',15,50);hemi.intensity=1.4;[qm,bg,ck,pump,drop,rdrop,coin,iron,...hearts,...gills,...o2,...bub].forEach(o=>o.visible=false);headM.opacity=1;oc.visible=true;oc.position.set(.9,0,0);oc.rotation.set(0,-.3,0);oc.scale.setScalar(.9);
 cat.visible=true;cat.position.set(-1,0,2.1);cat.rotation.set(0,.4,0);}
function bubbles(t){bub.forEach(b=>{b.visible=true;const q=(t*.3+b.userData.o)%1;b.position.set(b.userData.x,q*5,b.userData.z);});}
const see=()=>{headM.opacity=.35;};
return [
 (t,d)=>{base();bubbles(t);wave(t);pose(cat,{});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.3,2.1,2.1);camAt([0,1.8,6.2],[0,1.3,0]);},
 (t,d)=>{base();bubbles(t);wave(t);see();heartsIn(t);drop.visible=t>.8;drop.position.set(1.9,0,1.4);drop.scale.setScalar(.8*ease(clamp((t-.8)/.4)));pose(cat,{armsUp:t>1?1:0});K.pop(ck,t,1.1,.5);ck.position.set(-1,2.3,2.1);camAt([.3,1.8,6.5],[.3,1.3,0]);},
 (t,d)=>{base();wave(t);pose(cat,{shock:1,armsUp:.95});cat.position.set(0,0,1.8);cat.rotation.y=0;oc.position.set(2,0,-1);bg.visible=true;bg.position.set(.75,1.35,1.8);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5.4,4.9,t/d)],[0,1.1,1.5]);},
 (t,d)=>{base();wave(t,.2);see();heartsIn(t,'g');gills.forEach((g,i)=>{g.visible=true;g.position.set((i?.85:-.85),1.4,.1);g.rotation.y=Math.PI/2;g.userData.tick(t,.5);});pose(cat,{armR:2});camAt([.3,1.8,5.6],[.4,1.4,0]);},
 (t,d)=>{base();wave(t,.2);see();heartsIn(t,'g');oc.updateMatrixWorld(true);o2.forEach((b,i)=>{b.visible=true;const q=(t*.7+i/8)%1;const s=i%2?1:-1;const p=new THREE.Vector3(s*(1.6-q*.7),1.4+Math.sin(i)*.3,.2).applyMatrix4(oc.matrixWorld);b.position.copy(p);});pose(cat,{shock:1});camAt([.3,1.8,5.6],[.4,1.4,0]);},
 (t,d)=>{base();wave(t,.2);see();heartsIn(t,1);pump.visible=true;oc.updateMatrixWorld(true);pump.position.copy(new THREE.Vector3(0,1.65,.2).applyMatrix4(oc.matrixWorld));pump.userData.tick(t,1.2);pose(cat,{armR:2});camAt([.3,1.8,5.6],[.4,1.4,0]);},
 (t,d)=>{base();oc.position.set(2.2,0,-1.2);wave(t);drop.visible=true;drop.position.set(.3,.3,.8);drop.rotation.y=t;coin.visible=true;coin.position.set(1.2,1,.8);coin.rotation.y=t*2;pose(cat,{armR:2});camAt([0,1.6,5.6],[0,1,0]);},
 (t,d)=>{base();oc.visible=false;rdrop.visible=true;rdrop.position.set(.3,.3,.8);rdrop.rotation.y=t;iron.visible=true;iron.position.set(1.3,.4,.8);iron.rotation.y=t;pose(cat,{armR:2});camAt([0,1.6,5.6],[0,1,0]);},
 (t,d)=>{base();sky('#03045e',10,35);hemi.intensity=1;bubbles(t);wave(t,.5);oc.position.set(.6,lerp(.3,1.2,Math.sin(t)*.5+.5),0);oc.rotation.x=Math.sin(t*2)*.1;headM.opacity=1;pose(cat,{shock:1});cat.position.set(-1.2,0,2);camAt([0,1.8,6.6],[0,1.4,0]);},
 (t,d)=>{base();bubbles(t);wave(t*1.5,.6);see();heartsIn(t);pose(cat,{armsUp:1});cat.position.y=Math.abs(Math.sin(t*5))*.15;K.pop(ck,t,1,.6);ck.position.set(-.2,2.6,1);camAt([lerp(.5,0,t/d),1.8,lerp(5.6,7,ease(t/d))],[.2,1.3,0]);},
];}
