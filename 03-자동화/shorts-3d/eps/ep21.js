import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#caf0f8','#e0fbfc'));
const tub=new THREE.Group();const tb=box(3.2,1,1.8,'#ffffff');tb.position.y=.5;tub.add(tb);const water=new THREE.Mesh(new THREE.BoxGeometry(3,.1,1.6),new THREE.MeshStandardMaterial({color:'#48cae4',transparent:true,opacity:.8}));water.position.y=1.0;tub.add(water);
const foam=[];for(let i=0;i<16;i++){const f=ball(.15+Math.random()*.12,'#ffffff',10);f.position.set((Math.random()-.5)*2.8,1.05,(Math.random()-.5)*1.4);tub.add(f);foam.push(f);}W.add(tub);
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
function finger(){const g=new THREE.Group();const f=new THREE.Mesh(new THREE.CapsuleGeometry(.45,1.6,10,20),new THREE.MeshStandardMaterial({color:'#ffcdb2',transparent:true,opacity:1,roughness:.6}));g.add(f);
 const rings=[];for(let i=0;i<7;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.46,.035,6,24),M('#e5989b'));r.rotation.x=Math.PI/2;r.position.y=.2+i*.17;g.add(r);rings.push(r);}
 const nail=box(.5,.08,.4,'#fff1e6');nail.position.set(0,1.05,.3);nail.rotation.x=-.3;g.add(nail);g.userData={f,rings};return g;}
const f1=finger(),f2=finger();W.add(f1,f2);
function wr(g,k){g.userData.rings.forEach(r=>{r.visible=k>.02;r.scale.setScalar(.95+k*.08);r.material.color.set('#e5989b');});}
const nerve=cyl(.04,.04,2,'#ffd60a');W.add(nerve);const vessel=cyl(.15,.15,1.8,'#d00000');W.add(vessel);
const tire=new THREE.Group();const tt=new THREE.Mesh(new THREE.TorusGeometry(.8,.35,12,28),M('#212529'));tire.add(tt);for(let i=0;i<16;i++){const g=box(.08,.2,.72,'#495057');const a=i/16*6.28;g.position.set(Math.cos(a)*1.12,Math.sin(a)*1.12,0);g.rotation.z=a;tire.add(g);}const hub=cyl(.35,.35,.3,'#adb5bd');hub.rotation.x=Math.PI/2;tire.add(hub);W.add(tire);
const soap=box(.5,.25,.35,'#ffafcc');W.add(soap);const towel=box(1.4,.08,.9,'#ffd166');W.add(towel);
const drops=[];for(let i=0;i<40;i++){const d=basic(new THREE.BoxGeometry(.02,.25,.02),'#90e0ef');d.userData={x:(Math.random()-.5)*8,z:(Math.random()-.5)*3,o:Math.random()};W.add(d);drops.push(d);}
const puddles=[0,1,2].map(i=>{const p=new THREE.Mesh(new THREE.CircleGeometry(.5,20),new THREE.MeshStandardMaterial({color:'#90e0ef',transparent:true,opacity:.7}));p.rotation.x=-Math.PI/2;p.position.set(-1.5+i*1.5,.01,1.2);W.add(p);return p;});
function base(){only(W);sky('#e0fbfc',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,f1,f2,nerve,vessel,tire,soap,towel,...drops,...puddles].forEach(o=>o.visible=false);tub.visible=true;tub.position.set(0,0,0);
 cat.visible=true;cat.position.set(0,.45,0);cat.rotation.set(0,0,0);foam.forEach((f,i)=>f.position.y=1.05+Math.sin(i)*.03);f1.userData.f.material.opacity=1;}
function bath(t){cat.position.set(0,.45,0);foam.forEach((f,i)=>f.position.y=1.05+Math.sin(t*2+i)*.04);}
function show(g,x,k){g.visible=true;g.position.set(x,1.35,1);g.rotation.set(0,0,0);g.scale.setScalar(.72);wr(g,k);}
return [
 (t,d)=>{base();bath(t);pose(cat,{armR:2.4});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.8,2.6,0);camAt([0,2.4,5.2],[0,1.5,0]);},
 (t,d)=>{base();tub.visible=false;show(f1,.8,0);f1.scale.setScalar(.72*(1+Math.sin(t*2)*.05+.05));drops.slice(0,8).forEach((dr,i)=>{dr.visible=true;const q=(t*.7+i/8)%1;dr.position.set(.8+Math.cos(i)*1.2*(1-q),1.6+Math.sin(i*2)*.8*(1-q),1+(1-q)*.6);});
   pose(cat,{armR:2.6});cat.position.set(-1.3,0,1.2);cat.rotation.y=.4;qm.visible=true;qm.scale.setScalar(.45);qm.position.set(-1.3,2.2,1.2);camAt([0,1.8,6],[0,1.4,0]);},
 (t,d)=>{base();tub.visible=false;show(f1,-.9,1);show(f2,.9,0);nerve.visible=true;nerve.position.set(.9,1.2,1.5);nerve.rotation.z=.2;K.pop(xm,t,.6,.45);xm.position.set(.9,1.2,1.6);camAt([0,1.8,6],[0,1.5,1]);},
 (t,d)=>{base();tub.visible=false;pose(cat,{shock:1,armsUp:.95});cat.position.set(0,0,1);bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();tub.visible=false;show(f1,0,ease(clamp((t-.4)/1)));f1.userData.f.material.opacity=.5;vessel.visible=true;vessel.position.set(0,1.6,1);const k=ease(clamp(t/1));vessel.scale.set(1-k*.6,1,1-k*.6);
   pose(cat,{armR:2});cat.position.set(-1.6,0,1.5);cat.rotation.y=.5;camAt([0,1.8,5.8],[-.3,1.5,1]);},
 (t,d)=>{base();tub.visible=false;show(f1,-.9,1);f1.rotation.z=.2;cat.position.set(-2.3,0,-.5);tire.visible=true;tire.position.set(1.1,1.6,.8);tire.rotation.set(0,-.4,t*.6);camAt([0,1.8,6],[0,1.5,1]);},
 (t,d)=>{base();bath(t);soap.visible=true;const k=ease(clamp((t-.4)/.8));soap.position.set(lerp(.8,.35,k),lerp(1.05,2.2,k),.4);soap.rotation.z=Math.sin(t*3)*.1;pose(cat,{armR:lerp(.4,2.6,k)});K.pop(ck,t,1.3,.5);ck.position.set(-.8,2.5,0);camAt([0,2.4,5.2],[0,1.5,0]);},
 (t,d)=>{base();tub.visible=false;puddles.forEach(p=>p.visible=true);pose(cat,{walk:t*6});cat.position.set(lerp(-2.4,2,t/d),0,1.2);cat.rotation.y=Math.PI/2;K.pop(ck,t,1.2,.5);ck.position.set(cat.position.x,2.3,1.2);camAt([0,1.8,6],[0,1,1]);},
 (t,d)=>{base();tub.visible=false;towel.visible=true;towel.position.set(-1.4,1.2,1);towel.rotation.z=Math.sin(t*6)*.2;show(f1,.9,1-ease(clamp((t-.3)/1.3)));pose(cat,{armL:-2,armR:.5});cat.position.set(-1.4,0,.8);camAt([0,1.8,6],[0,1.4,.5]);},
 (t,d)=>{base();tub.visible=false;sky('#adb5bd',30,80);drops.forEach(dr=>{dr.visible=true;const q=(t*.9+dr.userData.o)%1;dr.position.set(dr.userData.x,5-q*5,dr.userData.z);});tire.visible=true;tire.position.set(1.3,1.15,0);tire.rotation.set(0,.3,-t*3);
   pose(cat,{armL:-.35,armR:2.6});cat.position.set(-.8,0,1);K.pop(ck,t,1,.6);ck.position.set(-.8,2.3,1);camAt([lerp(.3,0,t/d),1.8,lerp(5.6,7,ease(t/d))],[.2,1.2,.5]);},
];}
