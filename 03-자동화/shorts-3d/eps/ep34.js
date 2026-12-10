import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffc8dd','#fff0f3'));
const cat=makeCat(),c2=makeCat();W.add(cat,c2);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
function feather(){const g=new THREE.Group();const s=cyl(.015,.015,.8,'#adb5bd');s.position.y=.4;const f=ball(.15,'#ffffff',12);f.scale.set(.6,2.4,.25);f.position.y=.65;g.add(s,f);return g;}
const fe=feather();W.add(fe);const fe2=feather();W.add(fe2);
const brain=K.brain();W.add(brain);const dots=[];for(let i=0;i<6;i++){const d=basic(new THREE.SphereGeometry(.06,6,4),'#ffd60a');W.add(d);dots.push(d);}
const bub=new THREE.Group();const b1=ball(.55,'#ffffff',16);b1.scale.z=.3;bub.add(b1);for(let i=0;i<2;i++){const s=ball(.1-i*.04,'#ffffff',8);s.position.set(-.5-i*.25,-.55-i*.2,0);bub.add(s);}const mini=feather();mini.scale.setScalar(.6);mini.position.set(0,-.35,.2);mini.rotation.z=.6;bub.add(mini);W.add(bub);
const spk=new THREE.Group();const sb=box(.35,.5,.3,'#495057');spk.add(sb);const bars=[];for(let i=0;i<4;i++){const b=box(.12,.2+i*.15,.1,'#2dc653');b.position.set(.4+i*.2,(-.25+(.2+i*.15)/2),0);spk.add(b);bars.push(b);}W.add(spk);
const laugh=K.rings(3,'#ffd60a');W.add(laugh);
const robot=new THREE.Group();const rb=box(.6,.3,.6,'#adb5bd');const r1=box(.15,1,.15,'#6c757d');r1.position.y=.6;const r2=new THREE.Group();r2.position.y=1.1;const r2m=box(.8,.12,.12,'#6c757d');r2m.position.x=.4;r2.add(r2m);const rf=feather();rf.position.x=.8;rf.rotation.z=-Math.PI/2;r2.add(rf);robot.add(rb,r1,r2);W.add(robot);
const lever=new THREE.Group();const lb=box(.4,.15,.3,'#212529');const ls=cyl(.03,.03,.45,'#ef233c');ls.position.y=.22;const lk=ball(.07,'#ef233c');lk.position.y=.45;lever.add(lb,ls,lk);W.add(lever);
function base(){only(W);sky('#fff0f3',30,80);hemi.intensity=1.5;[c2,qm,bg,ck,fe,fe2,brain,bub,spk,laugh,robot,lever,...dots].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);}
function giggle(t){pose(cat,{armsUp:.6+Math.abs(Math.sin(t*10))*.4});cat.rotation.z=Math.sin(t*14)*.08;cat.userData.eyes.forEach(e=>e.scale.y=.25);cat.userData.smile.visible=false;cat.userData.oMouth.visible=true;cat.userData.oMouth.scale.set(1.2,1,.4);laugh.visible=true;laugh.position.set(0,1.1,1.2);laugh.userData.tick(t,1);}
const calm=()=>cat.userData.eyes.forEach(e=>e.scale.y=1);
return [
 (t,d)=>{calm();base();c2.visible=true;c2.position.set(-1.3,0,1);c2.rotation.y=.6;pose(c2,{armR:1.6});fe.visible=true;fe.position.set(-.45,.8+Math.sin(t*12)*.1,1.3);fe.rotation.z=-1+Math.sin(t*12)*.3;if(t>.5)giggle(t);else pose(cat,{});cat.position.x=.5;laugh.position.x=.5;camAt([0,1.6,5.4],[0,1.1,1]);},
 (t,d)=>{calm();base();pose(cat,{armR:1.2});fe.visible=true;fe.position.set(.25,.7+Math.sin(t*12)*.1,1.45);fe.rotation.z=.8+Math.sin(t*12)*.3;qm.visible=t>.8;qm.scale.setScalar(.5);qm.position.set(-.8,1.9,1);camAt([0,1.6,4.6],[0,1.1,1]);},
 (t,d)=>{calm();base();brain.visible=true;brain.position.set(.9,1.9,0);dots.forEach((dd,i)=>{dd.visible=true;const q=(t*.8+i/6)%1;dd.position.set(.9+1.4*q,1.9+Math.sin(q*3)*.3,.4);});pose(cat,{armR:2});cat.position.set(-.9,0,2);cat.rotation.y=.4;camAt([.2,1.8,6.4],[.2,1.5,0]);},
 (t,d)=>{calm();base();pose(cat,{armR:1.2});fe.visible=true;const k=ease(clamp((t-.8)/.8));fe.position.set(lerp(.9,.25,k),lerp(1.4,.75,k),1.45);fe.rotation.z=.8;bub.visible=true;bub.position.set(1.1,2.3,1);bub.scale.setScalar(ease(clamp(t/.4)));camAt([0,1.7,5],[.3,1.4,1]);},
 (t,d)=>{calm();base();spk.visible=true;spk.position.set(.9,1.5,1);const k=ease(clamp(t/1.2));bars.forEach((b,i)=>{b.visible=i<4-Math.round(k*3);});pose(cat,{armR:1.2});cat.position.set(-.9,0,1.2);fe.visible=true;fe.position.set(-.65,.75+Math.sin(t*12)*.08,1.65);fe.rotation.z=.8;camAt([0,1.6,5.2],[0,1.2,1]);},
 (t,d)=>{calm();base();c2.visible=true;const k=clamp((t-.3)/.5);c2.position.set(lerp(-3,-1.1,k),0,.3);c2.rotation.y=.8;pose(c2,{armR:1.6,walk:k<1?t*8:0});fe.visible=k>=1;fe.position.set(-.4,.9,.9);fe.rotation.z=-1;if(k>=1){pose(cat,{shock:1,armsUp:1});cat.position.y=Math.max(0,Math.sin((t-.8)*6))*.4;bg.visible=true;bg.position.set(.75,1.6,1);}else pose(cat,{});camAt([0,1.7,5.6],[-.3,1.1,.8]);},
 (t,d)=>{calm();base();c2.visible=true;c2.position.set(-1.1,0,.3);c2.rotation.y=.8;pose(c2,{armR:1.6});fe.visible=true;fe.position.set(-.4,.85+Math.sin(t*14)*.12,.9);fe.rotation.z=-1+Math.sin(t*14)*.3;giggle(t);laugh.userData.tick(t,1.6);camAt([0,1.7,5.6],[-.3,1.1,.8]);},
 (t,d)=>{calm();base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{calm();base();robot.visible=true;robot.position.set(1.4,0,1);r2.rotation.z=Math.PI*.95+Math.sin(t*6-1.2)*.15;lever.visible=true;lever.position.set(-.9,.8,1.6);ls.rotation.z=Math.sin(t*6)*.5;lk.position.set(-Math.sin(Math.sin(t*6)*.5)*.45,Math.cos(Math.sin(t*6)*.5)*.45,0);
   cat.position.set(.2,0,1);if(t>1)giggle(t);else pose(cat,{armL:-1});laugh.position.x=.2;camAt([0,1.7,5.6],[.2,1.1,1]);},
 (t,d)=>{calm();base();giggle(t);K.pop(ck,t,1,.6);ck.position.set(1,2.2,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.6,6,ease(t/d))],[0,1.2,1]);},
];}
