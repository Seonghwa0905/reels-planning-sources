import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const B=reg(new THREE.Group());
const sand=K.ground('#f4d58d',80);B.add(sand);const sea=K.sea('#3a86ff');sea.position.set(0,-.35,-46);sea.scale.set(1,1,.4);B.add(sea);
const wh=K.whale();wh.position.set(0,1.1,-2.5);wh.rotation.y=-.25;wh.scale.setScalar(1.15);B.add(wh);
const body=wh.userData.body,bel=wh.userData.belly;
const fat=new THREE.Mesh(new THREE.SphereGeometry(1.12,32,20),new THREE.MeshStandardMaterial({color:'#ffd166',transparent:true,opacity:.35}));fat.scale.set(3.2,1.2,1.3);wh.add(fat);
const gas=[];for(let i=0;i<22;i++){const g=ball(.18,'#80ed99',10);g.material=new THREE.MeshBasicMaterial({color:'#57cc99'});g.userData={a:Math.random()*6.28,b:Math.random()*6.28,r:Math.random()};wh.add(g);gas.push(g);}
const cat=makeCat();B.add(cat);const hel=K.helmet('#ffb703');cat.userData.torso.add(hel);
const camr=new THREE.Group();const cb=box(.34,.22,.14,'#222');const ln=cyl(.07,.07,.1,'#555');ln.rotation.x=Math.PI/2;ln.position.z=.1;camr.add(cb,ln);camr.position.set(0,.55,.42);cat.userData.torso.add(camr);
const flash=basic(new THREE.SphereGeometry(.3,12,8),'#ffffff');flash.material.transparent=true;B.add(flash);
const qm=K.qmark();B.add(qm);const bg=K.bang();B.add(bg);const ck=K.check();B.add(ck);const sw=K.sweat();B.add(sw);
const boom=K.rings(4,'#ff7b00');B.add(boom);
const chunks=[];for(let i=0;i<40;i++){const ch=ball(.25+Math.random()*.3,i%3?'#5c6b8a':'#c9184a',8);ch.userData={v:new THREE.Vector3((Math.random()-.5)*10,4+Math.random()*7,(Math.random()-.5)*6+2)};B.add(ch);chunks.push(ch);}
const pole=cyl(.04,.04,2.4,'#6b4226');pole.rotation.z=Math.PI/2.4;B.add(pole);
const stink=[];for(let i=0;i<9;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.4,12,10),new THREE.MeshBasicMaterial({color:'#9ef01a',transparent:true,opacity:.35}));s.userData={a:i/9*6.28};B.add(s);stink.push(s);}
const tape=box(14,.15,.04,'#ffd60a');tape.position.set(0,.8,1.2);B.add(tape);
function base(){only(B);sky('#9bd3f5',50,140);hemi.intensity=1.5;[flash,qm,bg,ck,sw,boom,pole,tape,...chunks,...stink].forEach(o=>o.visible=false);wh.visible=true;wh.scale.setScalar(1.15);fat.visible=false;gas.forEach(g=>g.visible=false);
 body.material.transparent=false;body.material.opacity=1;bel.visible=true;cat.visible=true;cat.position.set(0,0,3);cat.rotation.set(0,0,0);hel.visible=false;camr.visible=false;}
function gasT(t,sp=1,R=1){gas.forEach(g=>{g.visible=true;g.position.set(Math.cos(g.userData.a+t*sp)*2.4*g.userData.r*R,Math.sin(g.userData.b+t*sp*1.3)*.7*R,Math.sin(g.userData.a+t*sp)*.8*R);});}
return [
 (t,d)=>{base();pose(cat,{});cat.rotation.y=Math.PI;cat.position.set(.5,0,2.6);qm.visible=true;qm.scale.setScalar(.7);qm.position.set(1.2,2.1+Math.sin(t*4)*.06,2.6);camAt([lerp(3,1.5,t/d),2.2,lerp(9,8,t/d)],[0,1.2,-1]);},
 (t,d)=>{base();camr.visible=true;pose(cat,{armsUp:.3});cat.position.set(-1.5,0,3.2);cat.rotation.y=Math.PI-.3;const f=(t%1.1)<.12;flash.visible=f;flash.position.set(-1.3,1,2.6);camAt([2,2.5,9],[-.5,1.3,0]);},
 (t,d)=>{base();body.material.transparent=true;body.material.opacity=.45;bel.visible=false;gasT(t,.8,.8);pose(cat,{armR:1.6});cat.position.set(-2.4,0,3.4);cat.rotation.y=.5;camAt([0,2.6,9.5],[-.8,1.2,0]);},
 (t,d)=>{base();body.material.transparent=true;body.material.opacity=.45;bel.visible=false;fat.visible=true;fat.material.opacity=.3+Math.sin(t*4)*.1;gasT(t,1.4,.85);pose(cat,{armL:-2.2});cat.position.set(-2.4,0,3.4);cat.rotation.y=.5;camAt([0,2.6,9.5],[-.8,1.2,0]);},
 (t,d)=>{base();const s=1.15+ease(t/d)*.45+Math.sin(t*10)*.02;wh.scale.setScalar(s);pose(cat,{walk:t*6,armsUp:.4});cat.position.set(lerp(-1.4,-2.4,t/d),0,lerp(3.4,4.2,t/d));cat.rotation.y=.3;
   sw.visible=true;sw.position.set(cat.position.x-.5,2-(t%1)*.4,cat.position.z+.3);camAt([1,3,11],[0,1.5,-1]);},
 (t,d)=>{base();const k=t<.5?0:1;if(k){wh.visible=false;chunks.forEach(ch=>{ch.visible=true;const tt=t-.5;ch.position.set(ch.userData.v.x*tt*.6,Math.max(.1,1.5+ch.userData.v.y*tt*.6-4.9*tt*tt*.36),ch.userData.v.z*tt*.6-2.5);});
   boom.visible=true;boom.position.set(0,1.5,-2.5);boom.userData.tick(t,4);flash.visible=t<.8;flash.scale.setScalar(12*(t-.5)+1);flash.position.set(0,1.5,-2.5);}else wh.scale.setScalar(1.6+t*.2);
   pose(cat,{shock:k,armsUp:k});cat.position.set(-3.4,0,4.2);camAt([Math.sin(t*40)*.15*k+1,3,12],[0,1.5,-1]);},
 (t,d)=>{base();wh.visible=false;chunks.forEach(ch=>{ch.visible=true;ch.position.set(ch.userData.v.x*.7,.15,ch.userData.v.z*.5-2.5);});pose(cat,{shock:1,armsUp:.95});cat.position.set(0,0,3);
   bg.visible=true;bg.position.set(.8,1.6,3);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.8,lerp(6.5,5.8,t/d)],[0,1.1,2]);},
 (t,d)=>{base();hel.visible=true;const sh=1-ease(t/d)*.2;wh.scale.setScalar(1.5*sh);pose(cat,{armR:1.3});cat.position.set(-3.8,0,1.6);cat.rotation.y=.9;pole.visible=true;pole.position.set(-2.8,1.2,1.1);
   stink.forEach((g,i)=>{g.visible=true;const q=(t*.7+i/stink.length)%1;g.position.set(-2.6-q*.6,1.2+q*2.2,.6+q*.4);g.scale.setScalar(.4+q*.8);g.material.opacity=.45*(1-q);});camAt([-.5,2.5,8],[-2,1.2,0]);},
 (t,d)=>{base();wh.scale.setScalar(1.2);pose(cat,{armL:-2.7,armR:2.7,squat:.4});cat.position.set(-1.6,0,3);cat.rotation.y=Math.sin(t*3)*.3;
   stink.forEach((s,i)=>{s.visible=true;s.material.opacity=.3;const a=s.userData.a+t*.8;s.position.set(-1.6+Math.cos(a)*1.3,1+Math.sin(a*2)*.4+.4,3+Math.sin(a)*1.1);s.scale.setScalar(1+Math.sin(t*3+i)*.2);});camAt([-1,2,7],[-1.4,1.1,2]);},
 (t,d)=>{base();tape.visible=true;camr.visible=true;pose(cat,{armsUp:.3});cat.position.set(1.2,0,6.5);cat.rotation.y=Math.PI;const f=t>.6&&t<.75;flash.visible=f;flash.position.set(1.2,1,6.1);
   ck.visible=t>1;ck.position.set(2.3,2.2,6.5);ck.scale.setScalar(ease(clamp((t-1)/.4)));camAt([lerp(4,5,t/d),2.6,lerp(11,12.5,t/d)],[.5,1.3,1.5]);},
];}
