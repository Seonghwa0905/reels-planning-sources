import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#bde0fe','#e7ecef'));
const cat=makeCat();W.add(cat);
const wh=[];const wm=new THREE.MeshBasicMaterial({color:'#ffffff'});
for(const s of[-1,1])for(let i=0;i<3;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(.55,.012,.012),wm);w.geometry.translate(s*.275,0,0);w.position.set(s*.16,.78-i*.05,.52);w.rotation.z=s*(.15-i*.15);cat.userData.torso.add(w);wh.push(w);}
const tips=wh.map(()=>{const t=basic(new THREE.SphereGeometry(.03,6,4),'#ffd60a');W.add(t);return t;});
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const nerves=[];for(let i=0;i<6;i++){const n=cyl(.012,.012,.5,'#ffd60a');W.add(n);nerves.push(n);}
const wind=[];for(let i=0;i<14;i++){const w=basic(new THREE.BoxGeometry(.5,.02,.02),'#90e0ef');w.userData={y:.8+Math.random()*1.4,z:(Math.random()-.5)*2,o:Math.random()};W.add(w);wind.push(w);}
const guides=[0,1].map(()=>{const g=basic(new THREE.BoxGeometry(.02,1.6,.02),'#ef476f');W.add(g);return g;});
const wallL=box(1.5,2.5,.4,'#6c757d'),wallR=box(1.5,2.5,.4,'#6c757d');W.add(wallL,wallR);
const obs=[0,1,2].map(i=>{const o=box(.6,.8,.6,'#495057');W.add(o);return o;});
const stars=[0,1,2].map(()=>{const s=basic(new THREE.OctahedronGeometry(.1),'#ffd60a');W.add(s);return s;});
const radar=K.rings(3,'#2dc653');W.add(radar);const sens=K.rings(2,'#ffd60a');W.add(sens);
function base(){only(W);sky('#e7ecef',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,wallL,wallR,radar,sens,...tips,...nerves,...wind,...guides,...obs,...stars].forEach(o=>o.visible=false);wh.forEach(w=>{w.visible=true;w.rotation.y=0;});wm.color.set('#ffffff');
 cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);}
const tipPos=(w)=>{const v=new THREE.Vector3(Math.sign(w.geometry.boundingBox?1:1),0,0);w.updateWorldMatrix(true,false);const s=w.position.x>0?1:-1;return new THREE.Vector3(s*.55,0,0).applyMatrix4(w.matrixWorld);};
function glowTips(t){wh.forEach((w,i)=>{tips[i].visible=true;tips[i].position.copy(tipPos(w));tips[i].scale.setScalar(1+Math.sin(t*8+i)*.4);});}
function wiggle(t,a){wh.forEach((w,i)=>w.rotation.y=Math.sin(t*12+i)*a);}
return [
 (t,d)=>{base();pose(cat,{});wm.color.set(t%1<.5?'#ffffff':'#ffd60a');qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.9,1.9,1);camAt([0,1.6,lerp(4.8,3.8,ease(t/d))],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{});wm.color.set('#ffd60a');cat.updateMatrixWorld(true);glowTips(t);camAt([0,1.5,3.4],[0,1.15,1]);},
 (t,d)=>{base();pose(cat,{});wm.color.set('#ffd60a');cat.updateMatrixWorld(true);nerves.forEach((n,i)=>{n.visible=true;const s=i<3?-1:1;n.position.set(s*.12,1.12-(i%3)*.04,1.2);n.rotation.set(Math.PI/2,0,s*.4);n.scale.y=Math.min(1,t*.8);});camAt([.8,1.5,3.2],[0,1.1,1]);},
 (t,d)=>{base();pose(cat,{});cat.rotation.y=lerp(0,-.8,ease(clamp((t-.6)/.6)));wiggle(t,.35);wind.forEach(w=>{w.visible=true;const q=(t*.8+w.userData.o)%1;w.position.set(4-q*8,w.userData.y,1+w.userData.z);});camAt([0,1.6,4.2],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{});cat.updateMatrixWorld(true);const k=ease(clamp(t/.8));guides.forEach((g,i)=>{g.visible=true;g.position.set((i?1:-1)*.72,.8,1.3);g.scale.y=k;});camAt([0,1.4,4],[0,1,1]);},
 (t,d)=>{base();wallL.visible=wallR.visible=true;wallL.position.set(-1.25,1.25,-.5);wallR.position.set(1.25,1.25,-.5);const k=clamp(t/(d*.8));pose(cat,{walk:t*5});cat.rotation.y=Math.PI;cat.position.set(0,0,lerp(2,-.5,k));wiggle(t,.15);camAt([1.5,2.2,4.5],[0,1,0]);},
 (t,d)=>{base();sky('#14213d',10,30);hemi.intensity=.5;wm.color.set('#ffd60a');pose(cat,{walk:t*5});cat.position.set(lerp(-2,2,t/d),0,1);cat.rotation.y=Math.PI/2+Math.sin(t*2)*.3;obs.forEach((o,i)=>{o.visible=true;o.position.set(-1+i*1.2,.4,i%2?.1:1.9);});wiggle(t,.25);cat.updateMatrixWorld(true);glowTips(t);camAt([0,3,6],[0,.8,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();wh.forEach(w=>w.visible=false);wallL.visible=true;wallL.position.set(1.4,1.25,1);wallL.rotation.y=Math.PI/2;const k=clamp(t/.9);pose(cat,k<1?{walk:t*6}:{shock:1});cat.rotation.y=Math.PI/2;cat.position.set(lerp(-1.5,.85,k)-(k>=1?.15:0),0,1);
   if(k>=1)stars.forEach((s,i)=>{s.visible=true;const a=t*4+i*2.1;s.position.set(.7+Math.cos(a)*.4,2,1+Math.sin(a)*.4);});camAt([0,1.8,5],[.2,1.1,1]);},
 (t,d)=>{wallL.rotation.y=0;base();pose(cat,{armsUp:1});wm.color.set('#ffd60a');radar.visible=true;radar.position.set(0,1.15,1.6);radar.userData.tick(t,1.4);K.pop(ck,t,.9,.6);ck.position.set(1,2.2,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.4,6,ease(t/d))],[0,1.2,1]);},
];}
