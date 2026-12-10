import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const C=reg(new THREE.Group());
const floor=box(6,.2,40,'#6c757d');floor.position.set(0,-.1,-12);C.add(floor);
for(const s of[-1,1]){const w=box(.2,4,40,'#e9ecef');w.position.set(s*3,2,-12);C.add(w);for(let i=0;i<12;i++){const wn=basic(new THREE.CircleGeometry(.25,14),'#8ecae6');wn.position.set(s*2.88,2.1,4-i*2.8);wn.rotation.y=-s*Math.PI/2;C.add(wn);}}
const ceil=box(6,.2,40,'#f8f9fa');ceil.position.set(0,4,-12);C.add(ceil);
const rows=[];for(let r=0;r<20;r++){const z=4-r*1.5;const row=[];for(const x of[-2.1,-1.3,1.3,2.1]){const g=new THREE.Group();const base=box(.7,.45,.6,'#1d3557');base.position.y=.45;const bk=box(.7,.9,.15,'#1d3557');bk.position.set(0,1.1,.3);g.add(base,bk);g.position.set(x,0,z);C.add(g);row.push(g);}rows.push(row);}
function seatCol(f){rows.forEach((row,r)=>row.forEach(g=>g.children.forEach(m=>m.material.color.set(f(r)))));}
const exitD=box(.1,2.4,1.2,'#2dc653');exitD.position.set(-2.88,1.2,4-12*1.5+.75);exitD.material=new THREE.MeshBasicMaterial({color:'#2dc653'});C.add(exitD);
const cat=makeCat();const qm=K.qmark();const bg=K.bang();const ck=K.check();const xm=K.xmark();
const belt=box(.85,.12,.1,'#ffd60a');C.add(belt);
// outside
const O=reg(new THREE.Group());O.add(K.ground('#95d5b2',200));
const pl=K.plane(1.4);O.add(pl);
const front=new THREE.Mesh(new THREE.CylinderGeometry(.76,.76,3.2,16),new THREE.MeshBasicMaterial({color:'#ef233c',transparent:true,opacity:.5}));front.rotation.z=Math.PI/2;front.position.x=2.1;pl.add(front);
const back=new THREE.Mesh(new THREE.CylinderGeometry(.76,.76,3,16),new THREE.MeshBasicMaterial({color:'#2dc653',transparent:true,opacity:.5}));back.rotation.z=Math.PI/2;back.position.x=-2.4;pl.add(back);
const boom=K.rings(3,'#ff7b00');O.add(boom);
const fleet=[];for(let i=0;i<14;i++){const p=K.plane(.5);p.userData={y:6+Math.random()*8,z:-10-Math.random()*20,o:Math.random()};O.add(p);fleet.push(p);}
const clouds=[];for(let i=0;i<5;i++){const cl=K.cloud();cl.position.set(-16+i*8,11+Math.random()*3,-25);O.add(cl);clouds.push(cl);}
const car=new THREE.Group();const cb=box(2.2,.6,1.1,'#e63946');cb.position.y=.55;const ct=box(1.2,.5,1,'#e63946');ct.position.set(-.1,1.1,0);car.add(cb,ct);for(const x of[-.75,.75])for(const z of[-.55,.55]){const w=cyl(.28,.28,.2,'#222');w.rotation.x=Math.PI/2;w.position.set(x,.28,z);car.add(w);}O.add(car);
function put(g){[cat,qm,bg,ck,xm].forEach(o=>g.add(o));[qm,bg,ck,xm].forEach(o=>o.visible=false);cat.visible=true;cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);}
function cabin(){only(C);put(C);sky('#dee2e6',20,60);hemi.intensity=1.5;seatCol(()=>'#1d3557');belt.visible=false;}
function outside(){only(O);put(O);sky('#8ecae6',60,200);hemi.intensity=1.5;front.visible=back.visible=boom.visible=car.visible=false;fleet.forEach(p=>p.visible=false);pl.visible=true;pl.position.set(0,4,0);pl.rotation.set(0,0,0);pl.scale.setScalar(1);}
const seatY=.5;
return [
 (t,d)=>{cabin();pose(cat,{squat:.6});cat.position.set(-1.3,seatY,4-6*1.5+.05);cat.rotation.y=Math.PI;cat.rotation.y=0;qm.visible=true;qm.scale.setScalar(.6);qm.position.set(-.6,2.1,cat.position.z);camAt([lerp(0,-.4,t/d),2.2,cat.position.z+4],[-1.3,1.2,cat.position.z]);},
 (t,d)=>{cabin();seatCol(r=>r>=15?'#ffc300':'#1d3557');pose(cat,{walk:t*6});cat.position.set(0,0,lerp(-8,-14,ease(t/d)));cat.rotation.y=Math.PI;camAt([0,2.6,cat.position.z+5],[0,1,cat.position.z-3]);},
 (t,d)=>{outside();front.visible=back.visible=true;front.material.opacity=back.material.opacity=.15;front.visible=true;pl.rotation.y=.25;xm.visible=t>.7;xm.position.set(3,6.8,0);xm.scale.setScalar(ease(clamp((t-.7)/.3)));
   cat.position.set(-2.8,0,4);pose(cat,{armR:2});cat.rotation.y=.4;camAt([0,4,13],[0,3,0]);},
 (t,d)=>{cabin();seatCol(r=>r<5?'#2dc653':'#1d3557');pose(cat,{squat:.6,armsUp:.8});cat.position.set(1.3,seatY,4-2*1.5+.05);ck.visible=true;ck.scale.setScalar(.6*ease(clamp(t/.4)));ck.position.set(1.3,2.5,cat.position.z);camAt([0,2.6,cat.position.z+5.5],[.8,1.3,cat.position.z]);},
 (t,d)=>{outside();cat.visible=false;const k=ease(clamp(t/(d*.6)));pl.rotation.set(0,.3,-.35);pl.position.set(lerp(-6,0,k),lerp(7,1.6,k),0);
   if(k>=1){boom.visible=true;boom.position.set(3.2,.3,1);boom.userData.tick(t,2);front.visible=true;front.material.opacity=.6;}camAt([0,3,14],[0,2,0]);},
 (t,d)=>{cabin();seatCol(r=>(r>=8&&r<=12)?'#52b788':(r>12&&r<=16)?'#52b788':'#1d3557');exitD.material.color.set((t*3|0)%2?'#2dc653':'#b7e4c7');pose(cat,{walk:t*9,armsUp:.6});
   const ez=exitD.position.z;cat.position.set(lerp(0,-1.6,clamp((t-1)/1)),0,lerp(ez-5,ez,clamp(t/1.2)));cat.rotation.y=Math.PI-(t>1?.9:0);camAt([1.5,2.8,ez-9],[-1,1,ez]);},
 (t,d)=>{cabin();pose(cat,{shock:1,armsUp:.95});cat.position.set(0,0,-6);bg.visible=true;bg.position.set(.8,1.65,-6);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.7,lerp(-1.6,-2.2,t/d)],[0,1.2,-6]);},
 (t,d)=>{outside();pl.visible=false;fleet.forEach((p,i)=>{p.visible=true;const q=(t*.12+p.userData.o)%1;p.position.set(-30+q*60,p.userData.y,p.userData.z);});
   pose(cat,{armL:-2.4,armR:2.4});cat.position.set(0,0,4.5);cat.rotation.y=Math.sin(t)*.3;camAt([0,1.6,9],[0,3.2,0]);},
 (t,d)=>{outside();car.visible=true;car.position.set(-2.3,0,1);car.rotation.z=Math.sin(t*14)*.04;pl.position.set(3,0.9,-1);pl.scale.setScalar(.6);pl.rotation.y=.4;
   pose(cat,{armR:2.2});cat.position.set(.4,0,2.6);ck.visible=t>.6;ck.position.set(3.2,3.6,-1);ck.scale.setScalar(ease(clamp((t-.6)/.4)));camAt([0,2.6,10],[0,1.4,0]);},
 (t,d)=>{cabin();pose(cat,{squat:.6,armsUp:t>1?1:.1});cat.position.set(-1.3,seatY,4-6*1.5+.05);const k=ease(clamp(t/.8));belt.visible=true;belt.position.set(-1.3,lerp(1.6,.95,k),cat.position.z+.42);
   ck.visible=t>1.1;ck.position.set(-.1,2.25,cat.position.z);ck.scale.setScalar(.7*ease(clamp((t-1.1)/.4)));camAt([lerp(.4,1,t/d),2,cat.position.z+lerp(3.6,5,ease(t/d))],[-1,1.2,cat.position.z]);},
];}
