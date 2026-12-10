export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,M,hemi,sun}=c;
function moon(r){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),new THREE.MeshStandardMaterial({color:'#e9e6dc',emissive:'#bdb8a6',emissiveIntensity:.6,roughness:.9}));g.add(m);
 for(let i=0;i<14;i++){const cr=new THREE.Mesh(new THREE.SphereGeometry(r*(.08+Math.random()*.12),10,8),new THREE.MeshStandardMaterial({color:'#b8b3a3',emissive:'#8c877a',emissiveIntensity:.5}));const v=new THREE.Vector3().randomDirection();if(v.z<0)v.z*=-1;cr.position.copy(v.multiplyScalar(r*.97));cr.scale.z=.3;cr.lookAt(0,0,0);g.add(cr);}
 g.userData.m=m;return g;}
// night hill
const N=reg(new THREE.Group());
const hill=new THREE.Mesh(new THREE.SphereGeometry(30,40,20),M('#2d6a4f'));hill.position.y=-29.6;N.add(hill);
const sky1=moon(3);sky1.position.set(6,14,-40);N.add(sky1);
const stars=new THREE.Group();N.add(stars);for(let i=0;i<120;i++){const s=basic(new THREE.SphereGeometry(.12,4,3),'#ffffff');s.position.set((Math.random()-.5)*160,Math.random()*60+5,-60-Math.random()*20);stars.add(s);}
const cat=makeCat();cat.scale.setScalar(1.6);cat.position.set(0,.35,4);N.add(cat);
const moonLight=new THREE.PointLight('#fff6d5',0,200);moonLight.position.set(6,14,-30);N.add(moonLight);
// diagram
const D=reg(new THREE.Group());
const earth=new THREE.Group();D.add(earth);
const land=new THREE.Mesh(new THREE.SphereGeometry(3,32,24),M('#57cc99'));earth.add(land);
const water=new THREE.Mesh(new THREE.SphereGeometry(3.3,40,30),new THREE.MeshStandardMaterial({color:'#3a86ff',transparent:true,opacity:.75,roughness:.3}));earth.add(water);
const dm=moon(1);D.add(dm);
const pullA=arrow(2,'#ff9f1c',.12);pullA.rotation.z=-Math.PI/2;D.add(pullA);
const ecat=makeCat();ecat.scale.setScalar(.7);ecat.position.set(0,3.25,0);earth.add(ecat);
// coast
const C=reg(new THREE.Group());
const beach=box(40,1,30,'#e9c46a');beach.position.set(0,-.5,0);beach.rotation.x=-.12;C.add(beach);
const sea=new THREE.Mesh(new THREE.BoxGeometry(60,4,40),new THREE.MeshStandardMaterial({color:'#4895ef',transparent:true,opacity:.85,roughness:.3}));C.add(sea);
function house(x,z,c){const g=new THREE.Group();const b=box(2,1.6,2,c);b.position.y=.8;const r=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.2,4),M('#9d0208'));r.position.y=2.2;r.rotation.y=Math.PI/4;g.add(b,r);g.position.set(x,z*-.12*-1+.1,z);return g;}
const hs=[house(-5,-8,'#ffd6a5'),house(0,-9,'#caffbf'),house(5,-8,'#bdb2ff')];hs.forEach(h=>{h.position.y=1.0;C.add(h);});
const boat=new THREE.Group();C.add(boat);{const hb=box(2.4,.6,1,'#e76f51');const mast=cyl(.06,.06,2,'#6b4226');mast.position.y=1.2;const sail=box(.05,1.4,1,'#ffffff');sail.position.set(.2,1.3,0);boat.add(hb,mast,sail);}
const ccat=makeCat();ccat.scale.setScalar(1.4);C.add(ccat);
function night(bright){only(N);const b=bright;sky(b>.5?'#3c4f8a':'#0b1026',80,200);hemi.intensity=.35+b*.9;moonLight.intensity=b*800;}
return [
 (t,d)=>{night(.2+.6*ease(t/d));const s=lerp(1,2,ease(t/d));sky1.scale.setScalar(s);pose(cat,{});cat.position.set(2.6,.35,3.5);cat.rotation.y=Math.PI*.9;camAt([0,1.6,lerp(12,11,t/d)],[3,7,-20]);},
 (t,d)=>{night(.8);const s=t<.8?1:lerp(1,2,ease((t-.8)/.8));sky1.scale.setScalar(s);pose(cat,{shock:t>1.2?1:0,armsUp:t>1.2?.8:0});cat.position.set(2.6,.35,3.5);cat.rotation.y=Math.PI*.9;camAt([0,1.6,12],[4,8,-25]);},
 (t,d)=>{night(.8);sky1.scale.setScalar(2);sky1.rotation.y=t*.1;camAt([5.5,13.5,lerp(-18,-22,t/d)],[6,14,-40]);},
 (t,d)=>{night(lerp(.4,1,ease(t/1.5)));sky1.scale.setScalar(2);cat.position.set(0,.35,4);pose(cat,{wave:t*7});cat.rotation.y=.3;camAt([lerp(3,2,t/d),2.5,10],[0,2,0]);},
 (t,d)=>{only(C);sky('#0b1026',80,200);hemi.intensity=.8;sea.position.y=-1.6+Math.sin(t*1.2)*.3;boat.position.set(-4,sea.position.y+2,4);boat.rotation.z=Math.sin(t*2)*.1;ccat.position.set(3,1.2,-3);ccat.visible=true;pose(ccat,{shock:0});camAt([0,6,18],[0,1,-2]);},
 (t,d)=>{only(D);sky('#0b0d21',200,400);hemi.intensity=1;dm.position.set(11,0,0);const k=.5+.5*Math.sin(t*1.5);water.scale.set(1+.06+.04*k,1-.03,1-.03);pullA.position.set(4.6,0,0);pullA.visible=true;pullA.scale.setScalar(.8);
   earth.rotation.y=t*.4;camAt([5.5,lerp(5,3,t/d),lerp(31,29,t/d)],[5.5,0,0]);},
 (t,d)=>{only(D);sky('#0b0d21',200,400);hemi.intensity=1;dm.position.set(11,0,0);const k=ease(t/1.5);water.scale.set(1+.12*k,1-.05*k,1-.05*k);pullA.visible=false;earth.rotation.y=0;camAt([5.5,10,28],[5.5,0,0]);},
 (t,d)=>{only(D);sky('#0b0d21',200,400);hemi.intensity=1;const k=ease(t/1.6);dm.position.set(lerp(11,6.5,k),0,0);water.scale.set(1+.12+.35*k,1-.05-.12*k,1-.05-.12*k);pullA.visible=true;pullA.position.set(lerp(4.6,3.9,k),0,0);pullA.scale.setScalar(.8+k*.8);
   camAt([3.5,7,20],[3.5,0,0]);},
 (t,d)=>{only(D);sky('#0b0d21',200,400);hemi.intensity=1;dm.position.set(6.5,0,0);water.scale.set(1.47,.83,.83);pullA.visible=false;earth.rotation.y=0;
   ecat.scale.setScalar(.7);pose(ecat,{shock:1,armsUp:.9});camAt([0,4.6,lerp(5,4,t/d)],[0,3.8,0]);},
 (t,d)=>{only(C);sky('#1b2a4a',80,200);hemi.intensity=.9;sea.position.y=lerp(-1.6,1.2,ease(t/(d*.8)));boat.position.set(-4,sea.position.y+2,lerp(4,-2,t/d));ccat.position.set(3,lerp(1.2,1.2,0),-3);ccat.visible=true;pose(ccat,{shock:1,armsUp:.9});camAt([0,7,18],[0,1,-3]);},
 (t,d)=>{only(C);sky('#1b2a4a',80,200);hemi.intensity=.9;sea.position.y=lerp(-1.6,-4.6,ease(t/(d*.8)));const bz=4;boat.position.set(-4,Math.max(sea.position.y+2,.9),bz);boat.rotation.z=-.25*ease(t/d);ccat.position.set(-1,1,3);pose(ccat,{shock:1});ccat.rotation.y=.5;camAt([2,6,20],[0,0,0]);},
 (t,d)=>{night(.25);sky1.scale.setScalar(1);cat.position.set(2.6,.35,3.5);pose(cat,{wave:t*7});cat.rotation.y=Math.PI*.9;camAt([0,lerp(1.6,2.4,t/d),lerp(12,14,t/d)],[3,7,-20]);},
];}
