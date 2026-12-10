import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#d8e2dc','#ffe5d9'));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const pop=K.rings(3,'#ffd60a');W.add(pop);
const J=new THREE.Group();W.add(J);const boneA=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1.6,8,16),M('#fefae0'));boneA.rotation.z=Math.PI/2;const boneB=boneA.clone();J.add(boneA,boneB);
const fluid=new THREE.Mesh(new THREE.SphereGeometry(.5,20,16),new THREE.MeshStandardMaterial({color:'#90e0ef',transparent:true,opacity:.45}));J.add(fluid);
const cap=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1,20,1,true),new THREE.MeshStandardMaterial({color:'#ffafcc',transparent:true,opacity:.25,side:THREE.DoubleSide}));cap.rotation.z=Math.PI/2;J.add(cap);
const bub=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.9}));J.add(bub);
function joint(gap,b){J.visible=true;boneA.position.x=-1.15-gap/2;boneB.position.x=1.15+gap/2;fluid.scale.set(1+gap*1.2,1,1);cap.scale.set(1,1+gap,1);bub.visible=b>0;bub.scale.setScalar(Math.max(.01,b));}
const paws=[ball(.45,'#f0a050',16),ball(.45,'#f0a050',16)];paws.forEach(p=>W.add(p));
const glasses=new THREE.Group();for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.12,.02,6,16),M('#212529'));r.position.set(s*.26,.96,.5);glasses.add(r);}cat.userData.torso.add(glasses);
const foam=[];for(let i=0;i<10;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8}));f.userData.v=new THREE.Vector3().randomDirection();W.add(f);foam.push(f);}
function base(){only(W);sky('#ffe5d9',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,pop,...paws,...foam].forEach(o=>o.visible=false);J.visible=false;glasses.visible=false;cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);}
function crack(t,t0){const k=t>t0&&t<t0+.15;pose(cat,{armL:-1.1+(k?.2:0),armR:1.1-(k?.2:0)});if(t>t0){pop.visible=true;pop.position.set(0,.8,1.5);pop.userData.tick(t-t0,.5);}}
const view=()=>camAt([0,1.4,5.2],[0,1.1,.4]);
return [
 (t,d)=>{base();crack(t,.9);qm.visible=t>1.4;qm.scale.setScalar(.5);qm.position.set(.8,1.95,1);camAt([0,1.6,4.6],[0,1.1,1]);},
 (t,d)=>{base();J.scale.setScalar(.6);J.position.set(.7,2.2,-.3);joint(lerp(.6,0,ease(clamp(t/.6))),0);K.pop(xm,t,.9,.6);xm.position.set(.7,2.2,.3);pose(cat,{armR:2});cat.position.set(-1.1,0,2.1);cat.rotation.y=.4;camAt([.3,1.8,6.6],[.3,1.7,0]);},
 (t,d)=>{base();J.scale.setScalar(.6);J.position.set(.7,2.2,-.3);joint(.05,0);fluid.material.opacity=.45+Math.sin(t*4)*.15;pose(cat,{armR:2});cat.position.set(-1.1,0,2.1);cat.rotation.y=.4;camAt([.3,1.8,6.6],[.3,1.7,0]);},
 (t,d)=>{base();J.scale.setScalar(.6);J.position.set(.7,2.2,-.3);joint(lerp(.05,.45,ease(clamp(t/1))),0);pose(cat,{armL:-1.5,armR:1.5});cat.position.set(-1.1,0,2.1);cat.rotation.y=.4;camAt([.3,1.8,6.6],[.3,1.7,0]);},
 (t,d)=>{base();J.scale.setScalar(.6);J.position.set(.7,2.2,-.3);const b=ease(clamp((t-.3)/.15));joint(.45,b);if(t>.3){pop.visible=true;pop.position.set(.7,2.2,0);pop.userData.tick(t-.3,.6);}pose(cat,{shock:t>.35?1:0});cat.position.set(-1.1,0,2.1);cat.rotation.y=.4;camAt([.3,1.8,6.6],[.3,1.7,0]);},
 (t,d)=>{base();J.scale.setScalar(.6);J.position.set(.7,2.2,-.3);joint(.45,1+Math.sin(t*20)*.05);pop.visible=true;pop.position.set(.7,2.2,0);pop.userData.tick(t,1.3);pose(cat,{armL:-2.7,armR:2.7});cat.position.set(-1.1,0,2.1);cat.rotation.y=.4;camAt([.3,1.8,6.6],[.3,1.7,0]);},
 (t,d)=>{base();pose(cat,{armL:-1.1,armR:1.1});cat.rotation.z=Math.sin(t*10)*.03;K.pop(xm,t,1,.4);xm.position.set(0,.85,1.6);qm.visible=t>1.2;qm.scale.setScalar(.5);qm.position.set(.8,1.95,1);camAt([0,1.6,4.6],[0,1.1,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();glasses.visible=true;pose(cat,{armL:-1,armR:1});cat.position.set(0,0,0);paws.forEach((p,i)=>{p.visible=true;p.position.set((i?.9:-.9),1.1,1.4);p.scale.setScalar(1+Math.sin(t*2)*.02);});K.pop(ck,t,1.2,.5);ck.position.set(0,1.9,1.4);camAt([0,1.6,5],[0,1.2,.8]);},
 (t,d)=>{base();J.position.set(.9,2.2,-.5);J.scale.setScalar(.6);joint(.45,t<.6?1:0);if(t>=.6)foam.forEach(f=>{f.visible=true;const q=clamp((t-.6)/1);f.position.copy(J.position).addScaledVector(f.userData.v,q*.8);f.material.opacity=.8*(1-q);});crack(t,.6);cat.position.set(-.4,0,1);
   K.pop(ck,t,1.2,.6);ck.position.set(-1.2,2.1,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.8,6,ease(t/d))],[0,1.3,.6]);},
];}
