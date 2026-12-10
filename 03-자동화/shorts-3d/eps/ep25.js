import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffd6a5','#fdffb6'));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const puffs=[];for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshBasicMaterial({color:'#b5e48c',transparent:true,opacity:.6}));W.add(p);puffs.push(p);}
const icons=[];for(let i=0;i<20;i++){const p=ball(.16,'#b5e48c',10);W.add(p);icons.push(p);}
const bed=new THREE.Group();const bb=box(2.6,.4,1.6,'#a2d2ff');bb.position.y=.3;const pil=box(.7,.2,.9,'#ffffff');pil.position.set(-.9,.6,0);const bl=box(1.6,.12,1.62,'#ffafcc');bl.position.set(.35,.56,0);bed.add(bb,pil,bl);W.add(bed);
const zz=[0,1,2].map(()=>{const z=box(.3,.06,.06,'#7209b7');W.add(z);return z;});
const gut=new THREE.Mesh(new THREE.TorusGeometry(1.4,.45,16,40),new THREE.MeshStandardMaterial({color:'#ffafcc',transparent:true,opacity:.45}));W.add(gut);
const bact=[];for(let i=0;i<10;i++){const b=ball(.14,i%2?'#80ed99':'#57cc99',10);b.scale.set(1.6,1,1);b.userData.a=i/10*6.28;W.add(b);bact.push(b);}
const bubs=[];for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:'#e0fbfc',transparent:true,opacity:.8}));b.userData.a=Math.random()*6.28;b.userData.o=Math.random();W.add(b);bubs.push(b);}
const sp=ball(.3,'#9d4edd',12);sp.scale.set(1.8,.9,.9);W.add(sp);const beans=[0,1,2].map(()=>{const b=ball(.12,'#8d5524',8);b.scale.set(1.4,1,1);W.add(b);return b;});const can=cyl(.2,.2,.6,'#e63946',16);W.add(can);
const hr=K.heart();W.add(hr);
function base(){only(W);sky('#fdffb6',30,80);hemi.intensity=1.5;[qm,bg,ck,bed,gut,sp,can,hr,...puffs,...icons,...zz,...bact,...bubs,...beans].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);}
function toot(t,x,y,z,col='#b5e48c',big=1){puffs.forEach((p,i)=>{p.visible=true;const q=(t*.8+i/8)%1;p.material.color.set(col);p.position.set(x-q*.9*Math.cos(i),y+q*.8,z-q*.6);p.scale.setScalar((.6+q*1.8)*big);p.material.opacity=.55*(1-q);});}
return [
 (t,d)=>{base();pose(cat,{});cat.rotation.y=-.6;if(t>.8)toot(t-.8,-.25,.35,.6);cat.position.y=t>.8&&t<1?.05:0;qm.visible=true;qm.scale.setScalar(.5);qm.position.set(.85,1.95,1);camAt([0,1.6,5],[0,1.1,1]);},
 (t,d)=>{base();pose(cat,{armR:2});cat.position.set(-1.1,0,1.8);cat.rotation.y=.4;icons.forEach((p,i)=>{const k=clamp(t*8-i*.35);p.visible=k>0;p.scale.setScalar(ease(k));p.position.set(-.2+(i%5)*.5,2.4-(i/5|0)*.5,0);p.material.color.set(i<10?'#b5e48c':'#d9ed92');});camAt([.2,1.6,6.6],[.2,1.5,0]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();bed.visible=true;bed.position.set(0,0,0);cat.rotation.set(0,0,Math.PI/2);cat.position.set(.45,.62,.2);pose(cat,{});cat.userData.eyes.forEach(e=>e.scale.y=.15);zz.forEach((z,i)=>{z.visible=true;const q=(t*.5+i/3)%1;z.position.set(-.7+q*.5,1.3+q*1,.3);z.rotation.z=.5;});
   if((t%1.6)>.8)toot((t%1.6)-.8,.7,.75,.2);camAt([0,2.2,4.6],[0,.8,0]);},
 (t,d)=>{cat.userData.eyes.forEach(e=>e.scale.y=1);base();gut.visible=true;gut.position.set(.7,1.6,0);gut.rotation.z=t*.1;bact.forEach((b,i)=>{b.visible=true;const a=b.userData.a+t*.6;b.position.set(.7+Math.cos(a)*1.4,1.6+Math.sin(a)*1.4,.1);b.rotation.z=a;});
   bubs.forEach(b=>{b.visible=true;const q=(t*.5+b.userData.o)%1;const a=b.userData.a+t*.6;b.position.set(.7+Math.cos(a)*1.4,1.6+Math.sin(a)*1.4+q*.4,.3);b.scale.setScalar(q);});pose(cat,{armR:2});cat.position.set(-1,0,2);cat.rotation.y=.5;camAt([.2,1.8,7],[.2,1.4,0]);},
 (t,d)=>{base();sp.visible=can.visible=true;beans.forEach(b=>b.visible=true);sp.position.set(-1.1,1.1,1.6);beans.forEach((b,i)=>b.position.set(-.15+i*.25,.9,1.8));can.position.set(1.1,1.2,1.6);[sp,can].forEach(o=>o.position.y+=Math.abs(Math.sin(t*4))*.1);
   pose(cat,{armsUp:.4});cat.position.set(0,0,0);if(t>1)toot(t-1,-.3,.35,-.4,'#b5e48c',1.4);camAt([0,1.7,5.4],[0,1.1,.8]);},
 (t,d)=>{base();pose(cat,{armL:-2.7,armR:2.7,squat:.3});toot(t,-.3,.4,.5,'#ffd60a',1.2);puffs.forEach((p,i)=>{if(i%3)p.material.color.set('#e0fbfc');});cat.rotation.y=Math.sin(t*3)*.3;camAt([0,1.6,4.8],[0,1.1,1]);},
 (t,d)=>{base();pose(cat,{});toot(t,-.3,.4,.5,'#e0fbfc',1.2);K.pop(ck,t,1,.6);ck.position.set(.9,2.1,1);camAt([0,1.6,4.8],[0,1.1,1]);},
 (t,d)=>{base();gut.visible=true;gut.position.set(.8,1.7,0);gut.material.color.set('#80ed99');gut.scale.setScalar(.8+Math.sin(t*3)*.03);hr.visible=true;hr.position.set(.8,1.7,.5);hr.scale.setScalar(.6+Math.max(0,Math.sin(t*5))*.15);pose(cat,{armsUp:1});cat.position.set(-.9,Math.abs(Math.sin(t*5))*.15,2);cat.rotation.y=.4;camAt([.2,1.8,6.8],[.2,1.4,0]);},
 (t,d)=>{gut.material.color.set('#ffafcc');base();pose(cat,{armsUp:1});cat.rotation.y=-.3;if(t>.4)toot(t-.4,-.25,.35,.6,'#e0fbfc',.8);cat.position.y=Math.abs(Math.sin(t*5))*.15;K.pop(ck,t,1,.6);ck.position.set(1,2.2,1);camAt([lerp(.3,0,t/d),1.7,lerp(5,6.5,ease(t/d))],[0,1.2,1]);},
];}
