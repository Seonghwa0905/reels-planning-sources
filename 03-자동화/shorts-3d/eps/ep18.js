import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.ground('#588157',60));
for(let i=0;i<6;i++){const b=ball(1+Math.random()*.6,'#3a5a40',10);b.position.set(-10+i*4,.6,-6-(i%2)*2);W.add(b);}
const moon=basic(new THREE.SphereGeometry(1.2,20,14),'#fff3b0');moon.position.set(6,9,-20);W.add(moon);
const cat=makeCat();W.add(cat);const cat2=makeCat();W.add(cat2);
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const mos=[];for(let i=0;i<8;i++){const m=K.mosquito();m.userData.o=i*.9;W.add(m);mos.push(m);}
const puffs=[];for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshBasicMaterial({color:'#e0e1dd',transparent:true,opacity:.6}));W.add(p);puffs.push(p);}
const heat=K.rings(3,'#ff9f1c');heat.rotation.x=Math.PI/2;W.add(heat);const aura=K.rings(3,'#ff70a6');aura.rotation.x=Math.PI/2;W.add(aura);
const sw=[K.sweat(),K.sweat()];sw.forEach(s=>W.add(s));
const eggs=new THREE.Group();for(let i=0;i<14;i++){const e=ball(.06,'#f8f9fa',6);e.scale.y=1.6;e.position.set((i%7)*.13,0,(i/7|0)*.13);eggs.add(e);}W.add(eggs);
const fan=new THREE.Group();const fp=cyl(.06,.06,1.2,'#adb5bd');fp.position.y=.6;const fh=new THREE.Group();fh.position.set(0,1.3,0);for(let i=0;i<3;i++){const bl=box(.12,.55,.03,'#90e0ef');bl.geometry.translate(0,.28,0);bl.rotation.z=i*2.09;fh.add(bl);}const fc=ball(.1,'#495057');fh.add(fc);fan.add(fp,fh);W.add(fan);
const wind=K.rings(3,'#caf0f8');W.add(wind);
function base(){only(W);sky('#2b2d42',25,60);hemi.intensity=1.2;[cat2,qm,bg,ck,heat,aura,eggs,fan,wind,...sw,...mos,...puffs].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1.5);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);}
function buzz(m,t,cx,cy,cz,r=.8,sp=3){m.visible=true;const a=t*sp+m.userData.o;m.position.set(cx+Math.cos(a)*r,cy+Math.sin(a*1.7)*.25,cz+Math.sin(a)*r*.6);m.rotation.y=-a;m.userData.wings.forEach((w,i)=>w.rotation.y=Math.sin(t*60)*.4*(i?1:-1));m.scale.setScalar(1);}
function breathe(t,ox,oy,oz,far=1){puffs.forEach((p,i)=>{p.visible=true;const q=(t*.5+i/8)%1;p.position.set(ox+q*far*3*Math.sin(i),oy+q*.8,oz+q*far*3);p.scale.setScalar(.6+q*2*far);p.material.opacity=.55*(1-q);});}
return [
 (t,d)=>{base();cat2.visible=true;cat2.position.set(-1.6,0,1.2);pose(cat2,{});pose(cat,{armL:-.35,armR:.35+Math.sin(t*8)*.6+.6});cat.position.x=.8;buzz(mos[0],t,.8,1.8,1.5);qm.visible=true;qm.scale.setScalar(.5);qm.position.set(1.6,2.1,1.5);camAt([0,1.9,6.5],[0,1.2,0]);},
 (t,d)=>{base();pose(cat,{});const m=mos[0];m.visible=true;m.userData.wings.forEach((w,i)=>w.rotation.y=Math.sin(t*60)*.4);const k=ease(t/d);m.position.set(lerp(3,.6,k),lerp(2.6,1.7,k)+Math.sin(t*6)*.1,lerp(0,1.9,k));m.rotation.y=Math.PI*.8;m.scale.setScalar(1.5);camAt([1.2,1.9,5.5],[.8,1.4,1]);},
 (t,d)=>{base();pose(cat,{});breathe(t,0,1.2,2);buzz(mos[0],t,.3,1.6,3.2,.4,2);mos[0].scale.setScalar(1.4);camAt([1.5,1.9,6],[0,1.3,1.5]);},
 (t,d)=>{base();pose(cat,{});breathe(t,0,1.2,2,1.6);mos.slice(0,5).forEach((m,i)=>{buzz(m,t,lerp(-6+i*3,0,ease(t/d)*.7),2+i*.2,lerp(-3,2.5,ease(t/d)*.7),.3,4);});camAt([0,3,9],[0,1.2,0]);},
 (t,d)=>{base();pose(cat,{armsUp:.3});heat.visible=true;heat.position.set(0,.1,1.5);heat.userData.tick(t,1);sw.forEach((s,i)=>{s.visible=true;s.position.set(-.35+i*.7,1.9-((t+i*.5)%1)*.6,1.8);});buzz(mos[0],t,0,1.6,1.5,1,2.5);camAt([0,1.9,5.8],[0,1.2,1]);},
 (t,d)=>{base();cat2.visible=true;cat2.position.set(-1.8,0,1.2);pose(cat2,{});pose(cat,{walk:t*10,armsUp:.4});cat.position.x=.8;heat.visible=true;heat.position.set(.8,.1,1.5);heat.userData.tick(t,1.2);sw[0].visible=true;sw[0].position.set(1.2,1.9-(t%1)*.6,1.8);
   mos.forEach((m,i)=>buzz(m,t*1.2,.8,1.2+(i%3)*.4,1.5,.9+(i%2)*.3,3+i*.2));camAt([0,2,7],[0,1.2,0]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});mos.slice(0,4).forEach((m,i)=>buzz(m,t,0,1.4+i*.2,1.5,1.1,3+i*.3));bg.visible=true;bg.position.set(.75,1.35,1.5);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,5],[0,1.1,1]);},
 (t,d)=>{base();cat2.visible=true;cat2.position.set(-1.6,0,1.2);pose(cat2,{});pose(cat,{shock:1});cat.position.x=1;aura.visible=true;aura.position.set(1,.1,1.5);aura.userData.tick(t,1.3);mos.slice(0,4).forEach((m,i)=>buzz(m,t,1,1.3+i*.25,1.5,.9,3+i*.3));camAt([0,2,7],[0,1.1,0]);},
 (t,d)=>{base();cat.visible=false;sky('#3a5a40',20,60);const m=mos[0];m.visible=true;m.scale.setScalar(4);m.position.set(-.6,1.6,0);m.rotation.y=-.4;m.userData.wings.forEach((w,i)=>w.rotation.y=Math.sin(t*50)*.4);eggs.visible=true;eggs.position.set(.5,.3,.4);eggs.scale.setScalar(ease(clamp(t/1)));
   pose(cat2,{armR:2});cat2.visible=true;cat2.position.set(2.2,0,0);cat2.rotation.y=-.5;camAt([0,2,6],[.2,1,0]);},
 (t,d)=>{base();sky('#2b2d42',25,60);fan.visible=true;fan.position.set(-1.6,0,1.2);fan.rotation.y=.7;fh.rotation.z=t*20;wind.visible=true;wind.position.set(-1,1.3,1.6);wind.rotation.y=.7+Math.PI/2;wind.userData.tick(t,.6);pose(cat,{armsUp:t>1?1:.2});cat.position.x=.4;
   mos.slice(0,3).forEach((m,i)=>{m.visible=true;const q=clamp(t/d);m.position.set(.4+q*(4+i),1.6+q*(2+i),1.5-q*2);m.userData.wings.forEach(w=>w.rotation.y=Math.sin(t*60)*.4);});K.pop(ck,t,1,.6);ck.position.set(1.4,2.2,1.5);camAt([lerp(.3,0,t/d),1.9,lerp(5.5,7,ease(t/d))],[0,1.2,1]);},
];}
