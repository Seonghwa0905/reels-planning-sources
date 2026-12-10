import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#bde0fe','#edf6f9'));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const spray=[];for(let i=0;i<24;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:'#caf0f8',transparent:true,opacity:.9}));s.userData.v=new THREE.Vector3((Math.random()-.5)*1.4,(Math.random()-.3)*.8,1+Math.random());W.add(s);spray.push(s);}
const blast=K.rings(3,'#90e0ef');W.add(blast);
const dust=[];for(let i=0;i<10;i++){const d=ball(.05,'#8d99ae',6);d.userData={a:Math.random()*6.28,r:.3+Math.random()*.4};W.add(d);dust.push(d);}
const brain=K.brain();W.add(brain);const sig=[];for(let i=0;i<8;i++){const s=basic(new THREE.SphereGeometry(.05,6,4),'#ffd60a');W.add(s);sig.push(s);}
const shield=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.4),new THREE.MeshBasicMaterial({color:'#4cc9f0',transparent:true,opacity:.3,side:THREE.DoubleSide}));W.add(shield);
function base(){only(W);sky('#edf6f9',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,blast,brain,shield,...spray,...dust,...sig].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);cat.userData.eyes.forEach(e=>e.scale.set(1,1,1));cat.userData.torso.rotation.set(0,0,0);}
const eyes=(y,s=1)=>cat.userData.eyes.forEach(e=>e.scale.set(s,y,s));
function sneeze(t,t0){if(t<t0-.5){pose(cat,{});return 0;}if(t<t0){const k=(t-(t0-.5))/.5;pose(cat,{});cat.userData.torso.rotation.x=-k*.25;eyes(1-k*.5);return 0;}
 const q=t-t0;pose(cat,{squat:.3,shock:1});cat.userData.torso.rotation.x=q<.3?.35:lerp(.35,0,clamp((q-.3)/.4));eyes(q<.7?.05:1);
 spray.forEach(s=>{s.visible=q<1.2;s.position.set(cat.position.x+s.userData.v.x*q*1.5,1.05+s.userData.v.y*q*1.5,cat.position.z+.6+s.userData.v.z*q*1.5);});blast.visible=q<1.2;blast.position.set(cat.position.x,1,cat.position.z+.7);blast.userData.tick(q,.6);return 1;}
return [
 (t,d)=>{base();sneeze(t,1.2);qm.visible=t>1.9;qm.scale.setScalar(.5);qm.position.set(.8,1.9,1);camAt([0,1.5,4.4],[0,1.1,1]);},
 (t,d)=>{base();if(t<1.2){pose(cat,{armL:-2.4,armR:2.4});eyes(1.6,1.6);}else sneeze(t,1.3);camAt([0,1.4,3.4],[0,1.15,1]);},
 (t,d)=>{base();brain.visible=true;brain.position.set(1,2.3,0);brain.scale.set(.8,.6,.6);sig.forEach((s,i)=>{s.visible=true;const q=(t*.9+i/8)%1;s.position.set(lerp(1,.0,q),lerp(2.3,1.1,q),lerp(0,1.5,q));});pose(cat,{});cat.position.set(0,0,1);camAt([.5,1.7,5],[.4,1.5,.5]);},
 (t,d)=>{base();dust.forEach(dd=>{dd.visible=t<1.3;const a=dd.userData.a+t;dd.position.set(Math.cos(a)*dd.userData.r,1.05+Math.sin(a*2)*.1,1.7+Math.sin(a)*.2);});sneeze(t,1.3);camAt([1.5,1.4,4.4],[0,1.1,1.3]);},
 (t,d)=>{base();const k=Math.max(0,Math.sin(t*2.5));pose(cat,{squat:k*.6,armL:-.35+k*.3,armR:.35-k*.3});cat.userData.torso.rotation.x=k*.3;eyes(1-k*.95);cat.scale.set(1.15*(1+k*.05),1.15*(1-k*.06),1.15);camAt([0,1.4,4],[0,1.05,1]);},
 (t,d)=>{cat.scale.setScalar(1.15);base();pose(cat,{});const k=Math.abs(Math.sin(t*2));eyes(1-k);camAt([0,1.4,3.3],[0,1.35,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});eyes(1.5,1.5);bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();pose(cat,{armR:1.6});K.pop(xm,t,.4,.5);xm.position.set(-.8,2,1);K.pop(ck,t,1.2,.5);ck.position.set(.8,2,1);camAt([0,1.5,4.8],[0,1.2,1]);},
 (t,d)=>{base();const s=sneeze(t,.6);shield.visible=t>.6;shield.position.set(0,1.38,1.62);if(s)spray.forEach(p=>{if(p.position.z<1.75&&Math.abs(p.position.y-1.38)<.2)p.visible=false;});camAt([1.6,1.4,4.2],[0,1.1,1.3]);},
 (t,d)=>{base();sneeze(t,.8);if(t>1.6){pose(cat,{armsUp:1});eyes(1);}K.pop(ck,t,1.7,.6);ck.position.set(1,2.1,1);camAt([lerp(.3,0,t/d),1.5,lerp(4.4,5.8,ease(t/d))],[0,1.1,1]);},
];}
