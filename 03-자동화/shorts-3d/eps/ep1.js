export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,M}=c;
// clouds
function cloud(){const g=new THREE.Group();for(let i=0;i<5;i++){const b=ball(1+Math.random()*1.2,'#ffffff',12);b.position.set(i*1.3-2.6,Math.random()*.6,Math.random()-.5);b.castShadow=false;g.add(b);}return g;}
const clouds=reg(new THREE.Group());
for(let i=0;i<14;i++){const cl=cloud();cl.position.set((Math.random()-.5)*120,(Math.random()-.5)*30-6,-20-Math.random()*40);cl.userData.s=.5+Math.random();clouds.add(cl);}
function moveClouds(t,sp=6){clouds.children.forEach(cl=>{cl.position.x=((cl.userData.s*37+(-t*sp*cl.userData.s))%120+180)%120-60;});}
// plane
function makePlane(round){const g=new THREE.Group();
 const body=cyl(2,2,22,'#f4f4f4',24);body.rotation.z=Math.PI/2;g.add(body);
 const nose=ball(2,'#f4f4f4');nose.scale.set(1.6,1,1);nose.position.x=11;g.add(nose);
 const tail=cyl(2,.5,6,'#f4f4f4',24);tail.rotation.z=Math.PI/2;tail.position.set(-14,.6,0);g.add(tail);
 const fin=box(3,4,.3,'#e63946');fin.position.set(-15,3.5,0);fin.rotation.z=.3;g.add(fin);
 const wing=box(5,.3,22,'#dfe3ea');wing.position.set(0,-1,0);wing.rotation.y=.25;g.add(wing);
 const stab=box(2.5,.25,8,'#dfe3ea');stab.position.set(-15,.8,0);g.add(stab);
 const stripe=cyl(2.02,2.02,22,'#1d6fd8',24);stripe.scale.set(1,1,1);stripe.rotation.z=Math.PI/2;stripe.position.y=0;
 for(let i=0;i<10;i++){const w=round?new THREE.Mesh(new THREE.CircleGeometry(.32,20),new THREE.MeshBasicMaterial({color:'#24324a'})):new THREE.Mesh(new THREE.PlaneGeometry(.75,.75),new THREE.MeshBasicMaterial({color:'#24324a'}));
  w.position.set(8-i*1.7,.5,2.01);g.add(w);}
 return g;}
const planeSq=reg(makePlane(false)),planeRd=reg(makePlane(true));
// crack pieces for accident
const crack=new THREE.Group();planeSq.add(crack);
for(let i=0;i<5;i++){const k=new THREE.Mesh(new THREE.BoxGeometry(.08,1,.05),new THREE.MeshBasicMaterial({color:'#222'}));k.position.set(2+(i%2)*.4,.5+i*.25-.4,2.03);k.rotation.z=(i%2?.6:-.6);crack.add(k);}
// interior
const inter=reg(new THREE.Group());
const wall=box(14,8,.4,'#e9e4da');wall.position.z=-1;inter.add(wall);
const winFrameSq=new THREE.Group(),winFrameRd=new THREE.Group();inter.add(winFrameSq,winFrameRd);
{const f=box(2.6,3,.2,'#cfc8bb');f.position.z=-.75;const gl=basic(new THREE.PlaneGeometry(2,2.4),'#8fd3ff');gl.position.z=-.64;winFrameSq.add(f,gl);}
{const f=cyl(1.45,1.45,.2,'#cfc8bb',32);f.rotation.x=Math.PI/2;f.scale.set(1,1,1.25);f.position.z=-.75;const gl=basic(new THREE.CircleGeometry(1,32),'#8fd3ff');gl.scale.y=1.25;gl.position.z=-.64;winFrameRd.add(f,gl);}
for(const w of[winFrameSq,winFrameRd])w.position.set(0,1.2,0);
const seat=new THREE.Group();inter.add(seat);
{const s=box(2.2,.5,1.8,'#3d5a80');s.position.set(0,-.9,1.2);seat.add(s);const s2=box(2.2,.5,1.8,'#3d5a80');s2.position.set(-3,-.9,1.2);const bk=box(2.2,2.6,.4,'#3d5a80');bk.position.set(-3,.4,.4);const hd=box(1.2,.6,.45,'#f1f1f1');hd.position.set(-3,1.6,.4);seat.add(s2,bk,hd);}
const floor=box(14,.3,8,'#8d99ae');floor.position.set(0,-2.2,2);inter.add(floor);
const cat=makeCat();cat.scale.setScalar(1.6);cat.position.set(0,-.65,1.2);inter.add(cat);
const qm=new THREE.Group();inter.add(qm);
{const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.12,8,20,Math.PI*1.3),M('#ffd166'));t.rotation.z=-.6;t.position.y=.4;const d=ball(.13,'#ffd166');d.position.y=-.35;const s=cyl(.12,.12,.35,'#ffd166');s.position.y=-.02;qm.add(t,d,s);}
qm.position.set(1.4,3.2,1.2);
// cross section
const xs=reg(new THREE.Group());
const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.35,12,48),M('#d9dde3'));xs.add(ring);
const air=basic(new THREE.CircleGeometry(3.65,48),'#ffc2d6',.8);air.position.z=-.1;xs.add(air);
const radial=[];for(let i=0;i<10;i++){const a=arrow(1.1,'#ef476f',.12);const ang=i/10*Math.PI*2;a.rotation.z=ang-Math.PI/2;a.userData.ang=ang;xs.add(a);radial.push(a);}
const xcat=makeCat();xcat.scale.setScalar(1.3);xcat.position.set(0,-.7,.5);xs.add(xcat);
// window plate closeups
function plate(round){const g=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(-4,-4);sh.lineTo(4,-4);sh.lineTo(4,4);sh.lineTo(-4,4);sh.lineTo(-4,-4);
 const h=new THREE.Path();if(round)h.absellipse(0,0,1.6,2,0,Math.PI*2,true);else{h.moveTo(-1.6,-1.6);h.lineTo(-1.6,1.6);h.lineTo(1.6,1.6);h.lineTo(1.6,-1.6);h.lineTo(-1.6,-1.6);}
 sh.holes.push(h);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}),M('#c9ced6'));g.add(m);
 for(let i=0;i<12;i++){const r=ball(.09,'#9aa3ad',8);const a=i/12*Math.PI*2;r.position.set(Math.cos(a)*3.4,Math.sin(a)*3.4,.32);g.add(r);}
 return g;}
const plSq=reg(plate(false)),plRd=reg(plate(true));
const corners=[];for(const[x,y]of[[-1.6,-1.6],[-1.6,1.6],[1.6,1.6],[1.6,-1.6]]){const gl=basic(new THREE.SphereGeometry(.35,16,12),'#ff2e63',.85);gl.position.set(x,y,.35);plSq.add(gl);corners.push(gl);}
const cornerArrows=[];for(const[x,y]of[[-1.6,1.6],[1.6,1.6]]){for(const s of[-1,1]){const a=arrow(1,'#ef476f',.1);const dir=new THREE.Vector2(s>0?0:x>0?-1:1, s>0?-1:0);a.position.set(x-dir.x*2.2,y-dir.y*2.2,.4);a.rotation.z=Math.atan2(dir.y,dir.x)-Math.PI/2;plSq.add(a);cornerArrows.push(a);}}
const crk=new THREE.Group();plSq.add(crk);
for(let i=0;i<4;i++){const k=new THREE.Mesh(new THREE.BoxGeometry(.07,.6,.05),new THREE.MeshBasicMaterial({color:'#111'}));k.position.set(1.6+.15+i*.35,1.6+.2+i*.38,.33);k.rotation.z=i%2?-.9:-.4;crk.add(k);}
const flow=[];for(let i=0;i<14;i++){const a=new THREE.Mesh(new THREE.ConeGeometry(.15,.4,10),M('#118ab2'));plRd.add(a);flow.push(a);}
const lens=new THREE.Mesh(new THREE.TorusGeometry(1.4,.15,10,40),M('#333'));plSq.add(lens);const lensH=box(.25,2.2,.2,'#6b4f3a');lensH.position.set(1.2,-1.8,0);lensH.rotation.z=.6;lens.add(lensH);

// scenes
const win=(round,t)=>{winFrameSq.visible=!round;winFrameRd.visible=round;moveClouds(t,10);clouds.position.set(0,0,-30);};
return [
 (t,d)=>{only(inter,clouds);win(true,t);pose(cat,{});cat.rotation.y=Math.PI*.9+Math.sin(t)*.1;qm.visible=false;sky('#9fd4f5');
   camAt([lerp(3.5,2.8,t/d),1.2,9],[0,.8,0]);},
 (t,d)=>{only(inter,clouds);const sq=t>1;win(!sq,t);pose(cat,{armsUp:sq?.8:0,shock:0});cat.rotation.y=sq?0:Math.PI;qm.visible=false;sky('#9fd4f5');
   camAt([0,1,lerp(10,9,t/d)],[0,.8,0]);},
 (t,d)=>{only(planeSq,clouds);crack.visible=false;planeSq.position.set(lerp(-6,6,t/d),0,0);planeSq.rotation.set(0,0,Math.sin(t)*.03);moveClouds(t,4);clouds.position.set(0,0,0);sky('#f2d6a2');
   camAt([lerp(-2,4,t/d),4,30],[lerp(-4,4,t/d),0,0]);},
 (t,d)=>{only(planeSq,clouds);crack.visible=true;crack.scale.setScalar(clamp(t/1.2));planeSq.position.set(0,Math.sin(t*20)*.05*clamp(t-1),0);planeSq.rotation.set(0,0,clamp(t-1.2)*-.15);moveClouds(t,4);sky('#e7c7a0');
   camAt([4,2,14],[2,.4,0]);},
 (t,d)=>{only(inter,clouds);win(false,t);pose(cat,{armL:-.2,armR:2.6});cat.rotation.y=0;qm.visible=true;qm.rotation.y=Math.sin(t*3)*.4;sky('#9fd4f5');
   camAt([0,1.4,lerp(8.5,7.5,t/d)],[0,1,0]);},
 (t,d)=>{only(xs);sky('#18263f');radial.forEach(a=>{const r=3.75;a.position.set(Math.cos(a.userData.ang)*(r-1.4+Math.sin(t*4)*.1),Math.sin(a.userData.ang)*(r-1.4+Math.sin(t*4)*.1),.2);a.visible=a.userData.ang<Math.PI*1.1||a.userData.ang>Math.PI*1.9;});
   xs.scale.setScalar(1);pose(xcat,{});camAt([0,.3,lerp(16,14,t/d)],[0,.3,0]);},
 (t,d)=>{only(xs);sky('#18263f');const s=1+.06*Math.sin(t*3.2);xs.scale.set(s,s,1);radial.forEach(a=>{a.position.set(Math.cos(a.userData.ang)*2.3,Math.sin(a.userData.ang)*2.3,.2);});
   pose(xcat,{shock:s>1.03?1:0});camAt([0,.3,15],[0,.3,0]);},
 (t,d)=>{only(plSq);sky('#2b3a55');crk.visible=false;lens.visible=false;const k=.5+.5*Math.sin(t*6);corners.forEach(c=>{c.visible=true;c.scale.setScalar(.6+k*.6)});
   cornerArrows.forEach((a,i)=>{a.visible=true;});camAt([lerp(-2,2,t/d),0,11],[0,0,0]);},
 (t,d)=>{only(plSq);sky('#2b3a55');lens.visible=false;corners.forEach((c,i)=>{c.visible=i==2;c.scale.setScalar(.8)});cornerArrows.forEach(a=>a.visible=false);crk.visible=true;
   crk.children.forEach((k,i)=>k.visible=t>.4+i*.45);camAt([3,3,lerp(7,5.5,t/d)],[1.6,1.6,0]);},
 (t,d)=>{only(plSq);sky('#2b3a55');corners.forEach((c,i)=>c.visible=false);cornerArrows.forEach(a=>a.visible=false);crk.visible=true;crk.children.forEach(k=>k.visible=true);
   lens.visible=true;lens.position.set(lerp(-1,2.2,ease(t/1.5)),lerp(-1,2.2,ease(t/1.5)),1.2);camAt([2,2,lerp(9,6,ease(t/d))],[1.8,1.8,0]);},
 (t,d)=>{only(plRd);sky('#2b3a55');flow.forEach((a,i)=>{const ang=i/14*Math.PI*2+t*1.2;a.position.set(Math.cos(ang)*2.3,Math.sin(ang)*2.7,.4);a.rotation.z=ang;});
   camAt([lerp(-1.5,1.5,t/d),0,11],[0,0,0]);},
 (t,d)=>{only(inter,clouds);win(true,t);pose(cat,{wave:t*8});cat.rotation.y=0;qm.visible=false;sky('#9fd4f5');
   camAt([lerp(2,4,t/d),1.2,lerp(8,10,t/d)],[0,.9,0]);},
];}
