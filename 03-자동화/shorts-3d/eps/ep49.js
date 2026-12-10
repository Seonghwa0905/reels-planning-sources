import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#cdb4db','#fff0f3'));
const cat=makeCat();W.add(cat);
const tuft=new THREE.Group();const strands=[];for(let i=0;i<3;i++){const s=cyl(.025,.025,.6,'#6f4518',6);s.position.set((i-1)*.08,.3,0);s.rotation.z=(i-1)*.25;tuft.add(s);strands.push(s);}tuft.position.set(0,1.32,.1);cat.userData.torso.add(tuft);
const sc=new THREE.Group();const b1=box(.6,.06,.04,'#adb5bd');b1.position.x=.3;const b2=b1.clone();const r1=new THREE.Mesh(new THREE.TorusGeometry(.08,.025,6,12),M('#ef476f'));r1.position.x=-.08;const r2=r1.clone();const A1=new THREE.Group();A1.add(b1,r1);const A2=new THREE.Group();A2.add(b2,r2);sc.add(A1,A2);sc.userData={A1,A2};W.add(sc);
const snip=k=>{sc.userData.A1.rotation.z=k*.4;sc.userData.A2.rotation.z=-k*.4;};
const sk=new THREE.Group();const skin=box(3,1.6,.6,'#ffcdb2');skin.position.y=-.8;skin.material.transparent=true;skin.material.opacity=.35;skin.castShadow=false;const top=box(3,.12,.62,'#f4a261');top.position.y=.02;sk.add(skin,top);
const fol=cyl(.14,.1,.9,'#e5989b',12);fol.position.y=-.5;sk.add(fol);const bulb=ball(.14,'#b5838d',12);bulb.position.y=-.95;sk.add(bulb);
const hair=cyl(.04,.04,2.2,'#6f4518',8);hair.position.y=.15;sk.add(hair);
const nerves=[];for(let i=0;i<5;i++){const n=new THREE.Mesh(new THREE.TorusGeometry(.2,.02,6,20),new THREE.MeshBasicMaterial({color:'#ffd60a'}));n.rotation.x=Math.PI/2;n.position.y=-.3-i*.15;sk.add(n);nerves.push(n);}
const wire=cyl(.02,.02,1.2,'#ffd60a',6);wire.material=new THREE.MeshBasicMaterial({color:'#ffd60a'});wire.rotation.z=Math.PI/2.5;wire.position.set(.6,-.9,0);sk.add(wire);
W.add(sk);
const sparks=[];for(let i=0;i<8;i++){const s=basic(new THREE.OctahedronGeometry(.06),'#ffd60a');W.add(s);sparks.push(s);}
const nail=new THREE.Group();const fing=cyl(.18,.18,.8,'#ffcdb2',14);fing.rotation.z=Math.PI/2;const nl=box(.25,.05,.3,'#ffe5ec');nl.position.set(.32,.17,0);const tip=box(.12,.05,.3,'#fff');tip.position.set(.5,.17,0);nail.add(fing,nl,tip);W.add(nail);
const clip=box(.3,.1,.15,'#4361ee');W.add(clip);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
function base(){only(W);sky('#fff0f3',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,sc,sk,nail,clip,...sparks].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});tuft.visible=true;strands.forEach(s=>{s.scale.y=1;s.position.y=.3;});hair.position.y=.15;nerves.forEach(n=>n.material.color.set('#ffd60a'));}
function zap(t,x,y,z){sparks.forEach((s,i)=>{s.visible=true;const a=i/8*Math.PI*2+t*3;const r=.25+((t*2+i*.3)%1)*.35;s.position.set(x+Math.cos(a)*r,y+Math.sin(a)*r,z);});}
const showSk=()=>{sk.visible=true;sk.position.set(0,1.2,1);cat.visible=false;};
return [
 (t,d)=>{base();sc.visible=true;sc.position.set(.45,2.45,1.3);snip(Math.abs(Math.sin(t*5)));if(t>d*.5){K.pop(ck,t,d*.5,.4);ck.position.set(-.9,2.2,1);pose(cat,{armR:2.4});if(t>d*.6){bg.visible=true;bg.position.set(.9,1.35,1);bg.scale.setScalar(.6);pose(cat,{shock:1,armR:2.6});}}camAt([0,1.8,5],[0,1.6,1]);},
 (t,d)=>{base();strands.forEach(s=>s.material.color.set('#9c6644'));showSk();sk.position.y=1.1;camAt([0,1.2,4.6],[0,1,1]);},
 (t,d)=>{base();showSk();sk.position.y=1.1;sc.visible=true;sc.position.set(.45,1.85,1.4);snip(Math.abs(Math.sin(t*5)));K.pop(ck,t,.8,.4);ck.position.set(-1,2.1,1.3);camAt([0,1.2,4.6],[0,1,1]);},
 (t,d)=>{base();showSk();sk.position.y=1.1;bulb.scale.setScalar(1+Math.sin(t*4)*.1);camAt([0,.9,4.2],[0,.6,1]);},
 (t,d)=>{base();showSk();sk.position.y=1.1;fol.material.emissive=new THREE.Color('#000');camAt([.8,.9,3.6],[0,.6,1]);},
 (t,d)=>{base();showSk();sk.position.y=1.1;nerves.forEach((n,i)=>{n.scale.setScalar(1+Math.max(0,Math.sin(t*4-i))*.2);});camAt([0,.9,4.2],[0,.6,1]);},
 (t,d)=>{base();showSk();sk.position.y=1.1;const k=ease(clamp((t-.4)/1));hair.position.y=.15+k*1.2;bulb.position.y=-.95+k*1.2;if(k>0)zap(t,0,.4,1.35);nerves.forEach(n=>n.material.color.set(Math.sin(t*20)>0?'#ef233c':'#ffd60a'));camAt([0,1.2,4.6],[0,.9,1]);},
 (t,d)=>{bulb.position.y=-.95;base();pose(cat,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.85,2.3,1);camAt([0,1.7,4.8],[0,1.35,1]);},
 (t,d)=>{base();cat.visible=false;nail.visible=true;nail.position.set(-.2,1.3,1);clip.visible=true;clip.position.set(.55,1.5+Math.abs(Math.sin(t*5))*.1,1);tip.visible=t<d*.5;K.pop(ck,t,d*.5,.5);ck.position.set(.5,2.1,1);camAt([0,1.5,3.4],[0,1.35,1]);},
 (t,d)=>{base();tuft.visible=true;sc.visible=true;sc.position.set(1,1.4,1.4);snip(Math.abs(Math.sin(t*4)));pose(cat,{armsUp:t>.6?1:0});K.pop(xm,t,.9,.4);xm.position.set(-.9,2.2,1);camAt([lerp(.2,0,t/d),1.8,lerp(4.8,5.8,ease(t/d))],[0,1.5,1]);},
];}
