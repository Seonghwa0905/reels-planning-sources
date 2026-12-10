import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#a2d2ff','#edf6f9'));
const cat=makeCat();W.add(cat);
const D=new THREE.Group();const lungs=[-1,1].map(s=>{const l=ball(.55,'#ffafcc',16);l.scale.set(.8,1.1,.7);l.position.set(s*.55,1.6,0);D.add(l);return l;});
const dia=new THREE.Mesh(new THREE.SphereGeometry(1.1,24,12,0,Math.PI*2,0,Math.PI/3.2),M('#e63946'));dia.scale.set(1,.5,.6);dia.position.y=.5;D.add(dia);
const pipe=cyl(.1,.1,1,'#ffc8dd',10);pipe.position.y=2.6;D.add(pipe);const gate=box(.35,.05,.25,'#6c757d');gate.position.y=2.75;D.add(gate);
const stom=ball(.45,'#f4a261',14);stom.scale.set(1.2,.8,.7);stom.position.set(.5,-.15,0);D.add(stom);
const airIn=[];for(let i=0;i<8;i++){const a=basic(new THREE.SphereGeometry(.06,6,4),'#caf0f8');D.add(a);airIn.push(a);}
W.add(D);
const bowl=new THREE.Group();const bw=cyl(.35,.22,.25,'#ffffff',16);const rice=ball(.3,'#fefae0',12);rice.scale.y=.4;rice.position.y=.12;bowl.add(bw,rice);W.add(bowl);
const can=new THREE.Group();const cn=cyl(.13,.13,.42,'#e63946',14);const ctop=cyl(.13,.13,.02,'#adb5bd',14);ctop.position.y=.22;can.add(cn,ctop);W.add(can);
const bub=[];for(let i=0;i<10;i++){const b=basic(new THREE.SphereGeometry(.04,6,4),'#ffffff',.8);b.userData.o=i/10;W.add(b);bub.push(b);}
const cup=new THREE.Group();const cpp=cyl(.16,.13,.36,'#caf0f8',14);cpp.material=new THREE.MeshStandardMaterial({color:'#caf0f8',transparent:true,opacity:.6});const wtr=cyl(.14,.12,.25,'#48cae4',14);wtr.position.y=-.04;cup.add(cpp,wtr);W.add(cup);
const clock=new THREE.Group();const cf=cyl(.4,.4,.06,'#ffffff',24);cf.rotation.x=Math.PI/2;const hand=box(.03,.32,.02,'#212529');hand.geometry.translate(0,.16,0);hand.position.z=.04;clock.add(cf,hand);clock.userData.h=hand;W.add(clock);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
function base(){only(W);sky('#edf6f9',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,D,bowl,can,cup,clock,...bub,...airIn].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});cat.userData.torso.rotation.x=0;cat.userData.torso.scale.set(1,1,1);}
function hic(t,per=1.3){const q=(t%per)/per;const k=q<.08?q/.08:q<.2?1-(q-.08)/.12:0;cat.userData.torso.position.y=(cat.userData.torso.userData.y0??(cat.userData.torso.userData.y0=cat.userData.torso.position.y))+k*.12;cat.userData.eyes.forEach(e=>e.scale.set(1,1+k*.6,1));return k;}
function diag(t,per=1.3,jerk=true){D.visible=true;D.position.set(0,.55,1);D.scale.setScalar(.75);const q=(t%per)/per;const k=jerk?(q<.08?q/.08:q<.25?1-(q-.08)/.17:0):Math.sin(t*2)*.5+.5;dia.position.y=.5-k*.0;dia.scale.y=.5+k*.25*(jerk?1:.4);gate.rotation.z=jerk&&q>.06&&q<.25?0:.9;gate.position.x=jerk&&q>.06&&q<.25?0:.12;lungs.forEach(l=>l.scale.set(.8+k*.1,1.1+k*.1,.7));airIn.forEach((a,i)=>{a.visible=jerk&&q<.2;a.position.set(0,lerp(3.3,2.75,((q*5+i/8)%1)),0);});return k;}
return [
 (t,d)=>{base();cat.userData.torso.userData.y0=undefined;const k=hic(t);pose(cat,{shock:k>.5?1:0,armL:-.3,armR:.3});if(k>.3){bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(.6);}qm.visible=t>d*.5;qm.scale.setScalar(.5);qm.position.set(-.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;diag(t,2,false);camAt([0,1.6,5.6],[0,1.45,1]);},
 (t,d)=>{base();cat.visible=false;const k=diag(t,1.4);if(k>.3){bg.visible=true;bg.position.set(1.4,1,1);bg.scale.setScalar(.6);}camAt([0,1.6,5.6],[0,1.45,1]);},
 (t,d)=>{base();cat.visible=false;diag(t,1.4);camAt([.6,3.1,3.6],[0,2.4,1]);},
 (t,d)=>{base();bowl.visible=true;bowl.position.set(.55,1.05,1.5);pose(cat,{armR:1.6+Math.sin(t*14)*.3});cat.userData.oMouth&&(cat.userData.oMouth.visible=Math.sin(t*14)>0);can.visible=true;can.position.set(-.75,.95,1.5);bub.forEach(b=>{b.visible=true;const q=(t*.8+b.userData.o)%1;b.position.set(-.75+Math.sin(b.userData.o*20)*.08,1.2+q*.6,1.5);});sw.visible=true;sw.position.set(.45,1.7,1.2);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;D.visible=true;D.position.set(0,.55,1);D.scale.setScalar(.75);diag(t,3,false);stom.scale.set(1.2+Math.sin(t*2)*.25,.8+Math.sin(t*2)*.2,.7);stom.position.y=-.15+Math.max(0,Math.sin(t*2))*.25;K.pop(bg,t,1.2,.5);bg.position.set(1.4,1.1,1);camAt([0,1.6,5.6],[0,1.45,1]);},
 (t,d)=>{stom.scale.set(1.2,.8,.7);stom.position.y=-.15;base();pose(cat,{armL:-1.3,armR:1.3});hic(t,1.6);qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();const k=t<d*.5;if(k){pose(cat,{squat:.1});cat.userData.torso.scale.set(1.08,1.02,1.08);cat.userData.eyes.forEach(e=>e.scale.set(1,.3,1));}else{cup.visible=true;cup.position.set(.55,1.35,1.5);pose(cat,{armR:2});}camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();clock.visible=true;clock.position.set(1,1.9,.6);clock.userData.h.rotation.z=-t*1.5;hic(t,lerp(1.2,4,t/d));pose(cat,{});cat.position.x=-.3;camAt([0,1.6,4.6],[.2,1.35,1]);},
 (t,d)=>{base();cat.userData.torso.position.y=cat.userData.torso.userData.y0??cat.userData.torso.position.y;pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(.9,2.1,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.4,5.6,ease(t/d))],[0,1.2,1]);},
];}
