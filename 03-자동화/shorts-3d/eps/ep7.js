export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,M,hemi}=c;
const ICE=new THREE.MeshStandardMaterial({color:'#e0fbfc',emissive:'#9bd8ff',emissiveIntensity:.4,roughness:.2,transparent:true,opacity:.95});
function flake(arms=1,branch=1){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.06,6),ICE);core.rotation.x=Math.PI/2;g.add(core);
 g.userData.arms=[];for(let i=0;i<6;i++){const a=new THREE.Group();a.rotation.z=i*Math.PI/3;g.add(a);const m=new THREE.Mesh(new THREE.BoxGeometry(.12,1,.05),ICE);m.position.y=.5;a.add(m);
  const br=[];for(const y of[.45,.75])for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.08,.4,.04),ICE);b.position.set(s*.13,y,0);b.rotation.z=-s*.9;b.geometry.translate(0,.2,0);a.add(b);br.push(b);}
  g.userData.arms.push({m,br});}
 g.userData.set=(L,B)=>{g.userData.arms.forEach(({m,br})=>{m.scale.y=Math.max(L,.01);m.position.y=L/2+.3;br.forEach((b,j)=>{b.visible=B>0;b.position.y=(j<2?.45:.75)*L+.3;b.scale.y=Math.max(B,.01);});});};
 g.userData.set(arms,branch);return g;}
// outdoor
const O=reg(new THREE.Group());
const snowG=box(40,.4,40,'#f1f5f9');snowG.position.y=-.2;O.add(snowG);
const trees=[];for(let i=0;i<6;i++){const tr=new THREE.Mesh(new THREE.ConeGeometry(1.2,3,7),M('#2d6a4f'));tr.position.set(-9+i*3.6,1.5,-8-(i%2)*2);O.add(tr);const cap=new THREE.Mesh(new THREE.ConeGeometry(.7,1,7),M('#ffffff'));cap.position.set(tr.position.x,2.7,tr.position.z);O.add(cap);}
const falling=[];for(let i=0;i<40;i++){const f=flake(.5,.6);f.scale.setScalar(.25);f.userData.o=Math.random();f.userData.x=(Math.random()-.5)*16;f.userData.z=(Math.random()-.5)*8;O.add(f);falling.push(f);}
const cat=makeCat();cat.scale.setScalar(1.6);O.add(cat);
const big=flake(1,1);big.scale.setScalar(.55);O.add(big);
// molecule world
const W=reg(new THREE.Group());
function mol(){const g=new THREE.Group();const o=ball(.45,'#ef476f',20);g.add(o);const a=104.5/2*Math.PI/180;
 for(const s of[-1,1]){const h=ball(.28,'#f8f9fa',16);h.position.set(Math.sin(a)*s*.62,-Math.cos(a)*.62,0);g.add(h);}return g;}
const single=mol();single.scale.setScalar(2);W.add(single);
const ring=new THREE.Group();W.add(ring);const ringMols=[];
for(let i=0;i<6;i++){const m=mol();const ang=i*Math.PI/3;m.userData.ang=ang;m.userData.rnd=new THREE.Vector3((Math.random()-.5)*10,(Math.random()-.5)*8,(Math.random()-.5)*4);ring.add(m);ringMols.push(m);}
const bonds=[];for(let i=0;i<6;i++){const b=basic(new THREE.CylinderGeometry(.05,.05,1.3,6),'#ffd166');ring.add(b);bonds.push(b);}
function placeRing(k,R=2.2){ringMols.forEach((m,i)=>{const tgt=new THREE.Vector3(Math.cos(m.userData.ang)*R,Math.sin(m.userData.ang)*R,0);m.position.lerpVectors(m.userData.rnd,tgt,k);m.rotation.z=m.userData.ang+Math.PI/2;});
 bonds.forEach((b,i)=>{const a=ringMols[i].position,c2=ringMols[(i+1)%6].position;b.position.copy(a).add(c2).multiplyScalar(.5);b.rotation.z=Math.atan2(c2.y-a.y,c2.x-a.x)-Math.PI/2;b.visible=k>.95;b.scale.y=a.distanceTo(c2)/1.3*.55;});}
const stack=new THREE.Group();W.add(stack);const layers=[];
for(let i=0;i<8;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.35,6),ICE);l.position.y=i*.4;stack.add(l);layers.push(l);
 const e=new THREE.LineSegments(new THREE.EdgesGeometry(l.geometry),new THREE.LineBasicMaterial({color:'#4cc9f0'}));l.add(e);}
// growth
const G=reg(new THREE.Group());const gf=flake(0,0);gf.scale.setScalar(2.2);G.add(gf);
const vapor=[];for(let i=0;i<40;i++){const v=basic(new THREE.SphereGeometry(.09,8,6),'#90e0ef');v.userData.a=i%6*Math.PI/3+Math.PI/2+(Math.random()-.5)*.3;v.userData.o=Math.random();G.add(v);vapor.push(v);}
const qcat=makeCat();qcat.scale.setScalar(1.5);
function outdoor(){only(O);sky('#b8c6db',40,90);hemi.intensity=1.5;big.visible=false;cat.visible=true;cat.position.set(0,0,2);cat.rotation.y=0;}
function snowfall(t){falling.forEach(f=>{const q=(t*.12+f.userData.o)%1;f.position.set(f.userData.x+Math.sin(t+f.userData.o*9)*.4,8-q*8.5,f.userData.z);f.rotation.set(t*.5+f.userData.o*5,t*.7,0);});}
return [
 (t,d)=>{outdoor();snowfall(t);pose(cat,{armL:-.35,armR:2.0});big.visible=true;big.position.set(.85,lerp(4,2.3,ease(t/1.6)),2.6);big.rotation.set(-.3,0,t*.5);camAt([0,2.4,lerp(8,7,t/d)],[0,2,0]);},
 (t,d)=>{outdoor();snowfall(t);falling.forEach(f=>{});pose(cat,{});cat.position.set(3,0,-1);
   big.visible=true;big.position.set(0,2.6,3);big.rotation.set(0,0,t*.4);const k=Math.floor(t*1.6)%3;big.userData.set(.6+k*.3,[.3,1.2,.7][k]);camAt([0,2.6,lerp(6,5.5,t/d)],[0,2.6,3]);},
 (t,d)=>{outdoor();cat.visible=false;snowfall(t*.3);big.visible=true;big.position.set(0,2.6,3);big.userData.set(1,1);big.rotation.set(0,0,t*.2);const z=lerp(6,3.3,ease(t/d));camAt([0,2.6,3+z],[0,2.6,3]);},
 (t,d)=>{only(W);sky('#14213d',80,200);hemi.intensity=1.3;single.visible=true;ring.visible=false;stack.visible=false;single.rotation.y=Math.sin(t)*.5;camAt([0,0,lerp(9,8,t/d)],[0,-.3,0]);},
 (t,d)=>{only(W);sky('#14213d',80,200);single.visible=false;ring.visible=true;stack.visible=false;ringMols.forEach(m=>m.rotation.y=t);placeRing(clamp(t/d*.6));camAt([0,0,14],[0,0,0]);},
 (t,d)=>{only(W);sky('#14213d',80,200);single.visible=false;ring.visible=true;stack.visible=false;placeRing(ease(t/1.2));ring.rotation.z=t*.15;camAt([0,-.5,lerp(13,11.5,t/d)],[0,-.3,0]);},
 (t,d)=>{only(W);sky('#14213d',80,200);single.visible=false;ring.visible=false;stack.visible=true;layers.forEach((l,i)=>{l.visible=t*2.4>i;});stack.rotation.y=t*.4;stack.position.y=-1.4;camAt([0,6,10],[0,.2,0]);},
 (t,d)=>{outdoor();snowfall(t);pose(cat,{shock:1,armsUp:.9});camAt([0,2.2,lerp(6.4,5.6,t/d)],[0,1.5,2]);},
 (t,d)=>{only(G);sky('#14213d',80,200);hemi.intensity=1.3;const L=lerp(.2,1,ease(t/d));gf.userData.set(L,clamp(t/d*1.4-.3));
   vapor.forEach(v=>{const q=(t*.6+v.userData.o)%1;const r=lerp(7,L*2.2+1.2,q);v.position.set(Math.cos(v.userData.a)*r,Math.sin(v.userData.a)*r,(1-q)*.5);});camAt([0,0,lerp(12,10,t/d)],[0,0,0]);},
 (t,d)=>{only(G);sky('#14213d',80,200);gf.userData.set(1,1);gf.rotation.z=t*.3;vapor.forEach(v=>v.visible=false);const a=lerp(-.6,.6,t/d);camAt([Math.sin(a)*10,2,Math.cos(a)*10],[0,0,0]);},
 (t,d)=>{outdoor();snowfall(t);pose(cat,{armL:-.35,armR:2.0});big.visible=true;big.userData.set(1,1);big.position.set(.85,2.3,2.6);big.rotation.set(-.3,0,t*.5);camAt([lerp(1,3,t/d),2.6,lerp(7,9,t/d)],[0,2,0]);},
];}
