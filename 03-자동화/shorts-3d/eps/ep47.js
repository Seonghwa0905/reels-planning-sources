import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#b5e48c',120));
function hamster(){const g=new THREE.Group();const b=ball(.5,'#e9a15b',20);b.scale.set(1,.9,1.05);b.position.y=.45;const belly=ball(.38,'#fff8e7',16);belly.position.set(0,.38,.22);g.add(b,belly);
 [-1,1].forEach(s=>{const e=ball(.12,'#e9a15b',10);e.position.set(s*.28,.88,0);const ei=ball(.07,'#ffafcc',8);ei.position.set(s*.28,.88,.06);g.add(e,ei);const ey=basic(new THREE.SphereGeometry(.055,8,6),'#111');ey.position.set(s*.17,.62,.45);g.add(ey);});
 const n=ball(.05,'#ff8fab',8);n.position.set(0,.53,.5);g.add(n);const ck=[];[-1,1].forEach(s=>{const k=ball(.2,'#f4b183',14);k.position.set(s*.4,.38,.18);g.add(k);ck.push(k);});
 const pouch=[];[-1,1].forEach(s=>{const p=basic(new THREE.CapsuleGeometry(.08,.5,4,8),'#ff8fab',.55);p.rotation.x=Math.PI/2.4;p.position.set(s*.33,.45,.05);p.visible=false;g.add(p);pouch.push(p);});
 g.userData={ck,pouch};return g;}
const H=hamster();A.add(H);
const seeds=[];for(let i=0;i<12;i++){const s=ball(.07,'#f6bd60',6);s.scale.set(.6,1,.6);W(s);seeds.push(s);}function W(o){A.add(o);}
const burrow=new THREE.Group();const mound=ball(1.2,'#9c6644',16);mound.scale.y=.5;const holeB=basic(new THREE.CircleGeometry(.35,14),'#3d2b1f');holeB.position.set(0,.3,1.1);holeB.rotation.x=-.2;burrow.add(mound,holeB);A.add(burrow);
const store=new THREE.Group();const room=ball(1.3,'#7f5539',14);room.scale.set(1.4,.7,1);room.material.side=THREE.BackSide;store.add(room);const pile=[];for(let i=0;i<30;i++){const s=ball(.08,'#f6bd60',6);s.position.set((Math.random()-.5)*1.4,-.6+Math.random()*.35,(Math.random()-.5)*.6);store.add(s);pile.push(s);}A.add(store);
const basket=new THREE.Group();const bk=cyl(.35,.28,.35,'#bc6c25',12);const hd=new THREE.Mesh(new THREE.TorusGeometry(.25,.03,6,16,Math.PI),M('#bc6c25'));hd.position.y=.18;basket.add(bk,hd);A.add(basket);
const cat=makeCat();A.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const owl=new THREE.Group();const ob=ball(.5,'#7f5539',12);const ow=[-1,1].map(s=>{const w=basic(new THREE.SphereGeometry(.12,8,6),'#ffd60a');w.position.set(s*.18,.15,.42);return w;});owl.add(ob,...ow);A.add(owl);
function base(){only(A);sky('#caf0f8',30,100);hemi.intensity=1.6;sun.intensity=2;[qm,bg,ck,xm,sw,burrow,store,basket,owl,cat,...seeds].forEach(o=>o.visible=false);H.visible=true;H.position.set(0,0,1);H.rotation.set(0,0,0);H.scale.setScalar(1);cheeks(1);H.userData.pouch.forEach(p=>p.visible=false);}
function cheeks(s){H.userData.ck.forEach(k=>k.scale.setScalar(s));}
const hop=t=>Math.abs(Math.sin(t*6))*.12;
return [
 (t,d)=>{base();const k=clamp(t/(d*.8));cheeks(lerp(1,1.7,ease(k)));H.scale.setScalar(1.4);H.position.set(0,0,1);seeds.forEach((s,i)=>{s.visible=i/12>k;s.position.set(-.5+(i%4)*.3,.05,1.9+Math.floor(i/4)*.15);});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(1.1,1.7,1);camAt([0,1.5,5],[0,.8,1]);},
 (t,d)=>{base();H.scale.setScalar(1.8);cheeks(1.6);H.userData.pouch.forEach(p=>{p.visible=true;p.scale.setScalar(lerp(.3,1,ease(clamp(t/1.2))));});H.rotation.y=.5;camAt([1.8,1.5,5],[0,.8,.8]);},
 (t,d)=>{base();H.scale.setScalar(1.8);cheeks(1.5);H.userData.pouch.forEach(p=>{p.visible=true;p.scale.set(1,1.3,1);});H.rotation.y=Math.PI/2.2;camAt([0,1.5,5.2],[0,.9,.8]);},
 (t,d)=>{base();H.position.set(.8,0,1);cheeks(1.7);cat.visible=true;cat.position.set(-.8,0,1);pose(cat,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.8,2,1);camAt([0,1.4,4.6],[0,1,1]);},
 (t,d)=>{base();H.position.set(-.4,0,1);cheeks(1.6);basket.visible=true;basket.position.set(.7,.2,1.2);K.pop(ck,t,.8,.5);ck.position.set(.7,1.3,1.2);camAt([0,1.2,3.8],[.1,.7,1]);},
 (t,d)=>{base();const k=clamp(t/(d*.9));seeds.forEach((s,i)=>{s.visible=i/12>k;s.position.set(-.8+(i%4)*.4,.05,1.8+Math.floor(i/4)*.2);});H.position.set(lerp(-.3,.3,Math.sin(t*3)*.5+.5),hop(t)*.3,1);cheeks(lerp(1,1.7,k));camAt([0,1.4,4.4],[0,.7,1.3]);},
 (t,d)=>{base();burrow.visible=true;burrow.position.set(-1.2,0,-.5);const k=clamp(t/(d*.6));H.position.set(lerp(1.5,-.6,k),hop(t),lerp(1.5,.7,k));H.rotation.y=-Math.PI/2*.8;cheeks(k<1?1.7:1);if(k>=1){seeds.forEach((s,i)=>{s.visible=i<8;s.position.set(-.2+(i%4)*.15,.05,.9+Math.floor(i/4)*.12);});H.rotation.y=Math.PI*.15;}camAt([.5,1.5,5],[0,.6,.6]);},
 (t,d)=>{base();H.visible=true;store.visible=true;store.position.set(0,1,0);H.position.set(.8,.42,0);H.scale.setScalar(.6);cheeks(1.3);pile.forEach((p,i)=>p.visible=i<Math.floor(lerp(10,30,clamp(t/d))));sky('#3d2b1f',10,40);hemi.intensity=1.2;camAt([0,1.2,3],[0,.7,0]);},
 (t,d)=>{base();owl.visible=true;owl.position.set(1.5,2.4,-.5);const k=clamp(t/(d*.8));H.position.set(lerp(1,-1.6,k),hop(t*1.5),1);H.rotation.y=-Math.PI/2;cheeks(1.7);burrow.visible=true;burrow.position.set(-2.4,0,0);sw.visible=true;sw.position.set(H.position.x+.3,1.1,1.3);bg.visible=true;bg.position.set(1.5,3.3,-.5);bg.scale.setScalar(.5);camAt([0,1.6,5.5],[-.3,1,0]);},
 (t,d)=>{base();cheeks(lerp(1,1.7,ease(clamp(t/1))));H.scale.setScalar(1.2);H.position.set(.5,hop(t)*.5,1.2);basket.visible=true;basket.position.set(.9,.2,1.3);cat.visible=true;cat.position.set(-1.2,0,.8);pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(.3,1.8,1);camAt([lerp(.2,0,t/d),1.4,lerp(4.4,5.4,ease(t/d))],[0,.9,1]);},
];}
