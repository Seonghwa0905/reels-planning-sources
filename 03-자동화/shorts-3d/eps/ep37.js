import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#e9c46a',160));
const dunes=[];[[-6,-10,5],[5,-14,7],[12,-22,9],[-14,-20,8],[0,-30,12]].forEach(([x,z,r])=>{const d=ball(r,'#f4a261',20);d.scale.y=.25;d.position.set(x,-.2,z);A.add(d);dunes.push(d);});
const cac=new THREE.Group();const c1=cyl(.25,.25,2.2,'#2a9d8f',10);c1.position.y=1.1;const c2=cyl(.15,.15,.8,'#2a9d8f',8);c2.position.set(.4,1.3,0);c2.rotation.z=-.6;cac.add(c1,c2);cac.position.set(2.6,0,-2);A.add(cac);
const sunB=basic(new THREE.SphereGeometry(1.2,20,14),'#ffd60a');A.add(sunB);const moon=basic(new THREE.SphereGeometry(.8,20,14),'#f1faee');A.add(moon);
const st=K.stars(160,90);A.add(st);
const cat=makeCat();A.add(cat);const coat=K.coat('#6d597a');cat.userData.torso.add(coat);const scarf=K.scarf();cat.userData.torso.add(scarf);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const heat=[];for(let i=0;i<8;i++){const a=arrow(1,'#ff6b35',.06);a.userData.x=(i-3.5)*.9;A.add(a);heat.push(a);}
const cld=[];for(let i=0;i<3;i++){const cl=K.cloud();cl.position.set(-3+i*3,5,-2);A.add(cl);cld.push(cl);}
const thermo=new THREE.Group();const tb=box(.35,2,.1,'#ffffff');tb.position.y=1;const tl=box(.18,1,.12,'#e63946');const tbulb=ball(.22,'#e63946');tbulb.position.y=.05;tl.position.z=.08;tbulb.position.z=.05;thermo.add(tb,tl,tbulb);thermo.scale.setScalar(.6);A.add(thermo);
const setT=k=>{tl.scale.y=Math.max(.05,k);tl.position.y=.1+k*.5;tl.material.color.set(k>.5?'#e63946':'#4361ee');tbulb.material.color.set(k>.5?'#e63946':'#4361ee');};
function day(){only(A);sky('#90e0ef',40,140);hemi.intensity=1.6;sun.intensity=2.4;[qm,bg,ck,xm,sw,moon,st,thermo,coat,scarf,...heat,...cld].forEach(o=>o.visible=false);sunB.visible=true;sunB.position.set(-4,7,-12);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);}
function night(){day();sky('#1b1f3b',40,140);hemi.intensity=.7;sun.intensity=.5;sunB.visible=false;moon.visible=true;moon.position.set(4,7,-12);st.visible=true;}
const shiv=t=>Math.sin(t*45)*.03;
return [
 (t,d)=>{day();pose(cat,{});sw.visible=true;sw.position.set(.45,1.75-((t*.8)%1)*.4,1.2);heat.forEach((a,i)=>{a.visible=true;a.scale.setScalar(.6);a.position.set(a.userData.x,((t*.6+i/8)%1)*1.5,-1);});cat.userData.eyes.forEach(e=>e.scale.set(1,.5,1));camAt([lerp(1,0,t/d),1.6,lerp(6,5,ease(t/d))],[0,1.3,0]);},
 (t,d)=>{day();pose(cat,{armL:-1.3,armR:1.3,shock:1});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);sw.visible=true;sw.position.set(-.45,1.6,1.2);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{const k=ease(t/d);if(k<.5){day();sunB.position.set(-4,lerp(7,-1,k*2),-12);sky(k<.3?'#90e0ef':'#f4a261',40,140);}else{night();}pose(cat,{});cat.rotation.y=Math.sin(t)*.3;camAt([0,1.8,6],[0,2,-2]);},
 (t,d)=>{night();thermo.visible=true;thermo.position.set(1.1,0,1);setT(lerp(1,.08,ease(clamp(t/(d*.7)))));pose(cat,{armL:-.2,armR:.2});cat.position.x=-.3+shiv(t);cat.userData.eyes.forEach(e=>e.scale.set(1.3,1.3,1));camAt([0,1.4,4.6],[.3,1.1,1]);},
 (t,d)=>{day();pose(cat,{});xm.visible=true;xm.scale.setScalar(.6);xm.position.set(0,2.9,-.5);camAt([0,1.8,5.8],[0,1.8,0]);},
 (t,d)=>{night();cld.forEach((cl,i)=>{cl.visible=true;cl.scale.setScalar(.45);cl.position.set(-2.4+i*2.4,3.4,-1.5);});heat.forEach((a,i)=>{a.visible=true;a.scale.setScalar(.6);a.position.set(a.userData.x*.6,clamp(((t*.6+i/8)%1)*2.6,0,2.2),-.5);});pose(cat,{armsUp:.4});camAt([0,2,8],[0,2,-.5]);},
 (t,d)=>{night();heat.forEach((a,i)=>{a.visible=true;a.scale.setScalar(.8);a.position.set(a.userData.x*.7,((t*.8+i/8)%1)*6,-.5);});pose(cat,{shock:1,armL:-.3,armR:.3});cat.position.x=shiv(t);camAt([0,2.3,7],[0,2.4,-.5]);},
 (t,d)=>{night();pose(cat,{armL:-.2,armR:.2});cat.position.x=shiv(t*1.3);sw.visible=true;sw.position.set(.45,1.6,1.2);[0,1].forEach(()=>0);thermo.visible=true;thermo.position.set(1.1,0,1);setT(.06);camAt([0,1.4,4.2],[.3,1.15,1]);},
 (t,d)=>{night();coat.visible=scarf.visible=t>.5;if(t<.5)cat.position.x=shiv(t);pose(cat,{armsUp:t>.8?.6:0});K.pop(ck,t,.9,.6);ck.position.set(.9,2.1,1);camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{const k=t/d;if(k<.4){day();}else{night();coat.visible=scarf.visible=true;}pose(cat,{armsUp:k>.6?1:0});if(k>.6){bg.visible=true;bg.position.set(.8,1.35,1);bg.scale.setScalar(.8);}camAt([lerp(.4,0,k),1.8,lerp(5,6.5,ease(k))],[0,1.4,0]);},
];}
