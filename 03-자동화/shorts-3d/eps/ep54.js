import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffd6a5','#fdffb6'));
const sofa=new THREE.Group();const sb=box(3.6,.5,1,'#e76f51');sb.position.y=.25;const sback=box(3.6,.9,.3,'#e76f51');sback.position.set(0,.7,-.45);sofa.add(sb,sback);W.add(sofa);
const tv=new THREE.Group();const tf=box(1.6,1,.1,'#212529');const ts=basic(new THREE.PlaneGeometry(1.45,.85),'#4cc9f0');ts.position.z=.06;const tl=cyl(.05,.05,.6,'#495057');tl.position.y=-.8;tv.add(tf,ts,tl);tv.userData.s=ts;W.add(tv);
const cats=[makeCat(),makeCat(),makeCat()];cats.forEach(k=>W.add(k));
const recolor=(k,col)=>k.traverse(o=>{if(o.isMesh&&o.material.color){const h=o.material.color.getHexString();if(h==='f6b26b'||h==='f0a050'){o.material=o.material.clone();o.material.color.set(col);}}});recolor(cats[1],'#adb5bd');recolor(cats[2],'#f4f1de');
const pops=[];for(let i=0;i<24;i++){const p=new THREE.Mesh(new THREE.OctahedronGeometry(.07),new THREE.MeshBasicMaterial({color:['#ffd60a','#ff8fab','#4cc9f0'][i%3]}));p.userData.o=Math.random();W.add(p);pops.push(p);}
const one=ball(.2,'#ffd60a',12);W.add(one);const many=[];for(let i=0;i<30;i++){const b=ball(.12,'#ffd60a',8);W.add(b);many.push(b);}
const waves=K.rings(3,'#ff8fab');W.add(waves);const waves2=K.rings(3,'#ff8fab');W.add(waves2);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),hr=K.heart();[qm,bg,ck,xm,hr].forEach(o=>W.add(o));
function base(){only(W);sky('#fdffb6',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,hr,tv,sofa,one,waves,waves2,...pops,...many].forEach(o=>o.visible=false);cats.forEach((k,i)=>{k.visible=i==0;k.position.set(0,0,1);k.rotation.set(0,0,0);pose(k,{});k.userData.torso.position.y=k.userData.torso.userData.y0??(k.userData.torso.userData.y0=k.userData.torso.position.y);});}
function laugh(k,t,amt=1){pose(k,{armsUp:.4*amt,squat:Math.abs(Math.sin(t*10))*.2*amt});k.userData.torso.rotation.x=-Math.abs(Math.sin(t*10))*.15*amt;k.userData.oMouth&&(k.userData.oMouth.visible=amt>.5);k.userData.eyes.forEach(e=>e.scale.set(1,amt>.5?.25:1,1));}
function calm(k){k.userData.torso.rotation.x=0;k.userData.eyes.forEach(e=>e.scale.set(1,1,1));k.userData.oMouth&&(k.userData.oMouth.visible=false);}
function sparkle(t,x,z,n=24){pops.forEach((p,i)=>{p.visible=i<n;const q=(t*.8+p.userData.o)%1;p.position.set(x+Math.sin(p.userData.o*30)*(.4+q*.6),1.6+q*1.1,z+Math.cos(p.userData.o*30)*.3);p.rotation.y=t*3;});}
function room(){sofa.visible=true;sofa.position.set(0,0,-.2);tv.visible=true;tv.position.set(0,1.5,7);tv.rotation.y=Math.PI;tv.userData.s.material.color.set(['#4cc9f0','#ffd166','#ff8fab'][Math.floor(Date.now()/600)%1]);}
return [
 (t,d)=>{base();room();const k=t<d*.5;cats.forEach((c2,i)=>{c2.visible=k?i==0:true;c2.position.set(k?0:(i-1)*1.1,.35,0);});cats.forEach(c2=>{calm(c2);if(!k)laugh(c2,t+c2.position.x);else pose(c2,{});});if(!k)sparkle(t,0,0,24);camAt([0,2.2,4.8],[0,1.1,.3]);},
 (t,d)=>{base();cats[0].visible=false;one.visible=true;one.position.set(-1.2,1.4,1);many.forEach((b,i)=>{b.visible=t>i*.05;b.position.set(-.1+(i%6)*.26,.9+Math.floor(i/6)*.26,1);});K.pop(bg,t,1.8,.6);bg.position.set(0,2.5,1);camAt([0,1.6,4.4],[0,1.4,1]);},
 (t,d)=>{base();cats[0].position.set(0,0,1);pose(cats[0],{shock:1,armL:-1.4,armR:1.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();[0,1].forEach(i=>{cats[i].visible=true;cats[i].position.set(i?.8:-.8,0,1);cats[i].rotation.y=i?-.5:.5;});laugh(cats[0],t,.6);laugh(cats[1],t+.3,.6);waves.visible=true;waves.position.set(0,1.4,1);waves.rotation.y=Math.PI/2;waves.userData.tick(t,.5);camAt([0,1.5,5.8],[0,1.2,1]);},
 (t,d)=>{base();[0,1].forEach(i=>{cats[i].visible=true;cats[i].position.set(i?.8:-.8,0,1);cats[i].rotation.y=i?-.5:.5;});laugh(cats[0],t,.6);laugh(cats[1],t+.3,.6);hr.visible=true;hr.scale.setScalar(.35);hr.position.set(0,2.1+Math.sin(t*3)*.08,1);hr.rotation.y=t;camAt([0,1.5,5.8],[0,1.2,1]);},
 (t,d)=>{base();cats.forEach((c2,i)=>{c2.visible=true;c2.position.set((i-1)*1.1,0,1);calm(c2);});const k=t*1.1;cats.forEach((c2,i)=>{if(k>i*.6){laugh(c2,t+i,1);}});waves.visible=true;waves.position.set(-1.1,1.3,1);waves.rotation.x=Math.PI/2;waves.userData.tick(t,.6);camAt([0,1.5,6.4],[0,1.15,1]);},
 (t,d)=>{base();[0,1].forEach(i=>{cats[i].visible=true;cats[i].position.set(i?.8:-.8,0,1);});laugh(cats[0],t,1);if(t>.8)laugh(cats[1],t,1);else{calm(cats[1]);pose(cats[1],{});}K.pop(bg,t,.8,.5);bg.position.set(.8,2.1,1);camAt([0,1.5,5.8],[0,1.2,1]);},
 (t,d)=>{base();cats[0].visible=false;tv.visible=true;tv.position.set(0,1.4,1);tv.rotation.y=0;tv.userData.s.material.color.set('#ffd166');sparkle(t,0,1.2,14);pops.forEach(p=>p.position.y-=.2);K.pop(ck,t,1,.5);ck.position.set(1.1,2.3,1);camAt([0,1.5,4.2],[0,1.4,1]);},
 (t,d)=>{base();room();cats[0].position.set(0,.35,0);calm(cats[0]);pose(cats[0],{});cats[0].userData.eyes.forEach(e=>e.scale.set(1,.6,1));xm.visible=true;xm.scale.setScalar(.4);xm.position.set(.9,2.2,0);camAt([0,2.2,4.8],[0,1.1,.3]);},
 (t,d)=>{base();room();cats.forEach((c2,i)=>{c2.visible=true;c2.position.set((i-1)*1.1,.35,0);laugh(c2,t+i*.3,1);});sparkle(t,0,0,24);K.pop(ck,t,.8,.6);ck.position.set(1.5,2.6,0);camAt([lerp(.3,0,t/d),2.2,lerp(4.6,5.6,ease(t/d))],[0,1.1,.3]);},
];}
