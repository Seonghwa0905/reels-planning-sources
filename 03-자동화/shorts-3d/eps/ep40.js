import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());const sea=K.sea('#0077b6');A.add(sea);
function crest(col='#48cae4'){const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,8,24,1,false,0,Math.PI),new THREE.MeshStandardMaterial({color:col,roughness:.3,side:THREE.DoubleSide}));m.rotation.z=Math.PI/2;const g=new THREE.Group();g.add(m);const foam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,8,8),M('#ffffff'));foam.rotation.z=Math.PI/2;foam.position.y=1;g.add(foam);g.userData.foam=foam;return g;}
const W=[crest('#48cae4'),crest('#00b4d8'),crest('#90e0ef')];W.forEach(w=>A.add(w));const big=crest('#0096c7');A.add(big);
const ship=new THREE.Group();const hull=box(3,.8,1.2,'#e63946');hull.position.y=.3;const cab=box(1,.8,.9,'#f1faee');cab.position.set(-.6,1.1,0);const mast=cyl(.05,.05,1.6,'#6c757d');mast.position.set(.6,1.4,0);ship.add(hull,cab,mast);A.add(ship);
const cat=makeCat();cat.scale.setScalar(.5);cat.position.set(.5,.7,0);ship.add(cat);
const cat2=makeCat();A.add(cat2);
const apt=new THREE.Group();for(let i=0;i<10;i++){const f=box(1.4,.45,1,i%2?'#e9ecef':'#ced4da');f.position.y=.225+i*.46;apt.add(f);}A.add(apt);
const cam2=new THREE.Group();const cb=box(.7,.5,.5,'#495057');const lens=cyl(.15,.15,.3,'#111',12);lens.rotation.x=Math.PI/2;lens.position.z=.35;const pole=cyl(.06,.06,4,'#adb5bd');pole.position.y=-2.2;cam2.add(cb,lens,pole);A.add(cam2);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>A.add(o));
function base(){only(A);sky('#a2d2ff',40,160);hemi.intensity=1.5;sun.intensity=2;[qm,bg,ck,xm,cat2,apt,cam2,big,...W].forEach(o=>o.visible=false);ship.visible=true;ship.position.set(0,0,0);ship.rotation.set(0,0,0);pose(cat,{});}
const rock=t=>{ship.rotation.z=Math.sin(t*1.6)*.06;ship.position.y=Math.sin(t*1.6)*.06;};
function setW(w,x,z,h,rot=0){w.visible=true;w.position.set(x,0,z);w.rotation.y=rot;w.scale.set(1,h,.9);}
return [
 (t,d)=>{base();rock(t);const k=ease(clamp((t-.6)/(d*.6)));setW(big,0,-5+k*1.5,lerp(.2,4.5,k));pose(cat,{shock:k>.3?1:0,armsUp:k>.3?1:0});camAt([5,1.4,9],[0,.9,-2]);},
 (t,d)=>{base();setW(big,0,-3,4.5);big.scale.z=1.1;ship.position.set(0,0,1.5);rock(t);ship.position.z=1.5;bg.visible=true;bg.position.set(1.6,3,1.5);bg.scale.setScalar(.9);camAt([3,1.2,10],[0,1.5,-1]);},
 (t,d)=>{base();ship.visible=false;cat2.visible=true;cat2.position.set(0,0,1);pose(cat2,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();ship.visible=false;cat2.visible=true;cat2.position.set(0,0,1);pose(cat2,{armL:-.3,armR:.3});cat2.rotation.y=Math.sin(t*3)*.4;cat2.userData.smile&&(cat2.userData.smile.visible=true);xm.visible=true;xm.scale.setScalar(.5);xm.position.set(.9,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();ship.visible=false;setW(big,0,-3,lerp(.5,4,ease(clamp(t/1.2))));cam2.visible=true;cam2.position.set(-3,2.3,0);cam2.rotation.y=.4;apt.visible=t>1.4;apt.position.set(5.2,0,-1);camAt([0,2.2,10],[0,2,-2]);},
 (t,d)=>{base();ship.scale.setScalar(.6);ship.position.set(0,0,0);[[0,-4,0],[Math.PI/3,-4,1],[-Math.PI/3,-4,2]].forEach(([r,z],i)=>{const w=W[i];w.visible=true;w.rotation.y=r;const q=((t*.25+i/3)%1);w.position.set(Math.sin(r)*lerp(8,-8,q),0,Math.cos(r)*lerp(-8,8,q)*.6-1);w.scale.set(.8,.8,.6);});camAt([0,9,12],[0,0,-1]);},
 (t,d)=>{base();ship.visible=false;const k=ease(clamp(t/(d*.8)));[[-6,0],[6,1],[0,2]].forEach(([x0],i)=>{const w=W[i];w.visible=true;w.rotation.y=0;w.position.set(lerp(x0*.2,0,k),0,lerp(-6+i*0,-3,k)+(i==2?lerp(-6,0,k):0));w.scale.set(.9,.9,.7);});W[0].position.x=lerp(-5,0,k);W[1].position.x=lerp(5,0,k);qm.visible=true;qm.scale.setScalar(.6);qm.position.set(0,2.8,-3);camAt([0,4,11],[0,1,-3]);},
 (t,d)=>{base();ship.visible=false;const k=ease(clamp(t/(d*.6)));W.forEach(w=>{w.visible=k<.5;w.position.set(0,0,-3);w.scale.set(.9,.9,.7);});setW(big,0,-3,lerp(1,5,k));apt.visible=true;apt.position.set(5.2,0,-1);camAt([0,2.5,12],[0,2.3,-3]);},
 (t,d)=>{base();rock(t);const k=t/d;const h=Math.sin(clamp(k*1.2)*Math.PI)*4.5;setW(big,0,-4,Math.max(.05,h));big.visible=h>.1;camAt([5,1.4,9],[0,.9,-2]);},
 (t,d)=>{base();rock(t);ship.position.z=1;pose(cat,{armsUp:t>.6?1:0,wave:1});K.pop(ck,t,.8,.6);ck.position.set(1.6,2.2,1);setW(big,0,-5,lerp(.3,1.5,ease(t/d)));camAt([lerp(4,2,t/d),1.8,lerp(8,9.5,ease(t/d))],[0,1,0]);},
];}
