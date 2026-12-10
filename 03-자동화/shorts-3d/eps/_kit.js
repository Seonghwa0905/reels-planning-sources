// 여러 편에서 같이 쓰는 3D 소품
export default function kit(c){
const {THREE,box,ball,cyl,basic,arrow,M,SMat}=c;
const K={};
K.qmark=(col='#ffd166')=>{const g=new THREE.Group();const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.12,8,20,Math.PI*1.3),M(col));t.rotation.z=-.6;t.position.y=.4;const d=ball(.13,col);d.position.y=-.35;const s=cyl(.12,.12,.35,col);s.position.y=-.02;g.add(t,d,s);return g;};
K.bang=(col='#ef476f')=>{const g=new THREE.Group();const s=cyl(.14,.08,.8,col);s.position.y=.3;const d=ball(.13,col);d.position.y=-.35;g.add(s,d);return g;};
K.xmark=(col='#ef233c',s=1)=>{const g=new THREE.Group();const a=box(1.6*s,.28*s,.2*s,col),b=a.clone();a.rotation.z=.8;b.rotation.z=-.8;a.castShadow=b.castShadow=false;g.add(a,b);return g;};
K.check=(col='#2dc653')=>{const g=new THREE.Group();const a=box(.7,.25,.2,col),b=box(1.4,.25,.2,col);a.position.set(-.45,-.1,0);a.rotation.z=-.8;b.position.set(.25,.25,0);b.rotation.z=.9;g.add(a,b);return g;};
K.sweat=()=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),new THREE.MeshStandardMaterial({color:'#8ecae6',transparent:true,opacity:.9}));d.scale.y=1.5;return d;};
K.ground=(col='#f1f5f9',w=60)=>{const g=box(w,.4,w,col);g.position.y=-.2;return g;};
K.stars=(n=150,r=120)=>{const g=new THREE.Group();for(let i=0;i<n;i++){const s=basic(new THREE.SphereGeometry(.12,4,3),'#ffffff');s.position.copy(new THREE.Vector3().randomDirection().multiplyScalar(r));g.add(s);}return g;};
K.mountain=(h=12,r=9,snow=true)=>{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),M('#8d99ae'));m.position.y=h/2;m.castShadow=m.receiveShadow=true;g.add(m);
 if(snow){const s=new THREE.Mesh(new THREE.ConeGeometry(r*.42,h*.42,7),M('#ffffff'));s.position.y=h*.79;g.add(s);}return g;};
K.flag=(col='#ef476f')=>{const g=new THREE.Group();const p=cyl(.04,.04,1.6,'#6b4226');p.position.y=.8;const f=box(.6,.4,.03,col);f.position.set(.32,1.35,0);g.add(p,f);return g;};
K.cloud=()=>{const g=new THREE.Group();for(let i=0;i<5;i++){const b=ball(1+Math.random(),'#ffffff',12);b.castShadow=false;b.position.set(i*1.3-2.6,Math.random()*.6,Math.random()-.5);g.add(b);}return g;};
K.snowfall=(n=60,area=16)=>{const g=new THREE.Group();for(let i=0;i<n;i++){const s=basic(new THREE.SphereGeometry(.07,6,4),'#ffffff');s.userData={x:(Math.random()-.5)*area,z:(Math.random()-.5)*area*.5,o:Math.random()};g.add(s);}
 g.userData.tick=(t,sp=.15,side=0)=>g.children.forEach(s=>{const q=(t*sp+s.userData.o)%1;s.position.set(s.userData.x+side*q*6,10-q*10.5,s.userData.z);});return g;};
K.sea=(col='#3a86ff',w=200)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,1,w),new THREE.MeshStandardMaterial({color:col,roughness:.35}));m.position.y=-.5;return m;};
K.house=(c2='#ffd6a5')=>{const g=new THREE.Group();const b=box(2,1.6,2,c2);b.position.y=.8;const r=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.2,4),M('#9d0208'));r.position.y=2.2;r.rotation.y=Math.PI/4;g.add(b,r);return g;};
K.plane=(s=1)=>{const g=new THREE.Group();const b=cyl(.5*s,.5*s,5*s,'#f1f1f1',16);b.rotation.z=Math.PI/2;const n=ball(.5*s,'#f1f1f1',16);n.scale.x=1.6;n.position.x=2.5*s;const t=cyl(.5*s,.15*s,1.2*s,'#f1f1f1',16);t.rotation.z=Math.PI/2;t.position.set(-3*s,.15*s,0);
 const w=box(1.2*s,.08*s,5.5*s,'#dfe3ea');w.position.y=-.15*s;const f=box(.7*s,.9*s,.06*s,'#e63946');f.position.set(-3.3*s,.7*s,0);const st=box(.6*s,.06*s,2*s,'#dfe3ea');st.position.set(-3.3*s,.2*s,0);g.add(b,n,t,w,f,st);
 for(let i=0;i<8;i++){const wn=basic(new THREE.CircleGeometry(.1*s,12),'#24324a');wn.position.set(1.8*s-i*.5*s,.15*s,.505*s);g.add(wn);}return g;};
K.whale=(col='#5c6b8a')=>{const g=new THREE.Group();const b=ball(1,col,32);b.scale.set(3.2,1.2,1.3);g.add(b);const belly=ball(1,'#d9dde3',24);belly.scale.set(2.8,.7,1.1);belly.position.y=-.45;g.add(belly);
 const tail=new THREE.Group();tail.position.x=-3.2;const tl=box(1.6,.12,.6,col);tl.position.x=-.6;const f1=box(.8,.1,1.4,col);f1.position.x=-1.4;tail.add(tl,f1);g.add(tail);
 const eye=basic(new THREE.SphereGeometry(.07,8,6),'#111');eye.position.set(2.3,.15,1.02);g.add(eye);const eye2=eye.clone();eye2.position.z=-1.02;g.add(eye2);g.userData={body:b,belly};return g;};
K.heart=(col='#ef476f')=>{const g=new THREE.Group();const a=ball(.35,col),b=ball(.35,col);a.position.x=-.25;b.position.x=.25;const tip=new THREE.Mesh(new THREE.ConeGeometry(.52,.8,16),SMat(col));tip.rotation.z=Math.PI;tip.position.y=-.42;g.add(a,b,tip);return g;};
K.brain=()=>{const g=new THREE.Group();for(let i=0;i<26;i++){const b=ball(.38,'#ffafcc',12);const v=new THREE.Vector3().randomDirection();v.y=Math.abs(v.y)*.7;b.position.copy(v.multiplyScalar(.75));g.add(b);}g.scale.set(1.3,.95,1);return g;};
K.rings=(n=3,col='#ff7b00')=>{const g=new THREE.Group();for(let i=0;i<n;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.7}));g.add(r);}
 g.userData.tick=(t,big=1)=>g.children.forEach((r,i)=>{const q=(t*.8+i/n)%1;r.scale.setScalar((.4+q*1.6)*big);r.material.opacity=.7*(1-q);});return g;};
K.scarf=(col='#e63946')=>{const g=new THREE.Group();const r=new THREE.Mesh(new THREE.TorusGeometry(.34,.08,8,24),SMat(col));r.rotation.x=Math.PI/2;r.position.y=.62;const t=box(.14,.4,.06,col);t.position.set(.15,.45,.36);g.add(r,t);return g;};
K.coat=(col='#3d5a80')=>{const m=ball(.38,col,20);m.scale.set(1.08,1.1,1);m.position.y=.24;return m;};
K.helmet=(col='#ffb703')=>{const h=new THREE.Mesh(new THREE.SphereGeometry(.62,24,16,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:.35,roughness:.1}));h.position.y=.92;return h;};

K.indoor=(fl='#e9c46a',wl='#f4f1de')=>{const g=new THREE.Group();const f=box(30,.2,30,fl);f.position.y=-.1;const w=box(30,12,.3,wl);w.position.set(0,6,-6);g.add(f,w);return g;};
K.cardbox=(w=1.6,h=1,d=1.2,col='#c68b59')=>{const g=new THREE.Group();const b=box(w,.06,d,col);b.position.y=.03;g.add(b);
 for(const s of[-1,1]){const a=box(.06,h,d,col);a.position.set(s*w/2,h/2,0);const c=box(w,h,.06,col);c.position.set(0,h/2,s*d/2);g.add(a,c);
  const fl=box(w,.05,d*.45,'#b5773f');fl.position.set(0,h,s*(d/2+d*.2));fl.rotation.x=s*.5;g.add(fl);}return g;};
K.pop=(o,t,t0,s=1)=>{o.visible=t>t0;o.scale.setScalar(s*(t>t0?Math.min(1,(t-t0)/.35):0));};
K.penguin=()=>{const g=new THREE.Group();const b=ball(.5,'#2f3e5c',24);b.scale.set(1,1.4,.9);b.position.y=.75;const bl=ball(.42,'#ffffff',20);bl.scale.set(.9,1.25,.6);bl.position.set(0,.7,.22);
 const h=ball(.36,'#2f3e5c',20);h.position.y=1.55;const bk=new THREE.Mesh(new THREE.ConeGeometry(.08,.25,8),M('#ff9f1c'));bk.rotation.x=Math.PI/2;bk.position.set(0,1.5,.38);
 const e1=basic(new THREE.SphereGeometry(.035,8,6),'#111');e1.position.set(-.13,1.62,.32);const e2=e1.clone();e2.position.x=.13;
 const fL=box(.22,.06,.3,'#ff9f1c'),fR=fL.clone();fL.position.set(-.15,.03,.15);fR.position.set(.15,.03,.15);
 const wL=ball(.2,'#2f3e5c',12),wR=wL.clone();wL.scale.set(.35,1.2,.8);wR.scale.set(.35,1.2,.8);wL.position.set(-.5,.85,0);wR.position.set(.5,.85,0);
 g.add(b,bl,h,bk,e1,e2,fL,fR,wL,wR);g.userData={feet:[fL,fR],wings:[wL,wR]};return g;};
K.mosquito=()=>{const g=new THREE.Group();const b=ball(.12,'#343a40',10);b.scale.set(2.4,.8,.8);const h=ball(.08,'#343a40',8);h.position.x=.32;const n=cyl(.01,.01,.35,'#343a40');n.rotation.z=Math.PI/2;n.position.x=.55;
 const wm=new THREE.MeshBasicMaterial({color:'#dee2e6',transparent:true,opacity:.6,side:THREE.DoubleSide});const w1=new THREE.Mesh(new THREE.PlaneGeometry(.4,.14),wm);w1.position.set(0,.12,.15);w1.rotation.x=-Math.PI/2.4;const w2=w1.clone();w2.position.z=-.15;w2.rotation.x=Math.PI/2.4;
 g.add(b,h,n,w1,w2);for(let i=0;i<3;i++)for(const s of[-1,1]){const l=cyl(.008,.008,.4,'#343a40');l.position.set(-.1+i*.1,-.15,s*.12);l.rotation.x=s*.5;g.add(l);}g.userData.wings=[w1,w2];return g;};
K.cake=()=>{const g=new THREE.Group();const a=cyl(.6,.6,.35,'#f4a261',24);a.position.y=.18;const cr=cyl(.62,.62,.1,'#ffffff',24);cr.position.y=.4;const b=cyl(.45,.45,.3,'#f4a261',24);b.position.y=.6;const cr2=cyl(.47,.47,.08,'#ffc8dd',24);cr2.position.y=.78;
 const ch=ball(.1,'#d00000',12);ch.position.y=.9;g.add(a,cr,b,cr2,ch);return g;};
K.steak=()=>{const g=new THREE.Group();const p=cyl(.8,.7,.06,'#ffffff',28);const m=ball(.45,'#8d5524',16);m.scale.set(1.2,.3,.9);m.position.y=.1;g.add(p,m);return g;};

K.mouse=(col='#adb5bd')=>{const g=new THREE.Group();const b=ball(.3,col,16);b.scale.set(1.5,1,1);b.position.y=.3;const h=ball(.2,col,14);h.position.set(.45,.42,0);
 const n=ball(.05,'#ff8fab',8);n.position.set(.65,.42,0);for(const s of[-1,1]){const e=ball(.13,col,12);e.scale.z=.3;e.position.set(.38,.62,s*.14);e.rotation.y=Math.PI/2;g.add(e);const ey=basic(new THREE.SphereGeometry(.025,6,4),'#111');ey.position.set(.6,.48,s*.08);g.add(ey);}
 const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.02,6,20,Math.PI),M('#ffb3c1'));t.position.set(-.75,.3,0);t.rotation.z=Math.PI/2;g.add(b,h,n,t);return g;};
K.cheese=()=>{const g=new THREE.Group();const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.45,3),M('#ffd60a'));w.position.y=.225;w.rotation.y=Math.PI/6+Math.PI;g.add(w);
 for(let i=0;i<4;i++){const h=basic(new THREE.CircleGeometry(.05+(i%2)*.03,10),'#e9a800');h.position.set(-.25+i*.15,.12+(i%2)*.18,.28);g.add(h);}return g;};
K.jar=(col='#c68b59')=>{const g=new THREE.Group();const j=cyl(.3,.3,.6,col,18);j.position.y=.3;const lid=cyl(.32,.32,.12,'#e63946',18);lid.position.y=.66;const lb=cyl(.305,.305,.25,'#fefae0',18);lb.position.y=.3;g.add(j,lb,lid);return g;};
K.label3d=null;
return K;}
