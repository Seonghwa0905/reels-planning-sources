import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ced4da','#e0e1dd'));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
const glow=(r,col)=>{const g=new THREE.Group();const core=basic(new THREE.SphereGeometry(r,20,14),col);const halo=basic(new THREE.SphereGeometry(r*1.6,20,14),col,.25);g.add(core,halo);return g;};
const anti=glow(.22,'#c77dff');W.add(anti);const norm=glow(.22,'#4cc9f0');W.add(norm);
const flash=K.rings(4,'#ffd60a');W.add(flash);
const gold=box(.8,.3,.4,'#ffc300');gold.material.metalness=.6;W.add(gold);const dia=new THREE.Mesh(new THREE.OctahedronGeometry(.3),new THREE.MeshStandardMaterial({color:'#caf0f8',metalness:.2,roughness:.05,flatShading:true}));W.add(dia);
const trap=new THREE.Group();for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.06,8,30),M('#6c757d'));r.rotation.x=Math.PI/2;r.position.y=-.4+i*.4;trap.add(r);}const stand=cyl(.1,.1,1.2,'#495057');stand.position.y=-1;trap.add(stand);W.add(trap);
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.4,.35,10,40),M('#adb5bd'));ring.rotation.x=Math.PI/2;W.add(ring);
const magnets=[];for(let i=0;i<8;i++){const m=box(.5,.8,.8,'#4361ee');const a=i/8*Math.PI*2;m.position.set(Math.cos(a)*2.4,.1,Math.sin(a)*2.4);m.rotation.y=-a;W.add(m);magnets.push(m);}
const dot=basic(new THREE.SphereGeometry(.04,8,6),'#c77dff');W.add(dot);
const money=[];for(let i=0;i<12;i++){const m=box(.6,.12,.3,'#52b788');W.add(m);money.push(m);}
function base(){only(W);sky('#e0e1dd',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,anti,norm,flash,gold,dia,trap,ring,dot,...magnets,...money].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});}
const stack=(n,x,z)=>money.forEach((m,i)=>{m.visible=i<n;m.position.set(x+(i%3)*.65-.65,.06+Math.floor(i/3)*.13,z);});
return [
 (t,d)=>{base();stack(12,1.3,1.6);cat.position.x=-.5;pose(cat,{shock:1,armsUp:.8});bg.visible=true;bg.position.set(.2,1.35,1);bg.scale.setScalar(.7);camAt([.2,1.6,5.4],[.4,1.1,1]);},
 (t,d)=>{base();gold.visible=dia.visible=true;gold.position.set(-1,1.4,1.4);dia.position.set(1,1.5,1.4);dia.rotation.y=t;const k=t>1.3;xm.visible=k;xm.scale.setScalar(.7);xm.position.set(0,1.5,1.6);if(t>d*.6){gold.visible=dia.visible=xm.visible=false;anti.visible=true;anti.position.set(0,1.6,1.4);anti.scale.setScalar(1+Math.sin(t*6)*.08);}pose(cat,{armR:1.5});cat.position.set(0,0,.2);camAt([0,1.5,4.6],[0,1.3,1]);},
 (t,d)=>{base();norm.visible=anti.visible=true;norm.position.set(-.7,1.6,1.4);anti.position.set(.7,1.6,1.4);[norm,anti].forEach((o,i)=>o.position.y=1.6+Math.sin(t*3+i*Math.PI)*.1);cat.position.set(0,0,.2);pose(cat,{armL:-1.2,armR:1.2});camAt([0,1.5,4.6],[0,1.3,1]);},
 (t,d)=>{base();const k=ease(clamp(t/1.2));norm.visible=anti.visible=t<1.3;norm.position.set(lerp(-1.2,0,k),1.6,1.4);anti.position.set(lerp(1.2,0,k),1.6,1.4);if(t>1.2){flash.visible=true;flash.position.set(0,1.6,1.4);flash.userData.tick(t-1.2,1.2);pose(cat,{shock:1,armsUp:1});}cat.position.set(0,0,.2);camAt([0,1.5,4.6],[0,1.3,1]);},
 (t,d)=>{base();trap.visible=true;trap.position.set(0,1.4,1.3);anti.visible=true;anti.scale.setScalar(.6);anti.position.set(0,1.4+Math.sin(t*3)*.1,1.3);cat.position.set(-.7,0,.2);pose(cat,{armR:1.2});K.pop(ck,t,1,.5);ck.position.set(.8,2.3,1.3);camAt([0,1.6,4.6],[0,1.3,1]);},
 (t,d)=>{base();ring.visible=true;magnets.forEach(m=>m.visible=true);ring.position.set(0,.1,-1);magnets.forEach((m,i)=>{const a=i/8*Math.PI*2;m.position.set(Math.cos(a)*2.4,.4,Math.sin(a)*2.4-1);});dot.visible=true;const a=t*4;dot.position.set(Math.cos(a)*2.4,.5,Math.sin(a)*2.4-1);cat.position.set(0,0,2);pose(cat,{armsUp:.5});camAt([0,4,7],[0,.4,-.5]);},
 (t,d)=>{base();dot.visible=true;dot.position.set(.6,1.5,1.4);dot.scale.setScalar(1+Math.sin(t*5)*.3);cat.position.set(-.6,0,1);pose(cat,{armR:1.2});cat.userData.eyes.forEach(e=>e.scale.set(1.3,1.3,1));qm.visible=true;qm.scale.setScalar(.4);qm.position.set(.7,2.1,1.4);camAt([.5,1.6,5],[.2,1.2,1]);},
 (t,d)=>{base();stack(12,1.3,1.6);pose(cat,{armL:-1.3,armR:1.3});cat.position.x=-.5;qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.4,2,1);camAt([.2,1.5,5.4],[.4,1.1,1]);},
 (t,d)=>{base();stack(Math.min(12,Math.floor(t*6)),1.3,1.6);cat.position.x=-.6;pose(cat,{armR:1.4+Math.sin(t*8)*.2});sw.visible=true;sw.position.set(-.15,1.65,1.2);camAt([.2,1.5,5.4],[.4,1.1,1]);},
 (t,d)=>{base();stack(12,1.3,1.6);anti.visible=true;anti.position.set(1.3,1.25,1.6);anti.scale.setScalar(.8);cat.position.x=-.6;pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(-1.4,2.2,1);camAt([lerp(.3,0,t/d),1.6,lerp(5.2,6.2,ease(t/d))],[.4,1.1,1]);},
];}
