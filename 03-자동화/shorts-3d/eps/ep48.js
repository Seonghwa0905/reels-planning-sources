import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffe8d6','#f8edeb'));
const counter=box(3.4,.1,1.4,'#ddbea9');counter.position.set(0,.65,2);W.add(counter);const cab=box(3.4,.6,1.3,'#b7b7a4');cab.position.set(0,.3,2);W.add(cab);
const board=box(1.2,.06,.7,'#e9c46a');board.position.set(0,.73,2.1);W.add(board);
const onion=new THREE.Group();const ob=ball(.25,'#f1e3d3',16);ob.scale.y=.9;const ot=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,8),M('#cdb4db'));ot.position.y=.27;onion.add(ob,ot);W.add(onion);
const half=[];[-1,1].forEach(s=>{const h=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12,0,Math.PI*2,0,Math.PI/2),M('#f1e3d3'));h.rotation.z=s*Math.PI/2;const face=basic(new THREE.CircleGeometry(.25,16),'#fffcf2');face.rotation.y=s*Math.PI/2*-1;h.add(face);W.add(h);half.push(h);});
for(let i=1;i<4;i++){[0,1].forEach(j=>{const r=new THREE.Mesh(new THREE.RingGeometry(i*.06,i*.06+.012,20),new THREE.MeshBasicMaterial({color:'#e5d5c3'}));half[j].add(r);r.rotation.y=(j?-1:1)*Math.PI/2*-1;r.position.x=(j?-1:1)*-.001;});}
const knife=new THREE.Group();const blade=box(.6,.18,.02,'#ced4da');blade.position.x=.3;const hnd=box(.3,.07,.06,'#343a40');hnd.position.x=-.15;knife.add(blade,hnd);W.add(knife);
const cells=[];for(let i=0;i<16;i++){const c2=basic(new THREE.SphereGeometry(.05,8,6),'#e9f5db',.9);c2.userData.o=Math.random();W.add(c2);cells.push(c2);}
const gas=[];for(let i=0;i<16;i++){const g=basic(new THREE.SphereGeometry(.06,8,6),'#d9ed92',.75);g.userData.o=i/16;W.add(g);gas.push(g);}
const tears=[];for(let i=0;i<6;i++){const t=ball(.05,'#4cc9f0',8);t.scale.y=1.4;W.add(t);tears.push(t);}
const fridge=new THREE.Group();const fb=box(1,2.2,.8,'#f8f9fa');fb.position.y=1.1;const fh=box(.05,.5,.06,'#adb5bd');fh.position.set(.4,1.3,.42);fridge.add(fb,fh);W.add(fridge);
const snow=[];for(let i=0;i<6;i++){const s=basic(new THREE.OctahedronGeometry(.06),'#90e0ef');W.add(s);snow.push(s);}
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
function base(){only(W);sky('#f8edeb',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,onion,knife,fridge,...half,...cells,...gas,...tears,...snow].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});eyes(1);}
const eyes=s=>cat.userData.eyes.forEach(e=>e.scale.set(1,s,1));
function cut(t){half.forEach((h,i)=>{h.visible=true;h.position.set((i?.08:-.08)+(i?1:-1)*Math.min(.12,t*.1),0.97,2.1);});knife.visible=true;knife.position.set(-.1,.95+Math.abs(Math.sin(t*5))*.3,1.9);knife.rotation.z=-.3;}
function cry(t){tears.forEach((tr,i)=>{tr.visible=true;const q=(t*1.3+i/6)%1;const sx=i%2?.17:-.17;tr.position.set(sx*1.15,lerp(1.55,1.0,q),1.55);});}
function rise(t,a=1){gas.forEach(g=>{g.visible=true;const q=(t*.6+g.userData.o)%1;g.position.set(Math.sin(g.userData.o*30+t)*.2,lerp(.95,1.6,q*a),lerp(2.1,1.55,q));});}
return [
 (t,d)=>{base();cut(t);rise(t);cry(t);eyes(.4);pose(cat,{armR:.6});camAt([0,1.6,4.4],[0,1.0,1.5]);},
 (t,d)=>{base();onion.visible=true;onion.position.set(0,1,2.1);onion.rotation.y=t;xm.visible=t<d*.5;xm.scale.setScalar(.4);xm.position.set(-.9,1.9,1.2);if(t>=d*.5){ck.visible=true;ck.scale.setScalar(.5);ck.position.set(.9,1.9,1.2);}pose(cat,{armR:1.3});camAt([0,1.6,4.4],[0,1.0,1.5]);},
 (t,d)=>{base();cat.visible=false;cut(t);cells.forEach(c2=>{const q=(t*.9+c2.userData.o)%1;c2.visible=true;c2.position.set((c2.userData.o-.5)*.4,0.97+q*.2,2.1+Math.sin(c2.userData.o*40)*.15);c2.scale.setScalar(q<.5?1:lerp(1,0,(q-.5)*2));});camAt([0,1.4,3.4],[0,1,2.1]);},
 (t,d)=>{base();cat.visible=false;half.forEach((h,i)=>{h.visible=true;h.position.set(i?.2:-.2,0.97,2.1);});rise(t*1.2,2);camAt([0,1.5,3.8],[0,1.3,2]);},
 (t,d)=>{base();rise(t);eyes(t%0.8<.3?.1:.5);pose(cat,{shock:1});sw.visible=false;bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(.6);camAt([0,1.5,3.6],[0,1.35,1.2]);},
 (t,d)=>{base();cry(t);eyes(.3);pose(cat,{armL:-.3,armR:.3});camAt([0,1.5,3.6],[0,1.35,1.2]);},
 (t,d)=>{base();cry(t*.6);eyes(.6);pose(cat,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();fridge.visible=true;fridge.position.set(-1.6,0,.4);onion.visible=true;const k=ease(clamp(t/(d*.6)));onion.position.set(lerp(-1.6,0,k),lerp(1.4,1,k),lerp(.9,2.1,k));snow.forEach((s,i)=>{s.visible=true;const a=t*2+i;s.position.set(onion.position.x+Math.cos(a)*.35,onion.position.y+Math.sin(a*1.3)*.2,onion.position.z+Math.sin(a)*.2);});cat.position.x=.6;pose(cat,{armL:-1});K.pop(ck,t,1.3,.5);ck.position.set(1.4,2,1);camAt([0,1.6,4.8],[-.1,1.0,1.3]);},
 (t,d)=>{base();cut(t);knife.children[0].material.color.set('#e9ecef');gas.forEach((g,i)=>{if(i>4)return;g.visible=true;const q=(t*.6+g.userData.o)%1;g.position.set(Math.sin(g.userData.o*30)*.2,lerp(.95,1.5,q),2.1);});pose(cat,{armR:.6});K.pop(ck,t,.8,.5);ck.position.set(.9,2,1);camAt([0,1.6,4.4],[0,1.0,1.5]);},
 (t,d)=>{base();onion.visible=true;onion.position.set(.4,1,2.1);pose(cat,{armsUp:t>.6?1:0});cat.position.x=-.4;K.pop(bg,t,.6,.7);bg.position.set(.4,1.6,2.1);camAt([lerp(.2,0,t/d),1.6,lerp(4.2,5.4,ease(t/d))],[0,1.0,1.5]);},
];}
