import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#caffbf','#fdffb6'));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const ic=new THREE.Group();const cone=new THREE.Mesh(new THREE.ConeGeometry(.15,.45,12),M('#d4a373'));cone.rotation.x=Math.PI;const s1=ball(.17,'#ffafcc',14);s1.position.y=.27;const s2=ball(.15,'#caf0f8',14);s2.position.y=.47;ic.add(cone,s1,s2);W.add(ic);
const bolt=new THREE.Group();for(let i=0;i<3;i++){const b=box(.08,.35,.08,'#ffd60a');b.position.set((i%2?.1:-.1),-i*.28,0);b.rotation.z=i%2?-.6:.6;bolt.add(b);}W.add(bolt);const bolt2=bolt.clone();W.add(bolt2);
const brain=K.brain();W.add(brain);const iceb=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.4,1.5),new THREE.MeshStandardMaterial({color:'#caf0f8',transparent:true,opacity:.5}));W.add(iceb);
const arch=new THREE.Mesh(new THREE.TorusGeometry(1.5,.25,12,30,Math.PI),M('#ffafcc'));W.add(arch);
const ves=cyl(.15,.15,2.6,'#d00000',16);ves.rotation.z=Math.PI/2;W.add(ves);
const cold=K.rings(3,'#4cc9f0');W.add(cold);const warm=K.rings(3,'#ff9f1c');W.add(warm);const red=K.rings(3,'#ef233c');W.add(red);
const tongue=ball(.7,'#ff8fab',20);tongue.scale.set(1.6,.45,.8);W.add(tongue);
const sig=[];for(let i=0;i<8;i++){const s=basic(new THREE.SphereGeometry(.06,6,4),'#ffd60a');W.add(s);sig.push(s);}
function base(){only(W);sky('#fdffb6',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,ic,bolt,bolt2,brain,iceb,arch,ves,cold,warm,red,tongue,...sig].forEach(o=>o.visible=false);ves.scale.set(1,1,1);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);}
function bolts(t){[bolt,bolt2].forEach((b,i)=>{b.visible=true;b.position.set((i?.55:-.55),2.0+Math.sin(t*10+i)*.04,1);b.rotation.z=(i?-.3:.3);});}
function diagram(){arch.visible=true;arch.position.set(.6,1.1,0);ves.visible=true;ves.position.set(.6,2.45,0);}
return [
 (t,d)=>{base();ic.visible=true;const k=t<1.2;pose(cat,k?{armR:2.4+Math.sin(t*12)*.2}:{shock:1,armL:-2.7,armR:2.7});ic.position.set(.25,k?1.05:.4,1.5);ic.visible=k;if(!k)bolts(t);camAt([0,1.6,4.4],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armL:-2.7,armR:2.7});cat.rotation.z=Math.sin(t*14)*.04;bolts(t);camAt([0,1.6,lerp(4.4,4,t/d)],[0,1.2,1]);},
 (t,d)=>{base();brain.visible=true;brain.position.set(.8,1.8,0);iceb.visible=true;iceb.position.copy(brain.position);iceb.material.opacity=.5*(1-clamp((t-.6)/.4));K.pop(xm,t,.9,.7);xm.position.set(.8,1.8,.9);pose(cat,{armR:2});cat.position.set(-1.2,0,1.6);cat.rotation.y=.4;camAt([0,1.8,6],[0,1.5,0]);},
 (t,d)=>{base();diagram();ves.material.color.set('#d00000');pose(cat,{armR:2});cat.position.set(-1.1,0,2.2);cat.rotation.y=.4;camAt([.2,1.8,6.6],[.2,1.6,0]);},
 (t,d)=>{base();diagram();const k=ease(clamp(t/.8));ves.scale.set(1,1,1);ves.scale.x=1-k*.6;ves.scale.z=1-k*.6;cold.visible=true;cold.position.set(.6,1.2,0);cold.rotation.x=Math.PI/2;cold.userData.tick(t,.8);pose(cat,{shock:1});cat.position.set(-1.1,0,2.2);cat.rotation.y=.4;camAt([.2,1.8,6.6],[.2,1.6,0]);},
 (t,d)=>{base();diagram();const k=ease(clamp(t/.5));ves.scale.x=lerp(.4,1.6,k);ves.scale.z=lerp(.4,1.6,k);red.visible=true;red.position.set(.6,2.45,.1);red.userData.tick(t,1);pose(cat,{shock:1,armsUp:.6});cat.position.set(-1.1,0,2.2);cat.rotation.y=.4;camAt([.2,1.8,6.6],[.2,1.6,0]);},
 (t,d)=>{base();ves.visible=true;ves.position.set(-.2,1.4,0);ves.scale.set(1.4,.5,1.4);brain.visible=true;brain.position.set(1.4,2.4,0);sig.forEach((s,i)=>{s.visible=true;const q=(t*.8+i/8)%1;s.position.set(lerp(-.2,1.4,q),lerp(1.4,2.4,q),.2);});qm.visible=t>.8;qm.scale.setScalar(.5);qm.position.set(1.4,3.4,0);
   pose(cat,{armL:-2.7,armR:2.7});cat.position.set(-1.2,0,2.2);cat.rotation.y=.4;camAt([.2,2,6.8],[0,1.8,0]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();diagram();tongue.visible=true;const k=ease(clamp(t/1));tongue.position.set(.6,lerp(.9,1.9,k),0);ves.scale.set(1,1,1);warm.visible=k>.9;warm.position.set(.6,2.2,0);warm.rotation.x=Math.PI/2;warm.userData.tick(t,.8);pose(cat,{armR:2});cat.position.set(-1.1,0,2.2);cat.rotation.y=.4;camAt([.2,1.8,6.6],[.2,1.6,0]);},
 (t,d)=>{base();ic.visible=true;ic.position.set(.25,1.05+Math.sin(t*2)*.03,1.5);pose(cat,{armR:2.4,armL:t>1?-2.4:-.35});cat.rotation.z=Math.sin(t*2)*.05;K.pop(ck,t,1,.6);ck.position.set(-.9,2.2,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.4,5.8,ease(t/d))],[0,1.2,1]);},
];}
