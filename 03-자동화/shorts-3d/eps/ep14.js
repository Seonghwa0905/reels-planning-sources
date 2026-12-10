import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const R=reg(new THREE.Group());const room=new THREE.Group();R.add(room);
const wedgeGeo=new THREE.ConeGeometry(.32,1,4);const wm=M('#5c677d'),wm2=M('#7d8597');
function wall(w,h,place){for(let i=0;i<w;i++)for(let j=0;j<h;j++){const m=new THREE.Mesh(wedgeGeo,(i+j)%2?wm:wm2);place(m,i-(w-1)/2,j);room.add(m);}}
wall(16,9,(m,i,j)=>{m.position.set(i*.6,j*.6+.3,-5);m.rotation.x=Math.PI/2;});
wall(14,9,(m,i,j)=>{m.position.set(-4.8,j*.6+.3,i*.6-1);m.rotation.z=-Math.PI/2;});
wall(14,9,(m,i,j)=>{m.position.set(4.8,j*.6+.3,i*.6-1);m.rotation.z=Math.PI/2;});
const grid=new THREE.GridHelper(10,20,'#adb5bd','#adb5bd');grid.position.y=.02;room.add(grid);
const pit=box(10,.1,12,'#33415c');pit.position.set(0,-.5,0);room.add(pit);
const chair=new THREE.Group();const seat=box(.8,.12,.8,'#e9ecef');seat.position.y=.5;const bk=box(.8,.8,.1,'#e9ecef');bk.position.set(0,.9,-.4);const leg=cyl(.05,.05,.5,'#adb5bd');leg.position.y=.25;chair.add(seat,bk,leg);room.add(chair);
const cat=makeCat();R.add(cat);
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>R.add(o));
const spk=new THREE.Group();const sb=box(.7,1,.6,'#212529');const cone=cyl(.22,.22,.05,'#6c757d');cone.rotation.x=Math.PI/2;cone.position.z=.31;spk.add(sb,cone);R.add(spk);
const waves=K.rings(4,'#4cc9f0');R.add(waves);
const heart=K.heart();R.add(heart);const hr=K.rings(3,'#ef476f');R.add(hr);const gr=K.rings(3,'#ffd166');R.add(gr);
const clock=new THREE.Group();const face=cyl(.7,.7,.1,'#ffffff',32);face.rotation.x=Math.PI/2;const rim=new THREE.Mesh(new THREE.TorusGeometry(.7,.06,8,32),M('#ef476f'));const hand=box(.06,.55,.05,'#111');hand.geometry.translate(0,.25,0);hand.position.z=.08;clock.add(face,rim,hand);R.add(clock);
const hp=new THREE.Group();const band=new THREE.Mesh(new THREE.TorusGeometry(.6,.07,8,24,Math.PI),M('#ff006e'));band.position.y=.1;const e1=cyl(.25,.25,.25,'#222');e1.rotation.z=Math.PI/2;e1.position.set(-.6,.05,0);const e2=e1.clone();e2.position.x=.6;
const stand=cyl(.05,.05,1.4,'#adb5bd');stand.position.y=-.7;hp.add(band,e1,e2,stand);R.add(hp);
// outside
const O=reg(new THREE.Group());O.add(K.ground('#ced4da'));const dframe=box(2.2,3,.3,'#495057');dframe.position.set(-2,1.5,-3);O.add(dframe);const dk=box(1.6,2.6,.32,'#212529');dk.position.set(-2,1.3,-2.98);O.add(dk);
const noise=K.rings(3,'#ffd166');O.add(noise);
function inR(){only(R);[cat,qm,bg,ck].forEach(o=>R.add(o));sky('#1b263b',30,60);hemi.intensity=1.3;room.rotation.set(0,0,0);[qm,bg,ck,spk,waves,heart,hr,gr,clock,hp].forEach(o=>o.visible=false);chair.visible=true;chair.position.set(0,0,1);
 cat.visible=true;cat.position.set(0,.45,1.05);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);}
return [
 (t,d)=>{inR();chair.visible=false;pose(cat,{walk:t*5});cat.position.set(0,0,lerp(4,2.5,clamp(t/1.5)));qm.visible=t>1.4;qm.scale.setScalar(.6);qm.position.set(.9,2.1,cat.position.z);camAt([0,2.2,lerp(9,7.5,ease(t/d))],[0,1.8,0]);},
 (t,d)=>{inR();chair.visible=false;cat.position.set(-1.7,0,1.8);cat.rotation.y=.6;pose(cat,{armR:1.6});spk.visible=true;spk.position.set(1.6,1,1);waves.visible=true;waves.position.set(1.6,1,1.4);waves.userData.tick(t,1.5);
   waves.children.forEach(r=>r.material.opacity*=.8);camAt([0,2.6,lerp(8,9,t/d)],[0,1.6,-1]);},
 (t,d)=>{inR();pose(cat,{squat:.6});clock.visible=true;clock.position.set(1.5,2.2,1);hand.rotation.z=-t*3;camAt([.5,2,5.5],[.5,1.4,1]);},
 (t,d)=>{inR();pose(cat,{squat:.6,armR:2.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.8,2.15+Math.sin(t*4)*.05,1.05);cat.rotation.y=Math.sin(t*2)*.25;camAt([0,1.9,4.6],[0,1.4,1]);},
 (t,d)=>{inR();pose(cat,{squat:.6,shock:1});const b=1+Math.max(0,Math.sin(t*7))*.25;heart.visible=hr.visible=true;heart.position.set(1.3,1.7,1.2);heart.scale.setScalar(.8*b);hr.position.set(1.3,1.6,1.2);hr.userData.tick(t,.9);camAt([.5,1.9,5],[.5,1.4,1]);},
 (t,d)=>{inR();pose(cat,{squat:.6,armL:-.1,armR:.1});cat.rotation.z=Math.sin(t*10)*.03;gr.visible=true;gr.position.set(0,1,1.5);gr.rotation.x=0;gr.userData.tick(t*1.4,.6);camAt([0,1.6,4.4],[0,1.2,1]);},
 (t,d)=>{inR();chair.visible=false;cat.position.set(0,0,1.2);pose(cat,{armL:-1.3,armR:1.3});cat.rotation.z=Math.sin(t*2.2)*.25;room.rotation.z=Math.sin(t*1.3)*.08;camAt([Math.sin(t)*.6,1.8,5.6],[0,1.3,1]);},
 (t,d)=>{inR();pose(cat,{squat:.6,shock:1,armsUp:.95});bg.visible=true;bg.position.set(.8,2,1.05);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.9,4.4],[0,1.5,1]);},
 (t,d)=>{inR();chair.visible=false;hp.visible=true;hp.position.set(1,1.5,1);hp.rotation.y=Math.sin(t)*.4;waves.visible=true;waves.position.set(1,1.5,1);waves.userData.tick(t,.8);cat.position.set(-1.2,0,1.5);cat.rotation.y=.5;pose(cat,{armR:1.8});
   ck.visible=t>1;ck.position.set(1,2.6,1);ck.scale.setScalar(.6*ease(clamp((t-1)/.4)));camAt([0,2,6],[0,1.4,1]);},
 (t,d)=>{only(O);sky('#f8f9fa',30,90);hemi.intensity=1.5;[qm,bg,ck].forEach(o=>{O.add(o);o.visible=false;});O.add(cat);cat.visible=true;cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);
   cat.position.set(lerp(-2,0,ease(clamp(t/1))),0,lerp(-2,1.5,ease(clamp(t/1))));pose(cat,t<1?{walk:t*6}:{armsUp:1});noise.visible=true;noise.position.set(0,.05,1.5);noise.rotation.x=Math.PI/2;noise.userData.tick(t,1.6);
   ck.visible=t>1.2;ck.position.set(1.2,2.3,1.5);ck.scale.setScalar(.7*ease(clamp((t-1.2)/.4)));camAt([lerp(1,0,t/d),2.2,lerp(6,8,ease(t/d))],[0,1.4,0]);},
];}
