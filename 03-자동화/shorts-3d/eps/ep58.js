import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffcad4','#fff0f3'));
const cat=makeCat();W.add(cat);
const L=new THREE.Group();const leg=cyl(.45,.38,3,'#f6b26b',20);leg.rotation.z=Math.PI/2;leg.material=new THREE.MeshStandardMaterial({color:'#f6b26b',transparent:true,opacity:.35});L.add(leg);
const nerve=cyl(.06,.06,3.2,'#ffd60a',8);nerve.material=new THREE.MeshBasicMaterial({color:'#ffd60a'});nerve.rotation.z=Math.PI/2;L.add(nerve);
const vessel=cyl(.08,.08,3.2,'#e63946',8);vessel.material=new THREE.MeshBasicMaterial({color:'#e63946'});vessel.rotation.z=Math.PI/2;vessel.position.z=-.2;L.add(vessel);
const sig=[];for(let i=0;i<8;i++){const s=basic(new THREE.SphereGeometry(.09,8,6),'#fff3b0');L.add(s);sig.push(s);}
const blood=[];for(let i=0;i<8;i++){const s=ball(.07,'#ef233c',6);L.add(s);blood.push(s);}
const weight=new THREE.Group();const wb=box(1,.6,.9,'#495057');weight.add(wb);L.add(weight);
const plug=new THREE.Group();const pb=box(.5,.4,.4,'#adb5bd');const pr=[-1,1].map(s=>{const p=box(.05,.2,.05,'#ffd60a');p.position.set(s*.1,-.3,0);return p;});plug.add(pb,...pr);L.add(plug);
W.add(L);
const sparks=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.07),new THREE.MeshBasicMaterial({color:'#ffd60a'}));W.add(s);sparks.push(s);}
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
const brain=K.brain();W.add(brain);
function base(){only(W);sky('#fff0f3',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,L,brain,weight,plug,...sparks,...sig,...blood].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});nerve.material.color.set('#ffd60a');}
function zap(t,x,y,z,r=.6,n=14){sparks.forEach((s,i)=>{s.visible=i<n;const a=i/n*Math.PI*2+t*4;const q=(t*2.5+i*.17)%1;s.position.set(x+Math.cos(a)*r*q,y+Math.abs(Math.sin(a))*r*q*1.3,z+Math.sin(a)*.3);s.rotation.y=t*5;});}
function showL(){L.visible=true;L.scale.setScalar(.75);L.position.set(0,1.4,1);cat.visible=false;}
function flow(arr,t,sp,on=true){arr.forEach((s,i)=>{s.visible=on;const q=((t*sp+i/arr.length)%1);s.position.set(lerp(-1.5,1.5,q),0,s===blood[i]?-.2:0);});}
return [
 (t,d)=>{base();if(t<d*.4){pose(cat,{squat:.9});}else{pose(cat,{shock:1,armL:-.5,armR:.5});cat.position.x=Math.sin(t*30)*.03;zap(t,0,.2,1.2,.6);}camAt([0,1.4,4.4],[0,1.05,1]);},
 (t,d)=>{base();showL();flow(sig,t,.5);camAt([0,1.6,4.4],[0,1.4,1]);},
 (t,d)=>{base();showL();weight.visible=true;const k=ease(clamp(t/1));weight.position.set(0,lerp(1.4,.5,k),0);nerve.scale.set(1,1,1);flow(sig,t,.5);sig.forEach(s=>{if(Math.abs(s.position.x)<.4)s.visible=false;});camAt([0,1.8,4.6],[0,1.5,1]);},
 (t,d)=>{base();showL();weight.visible=true;weight.position.set(0,.5,0);flow(blood,t,.2);blood.forEach(s=>{if(s.position.x>-.3)s.visible=false;});flow(sig,t,.15);sig.forEach(s=>{if(s.position.x>-.4)s.visible=false;});K.pop(xm,t,.8,.5);xm.position.set(1.2,2.6,1);camAt([0,1.8,4.6],[0,1.5,1]);},
 (t,d)=>{base();pose(cat,{squat:.1});cat.userData.lL.rotation.x=Math.sin(t*2)*.15;cat.userData.eyes.forEach(e=>e.scale.set(1,.6,1));qm.visible=true;qm.scale.setScalar(.45);qm.position.set(.7,1.1,1.3);camAt([0,1.4,4.4],[0,1.05,1]);},
 (t,d)=>{cat.userData.lL.rotation.x=0;base();pose(cat,{shock:1,armL:-1.4,armR:1.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();showL();weight.visible=true;const k=ease(clamp(t/1));weight.position.set(0,lerp(.6,2.2,k),0);plug.visible=false;flow(sig,t,.5);flow(blood,t,.4);nerve.material.color.set(k>.8?'#fff3b0':'#ffd60a');camAt([0,1.8,4.6],[0,1.6,1]);},
 (t,d)=>{base();showL();flow(sig,t*2.5,.9);sig.forEach(s=>s.scale.setScalar(1.4));zap(t,0,1.4,1.3,1.2);nerve.material.color.set(Math.sin(t*20)>0?'#ffffff':'#ffd60a');K.pop(bg,t,.4,.5);bg.position.set(1.5,2.4,1);camAt([0,1.6,4.6],[0,1.4,1]);},
 (t,d)=>{sig.forEach(s=>s.scale.setScalar(1));base();pose(cat,{walk:t*3});cat.position.x=Math.sin(t*1.5)*.5;cat.rotation.y=Math.cos(t*1.5)*.5;if(t<d*.4)zap(t,cat.position.x,.2,1.2,.4,6);K.pop(ck,t,d*.6,.5);ck.position.set(.9,2.1,1);camAt([0,1.5,4.6],[0,1.15,1]);},
 (t,d)=>{base();const k=t/d;showL();L.visible=k<.45;cat.visible=k>=.45;if(k<.45){plug.visible=true;plug.position.set(-1.8+ease(clamp(t/1))*.3,0,0);plug.rotation.z=-Math.PI/2;flow(sig,t,.8);zap(t,-1.4,1.4,1.3,.5,8);camAt([0,1.6,4.6],[0,1.4,1]);}else{pose(cat,{armsUp:1});K.pop(ck,t,d*.5,.6);ck.position.set(.9,2.1,1);camAt([0,1.6,lerp(4.4,5.6,k)],[0,1.2,1]);}},
];}
