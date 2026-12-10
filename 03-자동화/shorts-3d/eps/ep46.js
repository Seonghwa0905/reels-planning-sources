import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#a7c957',160));
const trees=[];[[-6,-8],[7,-10],[-10,-14],[3,-16]].forEach(([x,z])=>{const t=new THREE.Group();const tr=cyl(.2,.25,3,'#7f5539',8);tr.position.y=1.5;const top=ball(1.6,'#6a994e',10);top.scale.y=.45;top.position.y=3.2;t.add(tr,top);t.position.set(x,0,z);A.add(t);trees.push(t);});
const G=new THREE.Group();const spot='#f4a261',dark='#9c6644';
const gb=ball(.8,spot,16);gb.scale.set(1.5,.9,.8);gb.position.y=2.2;G.add(gb);
[[-.7,.35],[.7,.35],[-.7,-.35],[.7,-.35]].forEach(([x,z])=>{const l=cyl(.1,.08,2,spot,8);l.position.set(x,1,z);G.add(l);});
const neck=new THREE.Group();neck.position.set(.9,2.6,0);neck.rotation.z=-.35;G.add(neck);
const segs=[],bones=[];for(let i=0;i<7;i++){const s=cyl(.2-i*.012,.22-i*.012,.36,spot,10);s.position.y=.18+i*.36;neck.add(s);segs.push(s);const b=cyl(.14,.14,.3,'#ffffff',8);b.position.y=.18+i*.36;b.material=new THREE.MeshBasicMaterial({color:'#ffffff'});neck.add(b);bones.push(b);}
const head=ball(.3,spot,14);head.scale.set(1.5,.8,.8);head.position.set(.25,2.62,0);neck.add(head);[-1,1].forEach(z=>{const o=cyl(.04,.04,.25,dark,6);o.position.set(.05,2.9,z*.12);neck.add(o);const e=basic(new THREE.SphereGeometry(.05,8,6),'#111');e.position.set(.35,2.7,z*.2);neck.add(e);});
for(let i=0;i<14;i++){const p=basic(new THREE.CircleGeometry(.1,6),dark);const a=Math.random()*Math.PI*2;p.position.set(Math.cos(a)*1.1,2.2+Math.sin(a)*.6,.65);G.add(p);}
A.add(G);
const cat=makeCat();A.add(cat);
const vtx=[];for(let i=0;i<7;i++){const v=box(.22,.08,.22,'#ffffff');A.add(v);vtx.push(v);}
const mouse=K.mouse();A.add(mouse);const whale=K.whale();A.add(whale);
const ruler=new THREE.Group();const rbar=box(.08,2,.05,'#ffd60a');rbar.position.y=1;ruler.add(rbar);for(let i=0;i<=10;i++){const tk=box(.18,.02,.06,'#212529');tk.position.y=i*.2;ruler.add(tk);}A.add(ruler);
const bigBone=cyl(.08,.08,.7,'#ffffff',10);bigBone.material=new THREE.MeshBasicMaterial({color:'#fefae0'});A.add(bigBone);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const sevens=[];
function base(){only(A);sky('#caf0f8',40,140);hemi.intensity=1.6;sun.intensity=2;[qm,bg,ck,xm,sw,mouse,whale,ruler,bigBone,...vtx,...bones].forEach(o=>o.visible=false);G.visible=true;G.position.set(0,0,-1.5);G.rotation.set(0,0,0);G.scale.setScalar(1);neck.rotation.set(0,0,-.35);segs.forEach(s=>{s.material.transparent=false;s.material.opacity=1;});cat.visible=true;cat.position.set(-1.6,0,1);cat.rotation.set(0,0,0);pose(cat,{});}
const xray=(n,op=.2)=>{segs.forEach(s=>{s.material.transparent=true;s.material.opacity=op;});bones.forEach((b,i)=>b.visible=i<n);};
const stackV=(x,y,z,n,gap=.12)=>vtx.forEach((v,i)=>{v.visible=i<n;v.position.set(x,y+i*gap,z);});
return [
 (t,d)=>{base();ruler.visible=true;ruler.position.set(1.9,2.6,-1.3);ruler.rotation.z=-.35;ruler.scale.setScalar(1.25);pose(cat,{armR:2.4});cat.rotation.y=.5;qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-1.6,2,1);camAt([0,2.6,11],[0,2,-1]);},
 (t,d)=>{base();xray(Math.min(7,Math.floor(t*4)+1));cat.visible=false;camAt([1.5,3.6,7.5],[1.4,3.6,-1.5]);},
 (t,d)=>{base();xray(7);pose(cat,{shock:1,armL:-1.4,armR:1.4});cat.position.set(-1.2,0,2);bg.visible=true;bg.position.set(-.5,2.2,2);bg.scale.setScalar(.6);camAt([0,2.6,11],[0,2,-1]);},
 (t,d)=>{base();xray(7,.25);bones.forEach((b,i)=>{b.scale.y=1+Math.max(0,Math.sin(t*3-i*.5))*.15;});cat.visible=false;camAt([2.8,4,7.5],[1.4,3.4,-1.5]);},
 (t,d)=>{base();G.visible=false;cat.position.set(-.4,0,1);bigBone.visible=true;bigBone.rotation.z=Math.PI/2;bigBone.position.set(.7,1.2,1.2);bigBone.scale.y=lerp(.3,1,ease(clamp(t/1)));pose(cat,{armR:1.4});camAt([0,1.5,4.6],[0,1.2,1]);},
 (t,d)=>{base();G.position.set(1.5,0,-3);G.scale.setScalar(.8);xray(7,.3);cat.visible=false;mouse.visible=true;mouse.position.set(-2.2,0,1);stackV(-2.2,.9,1,Math.min(7,Math.floor(t*5)));whale.visible=true;whale.position.set(-1,1,-6);whale.scale.setScalar(.7);camAt([-.5,2.6,8.5],[-.5,2,-2]);},
 (t,d)=>{base();xray(7,.4);stackV(-1.6,2.05,1,7);cat.position.set(-1.6,0,1);mouse.visible=true;mouse.position.set(-3,0,1.2);pose(cat,{armsUp:.6});K.pop(ck,t,1,.6);ck.position.set(-.6,3,1);camAt([-.3,2.6,11],[-.3,1.9,-1]);},
 (t,d)=>{base();xray(7);bones.forEach(b=>b.scale.y=1.5);cat.position.set(-1.6,0,1.5);stackV(-1.6,2.05,1.5,7,.09);pose(cat,{armR:1.2});camAt([0,2.6,11],[0,2,-1]);},
 (t,d)=>{base();neck.rotation.z=-.35+Math.sin(t*3)*.08;cat.position.set(-1.6,0,1.5);cat.userData.torso.rotation.y=Math.sin(t*4)*.6;pose(cat,{});sw.visible=true;sw.position.set(1.2,4.3,-1.3);camAt([0,2.6,11],[0,2,-1]);},
 (t,d)=>{cat.userData.torso.rotation.y=0;base();xray(7,.4);stackV(-1.6,2.05,1.5,7);cat.position.set(-1.6,0,1.5);pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(-.3,3.2,1.5);camAt([lerp(.3,0,t/d),2.8,lerp(10.5,12,ease(t/d))],[0,2,-1]);},
];}
