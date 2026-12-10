import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.ground('#95d5b2',80));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const bot=new THREE.Group();const glass=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.6,24,1,true),new THREE.MeshStandardMaterial({color:'#6f1d1b',transparent:true,opacity:.55,side:THREE.DoubleSide}));glass.position.y=.8;
const neck=new THREE.Mesh(new THREE.CylinderGeometry(.12,.35,.5,24,1,true),glass.material);neck.position.y=1.85;const lab=cyl(.36,.36,.4,'#e63946',24);lab.position.y=.9;const cap=cyl(.13,.13,.12,'#e63946',16);cap.position.y=2.15;
bot.add(glass,neck,lab,cap);W.add(bot);
const fz=[];for(let i=0;i<60;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),new THREE.MeshBasicMaterial({color:i%3?'#a26769':'#f4e1d2',transparent:true,opacity:.85}));f.userData={a:Math.random()*6.28,o:Math.random(),s:.5+Math.random()*.5};W.add(f);fz.push(f);}
const dots=[];for(let i=0;i<40;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8}));b.userData={x:(Math.random()-.5)*.55,y:Math.random()*1.5,z:(Math.random()-.5)*.55,o:Math.random()};W.add(b);dots.push(b);}
const ment=new THREE.Group();const md=cyl(.9,.9,.45,'#f8f9fa',32);md.rotation.x=Math.PI/2;ment.add(md);const bumps=[];for(let i=0;i<40;i++){const a=Math.random()*6.28,r=Math.random()*.8;const p=basic(new THREE.SphereGeometry(.04,6,4),'#ced4da');p.position.set(Math.cos(a)*r,Math.sin(a)*r,.23);ment.add(p);bumps.push(p);}W.add(ment);
const mfoam=[];for(let i=0;i<40;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),new THREE.MeshBasicMaterial({color:'#e0fbfc',transparent:true,opacity:.85}));W.add(b);mfoam.push(b);}
const mini=[0,1,2].map(()=>{const m=cyl(.12,.12,.06,'#ffffff',12);m.rotation.x=Math.PI/2;W.add(m);return m;});
function base(){only(W);sky('#bde0fe',40,120);hemi.intensity=1.5;[qm,bg,ck,ment,...fz,...dots,...mfoam,...mini].forEach(o=>o.visible=false);bot.visible=true;bot.position.set(.8,0,1);bot.scale.setScalar(1);cap.visible=true;cat.visible=true;cat.position.set(-.8,0,1.4);cat.rotation.set(0,0,0);}
function fountain(t,x,y,z,H=4,k=1){fz.forEach(f=>{f.visible=k>0;const q=(t*1.2*f.userData.s+f.userData.o)%1;const r=q*.6+.05;f.position.set(x+Math.cos(f.userData.a+q*3)*r*(q>.7?2:1),y+q*H*k,z+Math.sin(f.userData.a+q*3)*r);f.scale.setScalar(.8+q);});}
function inside(t,rise){dots.forEach(d=>{d.visible=true;const q=(t*.3+d.userData.o)%1;d.position.set(bot.position.x+d.userData.x*bot.scale.x,bot.position.y+(rise?(d.userData.y+q*.8)%1.6:d.userData.y+Math.sin(t*3+d.userData.o*9)*.03)*bot.scale.y,bot.position.z+d.userData.z*bot.scale.x);});}
return [
 (t,d)=>{base();cap.visible=false;pose(cat,{armR:2.2});cat.position.set(-.5,0,1.6);cat.rotation.y=.3;mini[0].visible=t<1;mini[0].position.set(.8,lerp(2.4,2,clamp(t)),1);if(t>1)fountain(t-1,.8,2.1,1,3.5,ease(clamp((t-1)/.4)));if(t>1.2)pose(cat,{shock:1,armsUp:1});camAt([0,2.2,6.5],[.2,1.6,1]);},
 (t,d)=>{base();cap.visible=false;fountain(t,.8,2.1,1,5,1);pose(cat,{shock:1,armsUp:.9});cat.position.set(-1.4,0,2);cat.rotation.y=.4;camAt([0,1.8,lerp(7,8,t/d)],[0,2.6,0]);},
 (t,d)=>{base();cat.position.set(-1,0,2.2);cat.rotation.y=.4;pose(cat,{armR:1.8});bot.position.set(.6,0,1);bot.scale.setScalar(1.05);inside(t,false);camAt([0,1.6,6],[.2,1.1,1]);},
 (t,d)=>{base();cat.position.set(-1,0,2.2);cat.rotation.y=.4;pose(cat,{shock:1});bot.position.set(.6,0,1);bot.scale.setScalar(1.05);inside(t,true);cap.rotation.z=Math.sin(t*20)*.1;cap.position.y=2.15+Math.abs(Math.sin(t*20))*.03;camAt([0,1.8,6],[.2,1.3,1]);},
 (t,d)=>{base();bot.visible=false;ment.visible=true;ment.position.set(.6,1.5,1);ment.rotation.set(.2,t*.4,0);pose(cat,{armR:2});cat.position.set(-1.2,0,2);cat.rotation.y=.4;camAt([0,1.6,5.8],[0,1.3,1]);},
 (t,d)=>{base();bot.visible=false;ment.visible=true;ment.position.set(.6,1.5,1);ment.rotation.set(.2,.3,0);ment.updateMatrixWorld(true);mfoam.forEach((b,i)=>{b.visible=true;const q=(t*.8+i/40)%1;const p=bumps[i].getWorldPosition(new THREE.Vector3());b.position.set(p.x,p.y+q*.6,p.z+q*.3);b.scale.setScalar(.4+q*1.6);});pose(cat,{shock:1});cat.position.set(-1.2,0,2);cat.rotation.y=.4;camAt([0,1.6,5.8],[0,1.3,1]);},
 (t,d)=>{base();cat.position.set(-1,0,2.2);cat.rotation.y=.4;pose(cat,{armR:1.6});bot.position.set(.6,0,1);bot.scale.setScalar(1.05);inside(t,false);mini.forEach((m,i)=>{m.visible=true;m.position.set(.6+(i-1)*.12,lerp(2.6,.25+i*.1,ease(clamp(t/1.2-i*.1))),1);m.rotation.z=t*3+i;});camAt([0,1.6,6],[.2,1.1,1]);},
 (t,d)=>{base();bot.visible=false;cat.position.set(0,0,1.4);pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1.4);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5,4.5,t/d)],[0,1.1,1.2]);},
 (t,d)=>{base();cap.visible=false;cat.position.set(-1,0,2.2);cat.rotation.y=.4;pose(cat,{armsUp:.6});bot.position.set(.6,0,1);bot.scale.setScalar(1.05);inside(t*3,true);mini.forEach((m,i)=>{m.visible=true;m.position.set(.6+(i-1)*.12,.25+i*.1,1);});fountain(t,.6,2.8,1,2,1);camAt([0,2,6],[.3,1.8,1]);},
 (t,d)=>{base();cap.visible=false;bot.position.set(2.5,0,-4);fountain(t,2.5,2.1,-4,4.5,1);pose(cat,{armsUp:1});cat.position.set(-1,Math.abs(Math.sin(t*5))*.15,2);K.pop(ck,t,1,.6);ck.position.set(0,2.3,2);camAt([lerp(-.5,-1,t/d),1.8,lerp(6,7.5,ease(t/d))],[.5,1.8,-1]);},
];}
