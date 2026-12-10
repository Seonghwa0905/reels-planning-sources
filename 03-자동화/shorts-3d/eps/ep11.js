import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
// surface
const S=reg(new THREE.Group());S.add(K.sea('#219ebc'));
const raft=box(2.4,.25,1.8,'#bc6c25');raft.position.y=.1;S.add(raft);
const cat=makeCat();
const qm=K.qmark();const bg=K.bang();const ck=K.check();
// cross section
const X=reg(new THREE.Group());
const water=new THREE.Mesh(new THREE.BoxGeometry(30,14,2),new THREE.MeshBasicMaterial({color:'#023e8a',transparent:true,opacity:.6}));water.position.y=-7;X.add(water);
const surf=box(30,.1,2.2,'#48cae4');X.add(surf);
for(const s of[-1,1]){const wall=box(8,14,2.4,'#463f3a');wall.position.set(s*6.5,-7.5,0);X.add(wall);}
const ev=K.mountain(11,3.5);ev.rotation.z=Math.PI;ev.position.set(0,-.2,1.3);ev.scale.setScalar(.95);X.add(ev);
const xcat=makeCat();xcat.scale.setScalar(.8);xcat.position.set(-3,.05,0);X.add(xcat);
// deep water
const D=reg(new THREE.Group());
const bub=[];for(let i=0;i<30;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.06+Math.random()*.06,8,6),new THREE.MeshBasicMaterial({color:'#caf0f8',transparent:true,opacity:.6}));b.userData={x:(Math.random()-.5)*6,z:(Math.random()-.5)*3,o:Math.random()};D.add(b);bub.push(b);}
const arrs=[];for(let i=0;i<8;i++){const a=arrow(1.1,'#ff006e',.09);const ang=i/8*Math.PI*2;a.userData.ang=ang;D.add(a);arrs.push(a);}
const car=new THREE.Group();const cb=box(1.6,.45,.8,'#e63946');cb.position.y=.45;const ct=box(.9,.35,.7,'#e63946');ct.position.set(-.1,.85,0);car.add(cb,ct);
for(const x of[-.55,.55])for(const z of[-.4,.4]){const w=cyl(.2,.2,.15,'#222');w.rotation.x=Math.PI/2;w.position.set(x,.2,z);car.add(w);}D.add(car);
const nail=box(.5,.12,.5,'#ffc8dd');D.add(nail);
const wball=new THREE.Mesh(new THREE.SphereGeometry(.7,24,18),new THREE.MeshStandardMaterial({color:'#4cc9f0',transparent:true,opacity:.8,roughness:.1}));D.add(wball);
const lungs=[ball(.5,'#ff8fab',20),ball(.5,'#ff8fab',20)];lungs.forEach(l=>D.add(l));
const fish=new THREE.Group();const fb=ball(.6,'#3c096c',16);fb.scale.set(1.5,1,.7);const ft=new THREE.Mesh(new THREE.ConeGeometry(.4,.7,4),M('#3c096c'));ft.rotation.z=Math.PI/2;ft.position.x=-1.1;
const lure=basic(new THREE.SphereGeometry(.12,10,8),'#fff3b0');lure.position.set(1.1,.9,0);const st=cyl(.02,.02,.8,'#3c096c');st.position.set(.8,.65,0);st.rotation.z=-.7;
const fe=basic(new THREE.SphereGeometry(.07,8,6),'#ffffff');fe.position.set(.6,.2,.4);fish.add(fb,ft,lure,st,fe);D.add(fish);
const sub=new THREE.Group();const sbb=ball(1.3,'#ffd60a',24);sbb.scale.set(1.4,1,1);const sw=new THREE.Mesh(new THREE.SphereGeometry(.75,20,14),new THREE.MeshStandardMaterial({color:'#bde0fe',transparent:true,opacity:.35}));sw.position.set(0,1.05,0);sw.scale.setScalar(1.05);
const lamp=basic(new THREE.SphereGeometry(.15,8,6),'#fffbe6');lamp.position.set(1.9,-.3,0);const prop=box(.08,.8,.2,'#333');prop.position.x=-1.95;sub.add(sbb,sw,lamp,prop);D.add(sub);
function put(g){[qm,bg,ck,cat].forEach(o=>g.add(o));}
function surface(){only(S);put(S);sky('#8ecae6',40,140);hemi.intensity=1.5;[qm,bg,ck].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,.22,0);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);}
function deep(col){only(D);put(D);sky(col,8,30);hemi.intensity=1.2;[qm,bg,ck,car,nail,wball,fish,sub,...lungs,...arrs].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,0);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);}
function bubbles(t){bub.forEach(b=>{const q=(t*.25+b.userData.o)%1;b.position.set(b.userData.x,-1+q*5,b.userData.z);});}
function squeeze(t,cx,cy,R,k){arrs.forEach(a=>{a.visible=true;const an=a.userData.ang;const r=R+.6*Math.sin(t*6)*.3+(1-k)*.8;a.position.set(cx+Math.cos(an)*(r+1.6),cy+Math.sin(an)*(r+1.6),0);a.rotation.z=an+Math.PI/2;});}
return [
 (t,d)=>{surface();pose(cat,{});cat.position.y=.22+Math.sin(t*2)*.05;raft.position.y=.1+Math.sin(t*2)*.05;qm.visible=true;qm.scale.setScalar(.7);qm.position.set(.9,2.2,0);camAt([lerp(3,1.5,t/d),2.4,lerp(7,6,t/d)],[0,1,0]);},
 (t,d)=>{only(X);sky('#0b132b',30,90);hemi.intensity=1.4;const k=ease(t/d);camAt([0,lerp(-2,-6,k),lerp(16,22,k)],[0,lerp(-2,-6,k),0]);},
 (t,d)=>{deep(['#0077b6','#023e8a','#03045e','#000814'][Math.min(3,Math.floor(t/d*4))]);bubbles(t);pose(cat,{armsUp:.6});cat.position.y=lerp(1,-.5,t/d);cat.rotation.z=Math.sin(t)*.2;camAt([0,1,6],[0,cat.position.y+.8,0]);},
 (t,d)=>{deep('#03045e');bubbles(t);pose(cat,{squat:.5,armsUp:.2});squeeze(t,0,1,1,ease(t/d));camAt([0,1,7.5],[0,1,0]);},
 (t,d)=>{deep('#03045e');pose(cat,{shock:1});cat.position.set(-1.6,0,0);cat.rotation.y=.6;nail.visible=car.visible=true;nail.position.set(1.2,.06,0);car.position.set(1.2,lerp(3,.12,ease(t/1)),0);car.scale.setScalar(.6);car.rotation.y=-.4;camAt([0,1.4,6],[0,.9,0]);},
 (t,d)=>{deep('#03045e');const k=Math.sin(clamp(t/1.2)*Math.PI);pose(cat,{shock:1,armsUp:.9});cat.scale.set(1.15*(1+k*.4),1.15*(1-k*.5),1.15);bg.visible=true;bg.position.set(.9,1.75,0);camAt([0,1.4,5.4],[0,1,0]);},
 (t,d)=>{deep('#03045e');pose(cat,{armR:2.2});cat.position.set(-1.8,0,0);cat.rotation.y=.5;wball.visible=true;wball.position.set(1,1,0);squeeze(t,1,1,.7,1);ck.visible=t>.8;ck.position.set(1,2.6,0);ck.scale.setScalar(.7*ease(clamp((t-.8)/.4)));camAt([0,1.3,7.5],[0,1.2,0]);},
 (t,d)=>{deep('#03045e');pose(cat,{shock:1,armsUp:.6});cat.position.set(-1.9,0,0);cat.rotation.y=.5;const s=lerp(1,.35,ease(clamp(t/d*1.3)));lungs.forEach((l,i)=>{l.visible=true;l.position.set(.65+i*.75,1.1,0);l.scale.set(s,s*1.3,s);});squeeze(t,1,1.1,.8,1);camAt([0,1.3,7.5],[0,1.2,0]);},
 (t,d)=>{deep('#000814');bubbles(t);pose(cat,{wave:t*8});cat.position.set(-1.6,0,0);cat.rotation.y=.4;fish.visible=true;fish.position.set(lerp(3,1.2,ease(t/d)),1.3+Math.sin(t*2)*.15,0);fish.rotation.y=Math.PI;lure.scale.setScalar(1+Math.sin(t*6)*.3);camAt([.3,1.4,7],[.3,1.1,0]);},
 (t,d)=>{deep('#023e8a');bubbles(t);sub.visible=true;sub.position.set(0,lerp(2.5,.8,ease(t/d)),0);sub.rotation.z=Math.sin(t*1.5)*.06;prop.rotation.x=t*15;
   cat.position.set(0,sub.position.y+.55,0);cat.scale.setScalar(.62);pose(cat,{armsUp:1});ck.visible=t>.9;ck.position.set(2.2,sub.position.y+1.8,0);ck.scale.setScalar(.8*ease(clamp((t-.9)/.4)));camAt([0,2.2,lerp(7,8,t/d)],[0,1.4,0]);},
];}
