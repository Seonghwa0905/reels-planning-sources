import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());
const floor=box(80,.4,60,'#3d405b');floor.position.set(0,-6,-10);A.add(floor);
const layA=basic(new THREE.BoxGeometry(40,6,.1),'#03045e',.65);layA.position.set(-10,-1,-4);A.add(layA);
const layB=basic(new THREE.BoxGeometry(40,6,.1),'#90e0ef',.55);layB.position.set(10,-1,-4);A.add(layB);
const sub=new THREE.Group();const hull=new THREE.Mesh(new THREE.CapsuleGeometry(.7,2.4,8,16),M('#ffb703'));hull.rotation.z=Math.PI/2;const tower=box(.6,.6,.5,'#fb8500');tower.position.set(.7,.8,0);
const win=basic(new THREE.CircleGeometry(.32,20),'#caf0f8');win.position.set(-.5,.05,.71);const prop=box(.08,.8,.2,'#8d99ae');prop.position.set(1.9,0,0);sub.add(hull,tower,win,prop);A.add(sub);
const cat=makeCat();cat.scale.setScalar(.5);cat.position.set(-.4,.45,0);sub.add(cat);
const cat2=makeCat();A.add(cat2);
const bubbles=[];for(let i=0;i<14;i++){const b=basic(new THREE.SphereGeometry(.08,8,6),'#caf0f8',.7);b.userData.o=Math.random();A.add(b);bubbles.push(b);}
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>A.add(o));
const up=arrow(1,'#2dc653',.1);A.add(up);const dn=arrow(1,'#ef233c',.1);dn.rotation.z=Math.PI;A.add(dn);
const salt=[];for(let i=0;i<30;i++){const s=box(.12,.12,.12,'#ffffff');s.userData={x:(Math.random()-.5)*8,y:-3+Math.random()*4};A.add(s);salt.push(s);}
function base(){only(A);sky('#0077b6',8,40);hemi.intensity=1.4;sun.intensity=1;[qm,bg,ck,xm,up,dn,cat2,layA,layB,...salt,...bubbles].forEach(o=>o.visible=false);sub.visible=true;sub.position.set(0,0,0);sub.rotation.set(0,0,0);pose(cat,{});}
const bob=t=>Math.sin(t*2)*.08;
const bub=(t,x,y)=>bubbles.forEach(b=>{b.visible=true;const q=(t*.5+b.userData.o)%1;b.position.set(x+Math.sin(b.userData.o*20+t)*.3,y+q*3,.5);});
return [
 (t,d)=>{base();sub.position.y=t<d*.45?bob(t):-ease((t-d*.45)/(d*.5))*1.3;pose(cat,{shock:t>d*.45?1:0,armsUp:t>d*.45?1:0});camAt([0,.6,7],[0,-.9,0]);},
 (t,d)=>{base();sub.visible=false;cat2.visible=true;cat2.position.set(0,-1.2,1);pose(cat2,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,.8,1);sky('#0096c7',8,40);camAt([0,.3,4.4],[0,0,1]);},
 (t,d)=>{base();layA.visible=layB.visible=true;sub.position.set(0,1.5,2);sub.scale.setScalar(.5);camAt([0,.5,9],[0,-.5,-2]);},
 (t,d)=>{base();sub.scale.setScalar(1);sub.visible=false;layA.visible=layB.visible=true;salt.forEach((s,i)=>{s.visible=s.userData.x<0||i%4==0;s.position.set(s.userData.x,s.userData.y+Math.sin(t+i)*.1,-3.5);s.rotation.set(t+i,t,0);});down();
  function down(){dn.visible=true;dn.position.set(-3,1.5,-3);dn.scale.setScalar(.8);up.visible=true;up.position.set(3,-1.5,-3);up.scale.setScalar(.8);}camAt([0,0,7],[0,0,-3]);},
 (t,d)=>{base();sub.scale.setScalar(1);layA.visible=true;layA.position.x=0;up.visible=true;up.position.set(0,-2.6,1);up.scale.setScalar(.7);sub.position.y=bob(t);camAt([1.5,.3,6.5],[0,-.4,0]);},
 (t,d)=>{base();layA.visible=layB.visible=true;layA.position.x=-10;sub.position.set(lerp(-6,0,ease(t/d)),bob(t),-3);camAt([0,.3,7],[lerp(-3,0,t/d),-.3,-3]);},
 (t,d)=>{base();layB.visible=true;layB.position.x=0;const k=ease(clamp((t-.3)/(d*.7)));sub.position.y=-k*1.5;sub.rotation.z=-k*.25;pose(cat,{shock:1,armsUp:1});dn.visible=true;dn.position.set(1.8,1,0);dn.scale.setScalar(.7);bg.visible=true;bg.position.set(-1.5,.9,0);bg.scale.setScalar(.8);camAt([0,.4,7.5],[0,-1.4,0]);},
 (t,d)=>{base();layA.visible=layB.visible=true;layA.position.x=-10;layB.position.x=10;sub.scale.setScalar(.6);sub.position.set(-1,lerp(1,-1.2,ease(clamp((t-.5)/1.2))),-3.8);camAt([lerp(2,0,t/d),.5,8],[0,-.5,-3]);},
 (t,d)=>{base();const k=ease(clamp((t-.6)/(d*.6)));sub.position.y=-1+k*1.6;bub(t,sub.position.x-.4,sub.position.y+.4);up.visible=true;up.position.set(-2.1,-.9,0);up.scale.setScalar(.7);pose(cat,{armsUp:k});camAt([0,.3,7.5],[0,-.5,0]);},
 (t,d)=>{base();sub.position.y=bob(t)+.2;pose(cat,{armsUp:t>.6?1:0,wave:1});K.pop(ck,t,.8,.6);ck.position.set(1.6,1.6,0);camAt([lerp(.5,0,t/d),.6,lerp(6,8,ease(t/d))],[0,0,0]);},
];}
