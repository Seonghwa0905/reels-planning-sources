import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.ground('#74c69d',80));
for(let i=0;i<5;i++){const tr=cyl(.35,.45,8,'#6f4518',10);tr.position.set(-8+i*4,4,-6);W.add(tr);const cr=ball(2.2,'#2d6a4f',12);cr.position.set(-8+i*4,8,-6);W.add(cr);}
const branch=cyl(.15,.15,9,'#7f5539',10);branch.rotation.z=Math.PI/2;branch.position.set(0,3.2,0);W.add(branch);
const sl=new THREE.Group();const sb=ball(.6,'#a68a64',18);sb.scale.set(1,1.2,.9);const face=ball(.4,'#e6ccb2',16);face.position.set(0,.55,.42);face.scale.z=.6;
for(const s of[-1,1]){const p=ball(.08,'#9c6644',10);p.scale.set(1.4,.8,.5);p.position.set(s*.15,.6,.62);p.rotation.z=s*.4;const e=basic(new THREE.SphereGeometry(.04,8,6),'#111');e.position.set(s*.15,.6,.68);sl.add(p,e);}
const nose=ball(.06,'#3b2a20',8);nose.position.set(0,.5,.68);const smile=box(.12,.015,.01,'#3b2a20');smile.position.set(0,.42,.68);sl.add(sb,face,nose,smile);
const arms=[];for(const s of[-1,1]){const a=cyl(.1,.09,1.1,'#a68a64');a.position.set(s*.4,.9,0);a.rotation.z=-s*.3;sl.add(a);arms.push(a);}
const moss=ball(.62,'#95d5b2',16);moss.scale.set(1.02,1.22,.92);moss.material.transparent=true;moss.material.opacity=.0;sl.add(moss);W.add(sl);
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const leaves=[];for(let i=0;i<6;i++){const l=ball(.18,'#52b788',8);l.scale.set(1.5,.25,.8);W.add(l);leaves.push(l);}
const bat=new THREE.Group();const bo=box(1,.5,.1,'#343a40');const bi=box(.86,.38,.12,'#212529');const bl=box(.2,.34,.14,'#ef233c');bl.position.x=-.31;const tip=box(.08,.2,.1,'#343a40');tip.position.x=.54;bat.add(bo,bi,bl,tip);W.add(bat);
const pages=[0,1,2,3].map(()=>{const p=box(.7,.8,.04,'#ffffff');W.add(p);return p;});
const eagle=new THREE.Group();const eb=ball(.4,'#3c2a21',12);eb.scale.set(1.6,.6,.8);for(const s of[-1,1]){const w=box(.6,.05,1.4,'#3c2a21');w.position.z=s*.8;eagle.add(w);}eagle.add(eb);W.add(eagle);
const crown=new THREE.Group();const crb=cyl(.3,.3,.2,'#ffc300',16);crown.add(crb);for(let i=0;i<5;i++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,6),M('#ffc300'));const a=i/5*6.28;sp.position.set(Math.cos(a)*.28,.18,Math.sin(a)*.28);crown.add(sp);}sl.add(crown);
function base(){only(W);sky('#caf0f8',30,90);hemi.intensity=1.5;[qm,bg,ck,bat,eagle,...leaves,...pages].forEach(o=>o.visible=false);crown.visible=false;moss.material.opacity=0;sl.visible=true;sl.position.set(0,1.6,0);sl.rotation.set(0,0,0);
 cat.visible=true;cat.position.set(-.9,0,2.4);cat.rotation.set(0,.4,0);}
const slow=t=>{sl.position.x=Math.sin(t*.4)*.1;sl.rotation.z=Math.sin(t*.6)*.05;};
return [
 (t,d)=>{base();slow(t);pose(cat,{squat:Math.abs(Math.sin(t*8))*.3});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.1,2.1,2.4);camAt([0,2.2,7],[0,2,0]);},
 (t,d)=>{base();sl.position.x=lerp(-.5,-.3,t/d);pose(cat,{});cat.userData.eyes.forEach(e=>e.scale.y=.3);camAt([0,2.2,7],[0,2,0]);},
 (t,d)=>{cat.userData.eyes.forEach(e=>e.scale.y=1);base();slow(t);leaves.forEach((l,i)=>{l.visible=true;l.position.set(Math.cos(i+t*.3)*1.4,2.3+Math.sin(i*2+t)*.4,.6);l.rotation.y=t+i;});pose(cat,{armR:2});camAt([0,2.2,6.5],[0,2,0]);},
 (t,d)=>{base();slow(t);const l=leaves[0];l.visible=true;l.position.set(.1,2.1,.75);l.scale.set(1.5*(1-clamp(t/d)*.7),.25,.8);smile.scale.x=1+Math.sin(t*4)*.4;pose(cat,{});camAt([0,2.1,5.2],[0,2,0]);},
 (t,d)=>{base();slow(t);bat.visible=true;bat.position.set(1.4,2.2,.6);bl.material.color.set((t*2|0)%2?'#ef233c':'#ff8fa3');pose(cat,{armR:2});camAt([0,2.2,6.5],[.3,2,0]);},
 (t,d)=>{base();slow(t);pages.forEach((p,i)=>{const q=clamp(t*1.2-i*.5);p.visible=true;p.position.set(1.5,1.5,.6+i*.01);p.rotation.x=-q*Math.PI*.9;p.material.color.set(q>=1?'#dee2e6':'#ffffff');});pose(cat,{shock:1});camAt([0,2.1,6.5],[.3,1.8,0]);},
 (t,d)=>{base();sl.position.x=lerp(-.3,.3,t/d);bat.visible=true;bat.position.set(1.4,2.4,.6);bl.material.color.set('#2dc653');bl.scale.x=1;pose(cat,{});camAt([0,2.2,6.5],[.3,2,0]);},
 (t,d)=>{base();sl.visible=false;pose(cat,{shock:1,armsUp:.95});cat.position.set(0,0,1.6);cat.rotation.y=0;bg.visible=true;bg.position.set(.75,1.35,1.6);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5.2,4.7,t/d)],[0,1.1,1.4]);},
 (t,d)=>{base();moss.material.opacity=.55;eagle.visible=true;eagle.position.set(lerp(-6,6,t/d),5,0);eagle.rotation.z=Math.sin(t*3)*.1;pose(cat,{squat:.4});cat.rotation.y=.4;camAt([0,2.4,7.5],[0,2.6,0]);},
 (t,d)=>{base();crown.visible=true;crown.position.set(0,1.05,0);slow(t);pose(cat,{armsUp:1});cat.position.y=Math.abs(Math.sin(t*5))*.15;K.pop(ck,t,1,.6);ck.position.set(1.4,3,.5);camAt([lerp(.3,0,t/d),2.2,lerp(5.8,7.2,ease(t/d))],[0,2,0]);},
];}
