import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#8d6e63',200));
const vol=K.mountain(9,10,false);vol.position.set(0,0,-22);A.add(vol);
const crater=basic(new THREE.CircleGeometry(1.4,16),'#ff4d00');crater.rotation.x=-Math.PI/2;crater.position.set(0,9.02,-22);A.add(crater);
const lava=[];for(let i=0;i<10;i++){const l=ball(.5,'#ff5400',10);l.material=new THREE.MeshBasicMaterial({color:i%2?'#ff7b00':'#d00000'});l.scale.y=.35;A.add(l);lava.push(l);}
const ash=[];for(let i=0;i<40;i++){const a=ball(1,'#6c757d',10);a.material=new THREE.MeshStandardMaterial({color:i%3?'#6c757d':'#495057',flatShading:true});a.userData={o:Math.random(),x:(Math.random()-.5)*8,s:.6+Math.random()*1.2};A.add(a);ash.push(a);}
const houses=[];for(let i=0;i<4;i++){const h=K.house(['#ffd6a5','#caffbf','#ffc6ff','#9bf6ff'][i]);h.position.set(-4.5+i*3,0,-4);h.scale.setScalar(.8);A.add(h);houses.push(h);}
const cat=makeCat();A.add(cat);const helm=K.helmet();cat.userData.torso.parent.add?0:0;
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const car=new THREE.Group();const cb=box(1.6,.5,.8,'#4361ee');cb.position.y=.45;const ct=box(.9,.4,.7,'#4cc9f0');ct.position.set(-.1,.85,0);car.add(cb,ct);[[-.5,.4],[.5,.4],[-.5,-.4],[.5,-.4]].forEach(([x,z])=>{const w=cyl(.2,.2,.12,'#222',12);w.rotation.x=Math.PI/2;w.position.set(x,.2,z);car.add(w);});A.add(car);
const fire=[];for(let i=0;i<8;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.15,.5,6),new THREE.MeshBasicMaterial({color:i%2?'#ffba08':'#e85d04'}));A.add(f);fire.push(f);}
function base(){only(A);sky('#ffb4a2',40,160);hemi.intensity=1.5;sun.intensity=2;[qm,bg,ck,xm,sw,car,...lava,...ash,...houses,...fire].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});}
function flowAt(k,z0,z1,w=1){ash.forEach(a=>{a.visible=true;const q=clamp(k-a.userData.o*.25);const z=lerp(z0,z1,q);a.position.set(a.userData.x*w,Math.max(.5,(z-z1)*-0)+a.userData.s*.8+Math.sin(a.userData.o*9)*.4,z+a.userData.o*2);a.scale.setScalar(a.userData.s*(.6+q*.6));});}
function slope(k){ash.forEach(a=>{a.visible=true;const q=clamp(k*1.3-a.userData.o*.3);const z=lerp(-20,-2,q);const y=lerp(8.5,0,q)+a.userData.s*.6;a.position.set(a.userData.x*lerp(.2,1,q),y,z);a.scale.setScalar(a.userData.s*(.5+q*.7));});}
const lavaFlow=(t)=>lava.forEach((l,i)=>{l.visible=true;l.position.set(Math.sin(i*1.7)*.8,.1,lerp(-6,-1.2,clamp(t*.12))-i*.5);});
return [
 (t,d)=>{base();lava.forEach((l,i)=>{l.visible=true;const q=(t*.4+i/10)%1;l.position.set(Math.sin(i*2)*1.2*q,9.2+Math.sin(q*Math.PI)*2.5,-22+q*2);l.scale.setScalar(.8);});cat.visible=false;camAt([lerp(-2,0,t/d),2.5,lerp(9,7,ease(t/d))],[0,4,-12]);},
 (t,d)=>{base();lavaFlow(t);cat.position.set(lerp(.3,-1.2,t/d),0,1.5);cat.rotation.y=-Math.PI/2;pose(cat,{walk:t*6});K.pop(ck,t,1,.5);ck.position.set(-1,2.3,1.5);camAt([2.2,1.8,5.5],[-.3,.8,0]);},
 (t,d)=>{base();sky('#ced4da',30,120);slope(clamp(t/d*1.2));cat.visible=false;bg.visible=true;bg.position.set(2.5,5,-4);bg.scale.setScalar(.8);camAt([3,3,10],[0,3,-8]);},
 (t,d)=>{base();sky('#ced4da',30,120);slope(clamp(t/d));cat.visible=false;camAt([10,6,10],[0,3,-12]);},
 (t,d)=>{base();sky('#ced4da',30,120);car.visible=true;car.position.set(lerp(-2,6,t/d),0,1);car.rotation.y=0;flowAt(clamp(t/d*1.4),-1,1,.4);ash.forEach(a=>{a.position.x=lerp(-9,5.5,clamp(t/d*1.2))+a.userData.x*.5;a.position.z=-2-a.userData.o*2;a.position.y=a.userData.s*.5;a.scale.setScalar(a.userData.s*.6);});cat.visible=false;camAt([1.5,1.8,8.5],[1.5,1,0]);},
 (t,d)=>{base();fire.forEach((f,i)=>{f.visible=true;f.position.set(-1+i*.3,.25+Math.abs(Math.sin(t*8+i))*.15,0);});const th=new THREE.Vector3();pose(cat,{shock:1,armL:-1.4,armR:1.4});cat.position.set(0,0,1.6);sw.visible=true;sw.position.set(.45,1.65,1.8);xm.visible=true;xm.scale.setScalar(.55);xm.position.set(-.9,2,1.6);camAt([0,1.4,4.6],[0,1,1]);},
 (t,d)=>{base();sky('#adb5bd',20,90);houses.forEach(h=>h.visible=true);cat.visible=false;ash.forEach(a=>{a.visible=true;const q=clamp(t/d*1.3-a.userData.o*.3);a.position.set(a.userData.x*.8,a.userData.s*.6+lerp(3,0,q),lerp(-12,-3,q));a.scale.setScalar(a.userData.s*.9);});camAt([0,2.5,6],[0,1.2,-4]);},
 (t,d)=>{base();pose(cat,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();car.visible=true;car.position.set(lerp(0,7,ease(clamp((t-.8)/(d-.8)))),0,1);cat.visible=t<.8;cat.position.set(-1,0,1);pose(cat,{walk:t*6});cat.rotation.y=Math.PI/2;K.pop(ck,t,1.1,.6);ck.position.set(car.position.x,2.1,1);camAt([1.5,2,8],[2,1,-2]);},
 (t,d)=>{base();sky('#adb5bd',30,120);slope(.35+t/d*.2);cat.position.set(0,0,3);pose(cat,{armL:-.2,armR:1.4+Math.sin(t*6)*.3});camAt([lerp(1,0,t/d),2,lerp(8,9.5,ease(t/d))],[0,1.3,-2]);},
];}
