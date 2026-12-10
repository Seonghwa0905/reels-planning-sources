export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,M,hemi}=c;
function pack(){const g=new THREE.Group();const b=box(1.6,2.2,.3,'#f8f9fa');g.add(b);const st=box(1.62,.5,.32,'#e63946');st.position.y=.5;g.add(st);
 const fl=basic(new THREE.CircleGeometry(.18,3),'#ffd166');fl.position.set(0,.5,.17);g.add(fl);return g;}
// scene A: cat with pack
const A=reg(new THREE.Group());
const fl=box(20,.3,20,'#b8c0ff');fl.position.y=-.15;A.add(fl);const wl=box(20,12,.3,'#e7ecff');wl.position.set(0,6,-4);A.add(wl);
const cat=makeCat();cat.scale.setScalar(1.6);A.add(cat);
const pk=pack();pk.scale.setScalar(.55);A.add(pk);
const heat=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.05,6,30),new THREE.MeshBasicMaterial({color:'#ff7b00',transparent:true,opacity:.7}));A.add(r);heat.push(r);}
const noIcons=new THREE.Group();A.add(noIcons);
{const fire=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,8),M('#ff6b35'));fire.position.set(-1.6,3.4,0);const bat=box(.45,.8,.3,'#2a9d8f');bat.position.set(1.6,3.4,0);const cap=box(.2,.12,.2,'#ddd');cap.position.set(1.6,3.86,0);noIcons.add(fire,bat,cap);
 for(const x of[-1.6,1.6]){const a=box(1.2,.14,.1,'#ef233c'),b=a.clone();a.rotation.z=.8;b.rotation.z=-.8;a.position.set(x,3.4,.3);b.position.set(x,3.4,.3);noIcons.add(a,b);}}
const hard=box(.9,1.2,.3,'#d0c4b0');A.add(hard);
const knock=[];for(let i=0;i<3;i++){const l=box(.4,.06,.06,'#333');A.add(l);knock.push(l);}
function holdPack(t,shake=0){pk.visible=true;pk.position.set(Math.sin(t*25)*shake*.25,.95+Math.cos(t*25)*shake*.1,.95);pk.rotation.z=Math.sin(t*25)*shake*.3;}
// scene B: cross-section
const B=reg(new THREE.Group());
const halfL=new THREE.Group(),halfR=new THREE.Group();B.add(halfL,halfR);
for(const[h,s]of[[halfL,-1],[halfR,1]]){const shell=box(1.6,2.2,.06,'#f8f9fa');shell.position.z=-.12;h.add(shell);
 const inner=box(1.5,2.1,.14,'#2b2b2b');h.add(inner);
 for(let i=0;i<70;i++){const p=ball(.05+Math.random()*.04,i%7?'#3a3a3a':'#7a6e62',6);p.position.set((Math.random()-.5)*1.4,(Math.random()-.5)*2,.08);h.add(p);}
 h.rotation.y=s*.0;}
// micro
const MI=reg(new THREE.Group());
const fe=[];for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.6,1),new THREE.MeshStandardMaterial({color:'#7d8590',metalness:.6,roughness:.4,flatShading:true}));
 b.position.set((i%3-1)*1.7,(Math.floor(i/3)-1)*1.7,0);MI.add(b);fe.push(b);}
const ox=[];for(let i=0;i<9;i++){const g=new THREE.Group();const a=ball(.22,'#ef476f',12),b=ball(.22,'#ef476f',12);a.position.x=-.18;b.position.x=.18;g.add(a,b);g.userData.o=new THREE.Vector3((Math.random()-.5)*10,(Math.random()-.5)*8,2+Math.random()*2);MI.add(g);ox.push(g);}
const mheat=[];for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,.06,6,40),new THREE.MeshBasicMaterial({color:'#ff7b00',transparent:true,opacity:.6}));MI.add(r);mheat.push(r);}
const RUST=new THREE.Color('#b5541c'),GRAY=new THREE.Color('#7d8590');
// nail
const NL=reg(new THREE.Group());
const nail=new THREE.Group();NL.add(nail);{const s=cyl(.12,.12,3,'#7d8590');const h=cyl(.35,.35,.12,'#7d8590');h.position.y=1.5;const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.4,10),M('#7d8590'));tip.rotation.x=Math.PI;tip.position.y=-1.7;nail.add(s,h,tip);}
nail.rotation.z=1.2;const nfl=box(12,.2,6,'#8d6e63');nfl.position.y=-.9;NL.add(nfl);
const snail=ball(.25,'#cdb4db',10);NL.add(snail);
const cal=box(1.2,1.4,.15,'#ffffff');cal.position.set(2.5,1.6,-1);NL.add(cal);const calTop=box(1.2,.35,.16,'#e63946');calTop.position.set(2.5,2.15,-1);NL.add(calTop);
// cube split
const CU=reg(new THREE.Group());const small=[];
for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++){const b=box(.48,.48,.48,'#7d8590');b.userData.p=new THREE.Vector3(x-1.5,y-1.5,z-1.5);CU.add(b);small.push(b);}
const cuOx=[];for(let i=0;i<30;i++){const b=ball(.1,'#ef476f',8);CU.add(b);cuOx.push(b);}
// salt water
const SW=reg(new THREE.Group());
const pile=[];for(let i=0;i<30;i++){const b=ball(.18,'#5c5c5c',8);b.position.set((Math.random()-.5)*3,(Math.random())*.6,(Math.random()-.5)*1.5);SW.add(b);pile.push(b);}
const drops=[];for(let i=0;i<10;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:'#4cc9f0',transparent:true,opacity:.85}));d.scale.y=1.4;d.userData.o=Math.random();d.userData.x=(Math.random()-.5)*3;SW.add(d);drops.push(d);}
const salts=[];for(let i=0;i<8;i++){const s=box(.18,.18,.18,'#ffffff');s.userData.o=Math.random();s.userData.x=(Math.random()-.5)*3;SW.add(s);salts.push(s);}
// shake with air
const SH=reg(new THREE.Group());const bigPk=pack();bigPk.scale.setScalar(1.6);SH.add(bigPk);
const airs=[];for(let i=0;i<8;i++){const a=arrow(.6,'#90e0ef',.08);a.userData.a=i/8*Math.PI*2;SH.add(a);airs.push(a);}
const dots=[];for(let i=0;i<25;i++){const d=ball(.06,'#222',6);d.position.set((Math.random()-.5)*2.2,(Math.random()-.5)*3,.3);SH.add(d);dots.push(d);}
function catScene(){only(A);sky('#dfe7fd');hemi.intensity=1.6;cat.position.set(0,0,0);noIcons.visible=false;hard.visible=false;knock.forEach(k=>k.visible=false);heat.forEach(h=>h.visible=false);}
function heatRings(t,arr,cx,cy,cz,big=1){arr.forEach((r,i)=>{r.visible=true;const q=(t*.8+i/arr.length)%1;r.scale.setScalar((.5+q*1.6)*big);r.material.opacity=.7*(1-q);r.position.set(cx,cy+q*.6*big,cz);r.rotation.x=Math.PI/2;});}
return [
 (t,d)=>{catScene();holdPack(t,t<1.6?1:0);pose(cat,{armL:-2.2,armR:2.2,shock:t>1.8?1:0});if(t>1.6)heatRings(t,heat,0,2.1,.8);
   camAt([lerp(1.5,.5,t/d),2.2,lerp(7,6,t/d)],[0,1.8,0]);},
 (t,d)=>{catScene();holdPack(t,0);pose(cat,{armL:-2.2,armR:2.2});noIcons.visible=true;noIcons.scale.setScalar(clamp(t*3));camAt([0,2.6,7.5],[0,2.4,0]);},
 (t,d)=>{only(B);sky('#3d405b');const s=ease(t/1.2)*1.3;halfL.position.set(-s,0,0);halfR.position.set(s,0,0);halfL.rotation.y=0;halfR.rotation.y=0;
   camAt([0,.3,lerp(6.5,5.5,t/d)],[0,0,0]);},
 (t,d)=>{only(B);sky('#3d405b');halfL.position.set(-1.3,0,0);halfR.position.set(1.3,0,0);halfL.rotation.y=0;halfR.rotation.y=0;
   camAt([1.6,.4,lerp(2.6,1.6,t/d)],[1.3,0,0]);},
 (t,d)=>{only(MI);sky('#22223b');fe.forEach(f=>{f.material.color.copy(GRAY);f.rotation.y=t*.3});mheat.forEach(r=>r.visible=false);
   ox.forEach((o,i)=>{const tgt=fe[i].position.clone().add(new THREE.Vector3(.5,.5,.5));o.position.lerpVectors(o.userData.o,tgt,ease(t/d*1.3));o.rotation.z=t*2;});
   camAt([0,0,lerp(10,9,t/d)],[0,0,0]);},
 (t,d)=>{only(MI);sky('#3a1f1f');fe.forEach((f,i)=>{f.material.color.copy(GRAY).lerp(RUST,clamp(t*1.2-i*.05));});
   ox.forEach((o,i)=>{o.position.copy(fe[i].position).add(new THREE.Vector3(.5,.5,.5));});heatRings(t,mheat,0,-.5,0,2.4);mheat.forEach(r=>r.rotation.x=0);
   camAt([0,0,9.5],[0,0,0]);},
 (t,d)=>{only(NL);sky('#e9edc9');const k=t/d;nail.children.forEach(m=>m.material.color.copy(GRAY).lerp(RUST,k));snail.visible=false;
   calTop.position.y=2.15;camAt([0,1.4,7],[0,.4,0]);},
 (t,d)=>{only(CU);sky('#22223b');const k=ease(t/1.4);small.forEach(b=>{b.position.copy(b.userData.p).multiplyScalar(.5+k*.9);b.rotation.set(k*b.userData.p.x,k*b.userData.p.y,0);});
   cuOx.forEach((o,i)=>{o.visible=t>1.4;const a=i*2.4+t;o.position.set(Math.cos(a)*4,Math.sin(i)*3,Math.sin(a)*4);});
   const r=lerp(.3,1.2,t/d);camAt([Math.sin(r)*10,4,Math.cos(r)*10],[0,0,0]);},
 (t,d)=>{only(SW);sky('#22223b');drops.forEach(dr=>{const q=(t*.7+dr.userData.o)%1;dr.position.set(dr.userData.x,4-q*4,0);});salts.forEach(s=>{const q=(t*.6+s.userData.o)%1;s.position.set(s.userData.x,4.5-q*4.3,.3);s.rotation.set(t*3,t*2,0);});
   pile.forEach((p,i)=>p.material.color.copy(new THREE.Color('#5c5c5c')).lerp(RUST,clamp(t/d*1.2-i*.01)));camAt([0,2,7],[0,1.4,0]);},
 (t,d)=>{only(SH);sky('#ffe8d6');const sh=Math.sin(t*22);bigPk.position.set(sh*.35,0,0);bigPk.rotation.z=sh*.25;
   airs.forEach((a,i)=>{const q=(t*1.2+i/8)%1;const ang=a.userData.a;const r=lerp(3.2,1.4,q);a.position.set(Math.cos(ang)*r+bigPk.position.x,Math.sin(ang)*r*1.2,.4);a.rotation.z=ang+Math.PI/2;});
   dots.forEach((dd,i)=>{dd.position.x+=0;dd.material.color.set(t>i*.12?'#b5541c':'#222');});dots.forEach(dd=>{dd.parent=SH;});
   camAt([0,0,lerp(8.5,7.5,t/d)],[0,0,0]);},
 (t,d)=>{catScene();pk.visible=false;hard.visible=true;hard.position.set(.95,1.2,.9);pose(cat,{armL:-.35,armR:2.0});
   const hit=(t%0.6)<.15;knock.forEach((k,i)=>{k.visible=hit;k.position.set(1.65+i*.05,1.2+(i-1)*.3,.9);k.rotation.z=(i-1)*.5;});
   camAt([lerp(2,3,t/d),2.2,lerp(6.5,7.5,t/d)],[.4,1.7,0]);},
];}
