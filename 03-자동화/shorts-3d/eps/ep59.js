import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#bde0fe','#f8f9fa'));
function print(col,seed,loops){const g=new THREE.Group();const pad=ball(.9,'#ffcdb2',24);pad.scale.set(.8,1,.25);g.add(pad);const rs=[];for(let i=0;i<loops;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.12+i*.1,.018,6,40,Math.PI*(1.4+((seed*7+i*3)%5)*.12)),new THREE.MeshBasicMaterial({color:col}));r.position.set(Math.sin(seed+i)*.04,Math.cos(seed*2+i)*.05,.23);r.rotation.z=seed+i*.5;r.scale.set(.85,1+((seed+i)%3)*.05,1);g.add(r);rs.push(r);}g.userData.rs=rs;return g;}
const P1=print('#9d4edd',1,7),P2=print('#4361ee',4,7),P3=print('#e63946',8,6);[P1,P2,P3].forEach(p=>W.add(p));
const cat=makeCat();W.add(cat);const twin=makeCat();W.add(twin);
const womb=new THREE.Group();const wb=ball(1.3,'#ffc8dd',24);wb.material=new THREE.MeshStandardMaterial({color:'#ffc8dd',transparent:true,opacity:.35});womb.add(wb);const baby=makeCat();baby.scale.setScalar(.45);baby.position.set(0,-.55,0);womb.add(baby);W.add(womb);
const hand=new THREE.Group();const palm=ball(.35,'#ffcdb2',14);palm.scale.set(1,.8,.4);hand.add(palm);const fingers=[];for(let i=0;i<4;i++){const f=cyl(.07,.07,.4,'#ffcdb2',10);f.position.set(-.21+i*.14,.42,0);hand.add(f);fingers.push(f);}W.add(hand);
const cup=new THREE.Group();const cc=cyl(.25,.2,.5,'#ffd166',16);cup.add(cc);W.add(cup);
const stamp=new THREE.Group();const sh=cyl(.08,.08,.5,'#6f4518',10);sh.position.y=.35;const sb=cyl(.3,.3,.15,'#e63946',20);stamp.add(sh,sb);W.add(stamp);const mark=print('#e63946',3,5);mark.scale.setScalar(.6);W.add(mark);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),hr=K.heart();[qm,bg,ck,xm,hr].forEach(o=>W.add(o));
function base(){only(W);sky('#f8f9fa',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,hr,P1,P2,P3,twin,womb,hand,cup,stamp,mark].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});}
function grow(p,k){p.userData.rs.forEach((r,i)=>{r.visible=k*p.userData.rs.length>i;});}
return [
 (t,d)=>{base();cat.visible=false;[P1,P2,P3].forEach((p,i)=>{p.visible=true;p.scale.setScalar(.6);p.position.set((i-1)*1.25,1.6,1);p.rotation.y=Math.sin(t+i)*.2;grow(p,1);});K.pop(bg,t,1.4,.5);bg.position.set(0,2.7,1);camAt([0,1.6,5],[0,1.5,1]);},
 (t,d)=>{base();cat.position.set(-.6,0,1);twin.visible=true;twin.position.set(.6,0,1);pose(cat,{shock:1,armL:-1.4});pose(twin,{shock:1,armR:1.4});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(0,2.2,1);camAt([0,1.5,4.8],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;womb.visible=true;womb.position.set(0,1.5,1);baby.rotation.y=Math.sin(t)*.5;pose(baby,{squat:.6,armL:-.5+Math.sin(t*2)*.3,armR:.5});hr.visible=true;hr.scale.setScalar(.3);hr.position.set(1.4,2.6,1);camAt([0,1.6,5],[0,1.5,1]);},
 (t,d)=>{base();cat.visible=false;P1.visible=true;P1.position.set(0,1.6,1);P1.scale.setScalar(.85);grow(P1,clamp(t/(d*.8)));camAt([0,1.6,4.2],[0,1.5,1]);},
 (t,d)=>{base();cat.visible=false;womb.visible=true;womb.position.set(0,1.5,1);baby.rotation.y=t*1.2;pose(baby,{armL:-1.5+Math.sin(t*3),armR:1.5-Math.sin(t*3),walk:t*3});camAt([0,1.6,5],[0,1.5,1]);},
 (t,d)=>{P1.scale.setScalar(1);base();cat.visible=false;[P1,P2].forEach((p,i)=>{p.visible=true;p.scale.setScalar(.6);p.position.set(i?.75:-.75,1.6,1);grow(p,clamp(t/(d*.8)));});camAt([0,1.6,4.8],[0,1.5,1]);},
 (t,d)=>{base();cat.position.set(-.8,0,1);twin.visible=true;twin.position.set(.8,0,1);[P1,P3].forEach((p,i)=>{p.visible=true;p.scale.setScalar(.45);p.position.set(i?.8:-.8,2.4,1);grow(p,1);});K.pop(xm,t,.9,.4);xm.position.set(0,2.4,1);camAt([0,1.7,5.2],[0,1.4,1]);},
 (t,d)=>{[P1,P3].forEach(p=>p.scale.setScalar(1));base();cat.visible=false;hand.visible=true;hand.position.set(0,1.3,1.3);const k=ease(clamp(t/1));fingers.forEach((f,i)=>{f.rotation.x=k*.9;f.position.z=k*.15;});cup.visible=true;cup.position.set(.55,1.35,1.3);K.pop(ck,t,1.2,.5);ck.position.set(1,2.4,1.3);camAt([0,1.7,4],[0,1.5,1.3]);},
 (t,d)=>{base();cat.visible=false;P1.visible=true;P1.position.set(0,1.6,1);grow(P1,1);P1.scale.setScalar(lerp(.6,.8,t/d));K.pop(ck,t,.8,.5);ck.position.set(1,2.4,1);camAt([0,1.6,4.6],[0,1.5,1]);},
 (t,d)=>{P1.scale.setScalar(1);base();cat.position.set(-.7,0,1);pose(cat,{armsUp:t>1?1:.3});stamp.visible=true;const k=Math.abs(Math.sin(Math.min(t,1.1)*Math.PI/1.1*1));stamp.position.set(.6,1.1+(t<1.1?k*.5:.6),1.4);mark.visible=t>.6;mark.rotation.x=-Math.PI/2;mark.position.set(.6,.03,1.4);K.pop(ck,t,1.2,.6);ck.position.set(-.7,2.2,1);camAt([lerp(.2,0,t/d),1.8,lerp(4.4,5.4,ease(t/d))],[0,1,1.2]);},
];}
