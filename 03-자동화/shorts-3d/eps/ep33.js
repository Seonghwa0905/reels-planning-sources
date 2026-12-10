import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());const fl=box(30,.2,30,'#e9c46a');fl.position.y=-.1;W.add(fl);
const frame=new THREE.Group();const fb=box(2.6,3.2,.12,'#6f4518');fb.position.y=1.6;const glass=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.9),new THREE.MeshBasicMaterial({color:'#caf0f8',transparent:true,opacity:.22,side:THREE.DoubleSide}));glass.position.set(0,1.6,.07);
fb.material=fb.material.clone();frame.add(glass);W.add(frame);
const border=[[0,3.1,2.6,.15],[0,.1,2.6,.15],[-1.25,1.6,.15,3.1],[1.25,1.6,.15,3.1]].map(([x,y,w,h])=>{const b=box(w,h,.15,'#6f4518');b.position.set(x,y,0);frame.add(b);return b;});
const cat=makeCat();W.add(cat);const ref=makeCat();W.add(ref);const ghost=makeCat();ghost.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.4;}});W.add(ghost);
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const aR=arrow(.6,'#ef476f',.06),aR2=arrow(.6,'#ef476f',.06),aF=arrow(.7,'#4361ee',.07),aF2=arrow(.7,'#4361ee',.07);[aR,aR2,aF,aF2].forEach(a=>W.add(a));
const floorM=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({color:'#caf0f8',transparent:true,opacity:.35}));floorM.rotation.x=-Math.PI/2;floorM.position.y=.01;W.add(floorM);
const under=new THREE.Group();W.add(under);const ref2=makeCat();under.add(ref2);
function base(){only(W);sky('#fefae0',30,80);hemi.intensity=1.5;frame.visible=true;fl.visible=true;[qm,bg,ck,ghost,aR,aR2,aF,aF2,floorM,under].forEach(o=>o.visible=false);
 cat.visible=ref.visible=true;cat.position.set(0,0,1.3);cat.rotation.set(0,Math.PI,0);cat.scale.set(1.15,1.15,1.15);ref.position.set(0,0,-1.3);ref.rotation.set(0,Math.PI,0);ref.scale.set(1.15,1.15,-1.15);}
function both(p){pose(cat,p);pose(ref,p);}
const view=(z=4.6)=>camAt([2.4,1.8,z],[-.2,1.2,0]);
return [
 (t,d)=>{base();both({});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.7,2.2,1.3);view(lerp(5.4,4.8,t/d));},
 (t,d)=>{base();const k=ease(clamp((t-.3)/.5));both({armR:.35+k*2});view();},
 (t,d)=>{base();both({armR:2.3});aR.visible=aR2.visible=true;aR.position.set(-.6,2.3,1.3);aR.rotation.z=Math.PI/2;aR2.position.set(-.6,2.3,-1.3);aR2.rotation.z=Math.PI/2;view();},
 (t,d)=>{base();ref.visible=false;frame.visible=false;cat.rotation.y=0;cat.position.set(0,0,1.3);pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1.3);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5,4.5,t/d)],[0,1.1,1.2]);},
 (t,d)=>{base();both({});aF.visible=aF2.visible=true;aF.position.set(0,2.4,1.3);aF.rotation.x=-Math.PI/2;aF2.position.set(0,2.4,-1.3);aF2.rotation.x=Math.PI/2;const s=1+Math.sin(t*5)*.08;aF.scale.setScalar(s);aF2.scale.setScalar(s);view(5);},
 (t,d)=>{base();both({});const k=Math.sin(t*2)*.25;cat.position.z=1.0+k;ref.position.z=-(1.0+k);camAt([4.6,1.5,.3],[0,1.1,0]);},
 (t,d)=>{base();both({armR:2.3});ghost.visible=true;const k=ease(clamp(t/1.2));ghost.position.set(0,0,lerp(1.3,-1.3,k));ghost.rotation.set(0,lerp(Math.PI,0,k),0);pose(ghost,{armR:2.3});ref.visible=t<.2||t>1.4;view(5.2);},
 (t,d)=>{base();frame.visible=false;ref.visible=false;fl.visible=false;floorM.visible=true;floorM.material.opacity=.45;under.visible=true;under.scale.set(1,-1,1);ref2.position.set(0,0,0);ref2.rotation.set(0,0,0);pose(ref2,{});cat.rotation.set(0,0,0);cat.position.set(0,0,0);pose(cat,{});cat.userData.torso.rotation.x=.25;camAt([0,1.1,5.2],[0,0,0]);},
 (t,d)=>{cat.userData.torso.rotation.x=0;base();frame.visible=true;cat.rotation.y=-.7;cat.position.set(.6,0,1.5);pose(cat,{armR:2.7});ref.position.set(.6,0,-1.5);ref.rotation.y=-Math.PI+.7;pose(ref,{armR:2.7});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(1.2,2.2,1.5);view(5);},
 (t,d)=>{base();const k=ease(clamp(t/.8));cat.position.z=lerp(1.3,.6,k);ref.position.z=-lerp(1.3,.6,k);both({armsUp:1});K.pop(ck,t,1,.6);ck.position.set(1.2,2.8,0);camAt([lerp(2.4,3,t/d),1.8,lerp(4.6,5.6,ease(t/d))],[-.2,1.3,0]);},
];}
