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
K.label3d=null;
return K;}
