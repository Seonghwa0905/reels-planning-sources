import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffe5d9','#fff1e6'));
const table=box(3,.1,1.4,'#bc6c25');table.position.set(0,.9,1.9);W.add(table);[[-1.3,-.55],[1.3,-.55],[-1.3,.55],[1.3,.55]].forEach(([x,z])=>{const l=box(.1,.9,.1,'#99582a');l.position.set(x,.45,1.9+z);W.add(l);});
const cat=makeCat();W.add(cat);
const pin=new THREE.Group();const p1=box(.08,.22,.06,'#4cc9f0');p1.position.x=-.05;const p2=p1.clone();p2.position.x=.05;pin.add(p1,p2);pin.position.set(0,.86,.55);cat.userData.torso.add(pin);
const apple=ball(.22,'#e63946',16);const stem=cyl(.02,.02,.1,'#6f4518');stem.position.y=.24;apple.add(stem);W.add(apple);
const onion=ball(.22,'#f8edeb',16);onion.scale.y=.9;const tip=new THREE.Mesh(new THREE.ConeGeometry(.06,.18,8),M('#cdb4db'));tip.position.y=.25;onion.add(tip);W.add(onion);
const straw=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,10),M('#ef233c'));straw.rotation.x=Math.PI;const leaf=cyl(.1,.1,.04,'#2dc653',8);leaf.position.y=-.16;straw.add(leaf);W.add(straw);
const cup=new THREE.Group();const cb=cyl(.16,.13,.3,'#ffffff',14);const cf=cyl(.15,.15,.02,'#6f4518',14);cf.position.y=.15;cup.add(cb,cf);W.add(cup);
const tongue=ball(.8,'#ff8fab',20);tongue.scale.set(1,.15,1.3);W.add(tongue);
const tastes=[];['#ffd6ff','#ffffff','#fff3b0','#adb5bd','#f4a261'].forEach((col,i)=>{const t=ball(.14,col,10);W.add(t);tastes.push(t);});
const puffs=[];for(let i=0;i<10;i++){const p=basic(new THREE.SphereGeometry(.07,8,6),'#ffb3c6',.8);p.userData.o=i/10;W.add(p);puffs.push(p);}
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat(),sc=K.scarf();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));cat.userData.torso.add(sc);
function base(){only(W);sky('#fff1e6',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,apple,onion,straw,cup,tongue,...tastes,...puffs,pin,sc].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});}
const chew=t=>{cat.userData.oMouth&&(cat.userData.oMouth.visible=Math.sin(t*10)>0);};
const smell=(t,y0,y1)=>puffs.forEach(p=>{p.visible=true;const q=(t*.7+p.userData.o)%1;p.position.set(Math.sin(q*9+p.userData.o*20)*.12,lerp(y0,y1,q),1.62);});
return [
 (t,d)=>{base();pin.visible=true;apple.visible=onion.visible=true;apple.position.set(-.6,1.17,1.9);onion.position.set(.6,1.17,1.9);pose(cat,{armL:-1.2,armR:1.2});chew(t);qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.85,2.1,1);camAt([0,1.7,4.6],[0,1.25,1.3]);},
 (t,d)=>{base();pose(cat,{shock:1,armL:-1.4,armR:1.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;tongue.visible=true;tongue.position.set(0,1,1);tongue.rotation.y=t*.3;camAt([0,2.6,3.6],[0,1,1]);},
 (t,d)=>{base();cat.visible=false;tongue.visible=true;tongue.position.set(0,1,1);tastes.forEach((s,i)=>{const a=i/5*Math.PI*2+t*.3;s.visible=t>i*.35;s.position.set(Math.cos(a)*.45,1.2,1+Math.sin(a)*.6);s.scale.setScalar(t<i*.35+.3?ease((t-i*.35)/.3):1);});camAt([0,2.6,3.6],[0,1,1]);},
 (t,d)=>{base();straw.visible=cup.visible=true;straw.position.set(-.55,1.15,1.9);cup.position.set(.55,1.1,1.9);smell(t,1.2,1.75);puffs.forEach(p=>p.position.x+=p.userData.o>.5?.5:-.5);pose(cat,{});camAt([0,1.6,4.2],[0,1.3,1.3]);},
 (t,d)=>{base();apple.visible=true;apple.position.set(.2,1.17,1.9);pose(cat,{});chew(t);smell(t,1.45,1.75);camAt([1.6,1.7,4.3],[0,1.35,1.2]);},
 (t,d)=>{base();pin.visible=true;pose(cat,{armR:1.1});chew(t);puffs.forEach(p=>{p.visible=true;const q=(t*.7+p.userData.o)%1;p.position.set(Math.sin(q*9)*.1,1.45+Math.min(q,.3)*1,1.62);});xm.visible=true;xm.scale.setScalar(.4);xm.position.set(.55,1.85,1.3);camAt([1.4,1.7,4.3],[0,1.35,1.1]);},
 (t,d)=>{base();sc.visible=true;sw.visible=true;sw.position.set(.45,1.65,1.2);pose(cat,{squat:.1,armL:-.2,armR:.2});cat.position.x=Math.sin(t*30)*.02;apple.visible=true;apple.position.set(.6,1.17,1.9);if(t%1.4>1.1){cat.userData.torso.rotation.x=.3;}else cat.userData.torso.rotation.x=0;camAt([0,1.5,4.4],[0,1.2,1.2]);},
 (t,d)=>{cat.userData.torso.rotation.x=0;base();straw.visible=cup.visible=apple.visible=true;straw.position.set(-.8,1.15,1.9);cup.position.set(.8,1.1,1.9);apple.position.set(0,1.17,2.1);smell(t,1.2,1.75);pose(cat,{armsUp:.4});K.pop(bg,t,.8,.6);bg.position.set(.85,1.35,1);camAt([0,1.6,4.4],[0,1.25,1.3]);},
 (t,d)=>{base();straw.visible=true;straw.position.set(0,1.15,1.9);smell(t,1.2,1.75);pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(.95,2.1,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.2,5.4,ease(t/d))],[0,1.25,1.2]);},
];}
