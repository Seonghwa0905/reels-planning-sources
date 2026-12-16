// engine2용 배경 세트 (2026-12-16 시험). 장소를 한 번 만들어 두고 편마다 다시 씁니다.
// 원칙: 글자 없는 간판(그림 기호만), 둥근 모서리, 재질마다 거칠기 다르게, 창문·가로등은 빛나게(블룸),
//       바닥·벽·창문은 캔버스로 그린 무늬 텍스처, 소품을 많이 두어 '빈 무대' 느낌을 없앤다.
// 밤티 키는 약 1.9 단위. 벤치 앉는 높이 0.85, 정류장 지붕 4.6, 가로등 8, 아파트 30 이상.
export default function places(c){
const {THREE,M,SMat,glow,box,ball,cyl,basic,ctex,rnd,RoundedBoxGeometry}=c;
const P={};
const add=(g,m,x=0,y=0,z=0)=>{m.position.set(x,y,z);g.add(m);return m;};

// ---------- textures
const asphalt=(rep)=>ctex(512,512,(g,w,h)=>{g.fillStyle='#55534f';g.fillRect(0,0,w,h);
  for(let i=0;i<5000;i++){const l=70+Math.floor(rnd()*40);g.fillStyle=`rgba(${l},${l-2},${l-4},.55)`;g.fillRect(rnd()*w,rnd()*h,2,2);}
  for(let i=0;i<14;i++){g.strokeStyle='rgba(30,30,30,.25)';g.lineWidth=2;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd()*30-15;y+=rnd()*30-15;g.lineTo(x,y);}g.stroke();}
},rep);
const tiles=(rep,a='#c9c1b6',b='#b8afa3')=>ctex(512,512,(g,w,h)=>{const n=8,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=(i+j)%2?a:b;g.fillRect(i*s,j*s,s,s);
  for(let k=0;k<30;k++){g.fillStyle=`rgba(0,0,0,${rnd()*.06})`;g.fillRect(i*s+rnd()*s,j*s+rnd()*s,3,3);}}
  g.strokeStyle='rgba(80,70,60,.55)';g.lineWidth=3;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,h);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(w,i*s);g.stroke();}
},rep);
const windowsTex=(cols,rows,base,frame,lit=.25,night=false)=>ctex(512,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  const cw=w/cols,rh=h/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=i*cw+cw*.14,y=j*rh+rh*.2,ww=cw*.72,hh=rh*.55;
   g.fillStyle=frame;g.fillRect(x-4,y-4,ww+8,hh+8);const on=rnd()<lit;
   const gr=g.createLinearGradient(x,y,x,y+hh);if(on){gr.addColorStop(0,'#ffe2a8');gr.addColorStop(1,'#ffb860');}else{gr.addColorStop(0,night?'#24304d':'#9fb7cf');gr.addColorStop(1,night?'#141b2e':'#6f86a0');}
   g.fillStyle=gr;g.fillRect(x,y,ww,hh);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,ww*.35,hh);
   g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-6,y+hh+4,ww+12,6);}});
const wood=(rep,c1='#b98455',c2='#a5713f')=>ctex(512,512,(g,w,h)=>{const n=6,s=h/n;for(let j=0;j<n;j++){g.fillStyle=j%2?c1:c2;g.fillRect(0,j*s,w,s);
  for(let k=0;k<40;k++){g.strokeStyle=`rgba(70,40,15,${.05+rnd()*.12})`;g.lineWidth=1+rnd()*2;g.beginPath();const y=j*s+rnd()*s;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*8-4,w*.6,y+rnd()*8-4,w,y+rnd()*6-3);g.stroke();}
  g.fillStyle='rgba(40,20,5,.45)';g.fillRect(0,j*s,w,3);const cut=rnd()*w;g.fillRect(cut,j*s,3,s);}},rep);
const fabric=(c1,c2,rep=[1,1])=>ctex(256,256,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);g.strokeStyle=c2;g.lineWidth=6;
  for(let i=-w;i<w*2;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke();}
  for(let i=0;i<1500;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.06})`;g.fillRect(rnd()*w,rnd()*h,2,2);}},rep);
const wallpaper=(rep)=>ctex(256,256,(g,w,h)=>{g.fillStyle='#f3e9dc';g.fillRect(0,0,w,h);g.fillStyle='rgba(200,170,140,.25)';
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(i*64+32+(j%2)*32,j*64+32,6,0,7);g.fill();}},rep);
const tex=(t,o={})=>new THREE.MeshStandardMaterial({map:t,roughness:.85,...o});

// ---------- props
P.tree=(s=1,leaf=['#3f8f4e','#4fa35c','#2f7741'])=>{const g=new THREE.Group();const tr=cyl(.18*s,.3*s,3.4*s,'#6b4a33',10);tr.position.y=1.7*s;g.add(tr);
  for(const [x,z,a] of [[-.5,0,.8],[.6,.2,-.6]]){const b=cyl(.07*s,.12*s,1.4*s,'#6b4a33',8);b.position.set(x*.6*s,2.9*s,z*s);b.rotation.z=a;g.add(b);}
  for(let i=0;i<9;i++){const r=(.9+rnd()*.7)*s;const f=ball(r,leaf[i%leaf.length],18);f.position.set((rnd()-.5)*2.4*s,(3.6+rnd()*1.8)*s,(rnd()-.5)*2*s);f.scale.y=.85;g.add(f);}return g;};
P.lamp=()=>{const g=new THREE.Group();const p=cyl(.09,.13,7.6,'#3b3f46',12);p.position.y=3.8;g.add(p);const arm=box(1.4,.12,.12,'#3b3f46');arm.position.set(.6,7.55,0);g.add(arm);
  const head=box(.8,.25,.45,'#2c2f35',.08);head.position.set(1.2,7.45,0);g.add(head);const bulb=new THREE.Mesh(new THREE.BoxGeometry(.6,.06,.32),glow('#ffd9a0',1.3));bulb.position.set(1.2,7.3,0);g.add(bulb);
  g.userData.bulb=bulb;return g;};
P.bench=(len=3)=>{const g=new THREE.Group();for(let i=0;i<4;i++){const sl=box(len,.08,.22,M('#b07a4a',{roughness:.6}),.03);sl.position.set(0,.85,-.36+i*.25);g.add(sl);}
  for(let i=0;i<3;i++){const bk=box(len,.18,.06,M('#b07a4a',{roughness:.6}),.03);bk.position.set(0,1.15+i*.26,-.55);bk.rotation.x=-.12;g.add(bk);}
  for(const x of[-len/2+.2,len/2-.2]){const l=box(.1,.85,.8,'#41454d',.03);l.position.set(x,.42,-.15);g.add(l);}return g;};
P.car=(col='#d9534f')=>{const g=new THREE.Group();const b=box(4.2,1.0,1.9,M(col,{roughness:.3,metalness:.3}),.35);b.position.y=.85;g.add(b);
  const cab=box(2.3,.85,1.7,M(col,{roughness:.3,metalness:.3}),.35);cab.position.set(-.2,1.6,0);g.add(cab);
  const gl=M('#1d2a38',{roughness:.05,metalness:.6});const w1=box(2.25,.62,1.72,gl,.25);w1.position.set(-.2,1.65,0);g.add(w1);
  for(const[x,z]of[[-1.35,.92],[1.35,.92],[-1.35,-.92],[1.35,-.92]]){const w=cyl(.42,.42,.3,'#1e1f22',20);w.rotation.x=Math.PI/2;w.position.set(x,.42,z);g.add(w);const hub=cyl(.22,.22,.32,'#b8bcc4',14);hub.rotation.x=Math.PI/2;hub.position.set(x,.42,z);g.add(hub);}
  for(const z of[-.6,.6]){const hl=new THREE.Mesh(new THREE.BoxGeometry(.06,.18,.36),glow('#fff4d6',.8));hl.position.set(2.11,.95,z);g.add(hl);const tl=new THREE.Mesh(new THREE.BoxGeometry(.06,.16,.34),glow('#ff3b30',.9));tl.position.set(-2.11,.95,z);g.add(tl);}
  return g;};
P.busSign=()=>{const g=new THREE.Group();const p=cyl(.07,.07,3.2,'#c9ccd2',10);p.position.y=1.6;g.add(p);
  const t=ctex(256,256,(x)=>{x.fillStyle='#fff';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.fillStyle='#2f6fd0';x.beginPath();x.arc(128,128,112,0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.roundRect(62,66,132,108,18);x.fill();x.fillStyle='#2f6fd0';x.fillRect(76,80,104,42);x.fillStyle='#fff';x.fillRect(74,172,24,22);x.fillRect(158,172,24,22);});
  const d=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.06,40),[M('#c9ccd2'),new THREE.MeshBasicMaterial({map:t}),new THREE.MeshBasicMaterial({map:t})]);d.rotation.x=Math.PI/2;d.position.y=3.3;g.add(d);return g;};
P.bin=()=>{const g=new THREE.Group();const b=cyl(.32,.28,1,'#4f6d5a',20);b.position.y=.5;g.add(b);const l=cyl(.36,.36,.1,'#3b5446',20);l.position.y=1.03;g.add(l);return g;};
P.bollard=()=>{const b=cyl(.12,.14,.9,'#e8e3d8',12);b.position.y=.45;const t=cyl(.13,.13,.12,'#f0b429',12);t.position.y=.8;const g=new THREE.Group();g.add(b,t);return g;};
P.planter=(leaf='#4a9a5a')=>{const g=new THREE.Group();const p=box(1.6,.6,.7,'#9a8f82',.08);p.position.y=.3;g.add(p);for(let i=0;i<6;i++){const f=ball(.32+rnd()*.15,leaf,12);f.position.set(-.6+i*.24,.72+rnd()*.15,(rnd()-.5)*.3);g.add(f);}return g;};
P.wire=(a,b,sag=1.2,r=.03)=>{const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(new THREE.Vector3(lerp3(a[0],b[0],t),lerp3(a[1],b[1],t)-Math.sin(Math.PI*t)*sag,lerp3(a[2],b[2],t)));}
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,r,5),M('#222428'));};
const lerp3=(a,b,t)=>a+(b-a)*t;
P.pole=()=>{const g=new THREE.Group();const p=cyl(.16,.2,11,'#8d8478',10);p.position.y=5.5;g.add(p);for(const y of[10.2,9.4]){const cb=box(2.4,.12,.14,'#5a544c');cb.position.y=y;g.add(cb);}
  const tr=cyl(.3,.3,.7,'#6c7077',12);tr.position.set(.5,8.6,0);g.add(tr);return g;};
P.apartment=(w,h,d,base,night=false)=>{const g=new THREE.Group();const t=windowsTex(6,14,base,'#e9e3d8',night?.45:.12,night);
  const side=M(base,{roughness:.9});const front=new THREE.MeshStandardMaterial({map:t,roughness:.8,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:night?.55:.04});
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,side,side,front,side]);b.position.y=h/2;b.castShadow=b.receiveShadow=true;g.add(b);
  const roof=box(w+.4,.6,d+.4,'#8f8679');roof.position.y=h+.3;g.add(roof);const tk=box(w*.25,1.6,d*.3,'#a49b8e');tk.position.set(w*.2,h+1.3,0);g.add(tk);return g;};
P.shop=(awnA='#2e8b57',awnB='#f4f1e6',night=false)=>{const g=new THREE.Group();const wall=box(8,4.4,3,'#e8dccb');wall.position.set(0,2.2,-1.5);g.add(wall);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(6.4,2.6,.08),new THREE.MeshStandardMaterial({color:'#fff1d0',emissive:'#ffdca0',emissiveIntensity:night?1.4:.35,roughness:.2}));gl.position.set(0,1.6,.03);g.add(gl);
  for(let i=0;i<5;i++){const sh=box(.9,1.4,.3,['#e76f51','#2a9d8f','#e9c46a','#457b9d','#f4a261'][i]);sh.position.set(-2.4+i*1.2,1.2,-.25);g.add(sh);}
  const at=ctex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?awnA:awnB;x.fillRect(i*w/8,0,w/8,h);}});
  const aw=new THREE.Mesh(new THREE.BoxGeometry(8.2,.12,1.8),tex(at,{roughness:.7}));aw.position.set(0,3.35,.85);aw.rotation.x=.28;aw.castShadow=true;g.add(aw);
  const sgn=box(5,.8,.2,glow('#ffffff',night?1.2:.25));sgn.position.set(0,3.95,.05);g.add(sgn);
  for(let i=0;i<3;i++){const ic=ball(.22,['#e63946','#2a9d8f','#f4a261'][i],14);ic.position.set(-1.2+i*1.2,3.95,.2);ic.scale.z=.3;g.add(ic);} // 글자 대신 동그란 기호
  return g;};
P.leaves=(n=40,cols=['#e9a23b','#d9622b','#f2c14e','#b5452b'])=>{const g=new THREE.Group();const geo=new THREE.PlaneGeometry(.28,.2);
  for(let i=0;i<n;i++){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:cols[i%cols.length],side:THREE.DoubleSide,roughness:.8}));m.castShadow=true;
   m.userData={x:(rnd()-.5)*14,y:rnd()*5,z:(rnd()-.5)*6,o:rnd(),s:.5+rnd()};g.add(m);}
  g.userData.tick=(t,wind=1)=>g.children.forEach(m=>{const u=m.userData;const q=(t*.25*u.s+u.o)%1;m.position.set(u.x+wind*q*12-6*wind,u.y+Math.sin(t*2+u.o*9)*.4-q*1.2+.6,u.z);m.rotation.set(t*3*u.s,t*2+u.o*5,t*u.s);});return g;};
P.speed=(n=36)=>{const g=new THREE.Group();for(let i=0;i<n;i++){const l=basic(new THREE.BoxGeometry(2.8,.035,.035),'#ffffff',.65);l.userData={y:.3+rnd()*4.5,z:(rnd()-.5)*5,o:rnd()};g.add(l);}
  g.userData.tick=(t)=>g.children.forEach(l=>{const u=l.userData;l.position.set(((u.o*30+t*55)%30)-15,u.y,u.z);});return g;};

// ---------- place: 한국 동네 버스정류장 거리 (camera on +z looking -z)
P.street=(night=false)=>{const g=new THREE.Group();seedReset(11);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(90,16),tex(asphalt([9,1.6]),{roughness:.95}));road.rotation.x=-Math.PI/2;road.position.set(0,0,9.5);road.receiveShadow=true;g.add(road);
  const lines=ctex(1024,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f4f1e6';for(let i=0;i<16;i++)x.fillRect(i*64,26,36,12);},[6,1]);
  const ln=new THREE.Mesh(new THREE.PlaneGeometry(90,.5),new THREE.MeshStandardMaterial({map:lines,transparent:true,roughness:.6}));ln.rotation.x=-Math.PI/2;ln.position.set(0,.01,9.5);g.add(ln);
  const edge=new THREE.Mesh(new THREE.PlaneGeometry(90,.18),M('#f2f0e8'));edge.rotation.x=-Math.PI/2;edge.position.set(0,.01,2.2);g.add(edge);
  const curb=box(90,.3,.35,'#b9b3a8',.05);curb.position.set(0,.15,1.6);g.add(curb);
  const walk=new THREE.Mesh(new THREE.BoxGeometry(90,.3,12),[M('#b9b3a8'),M('#b9b3a8'),tex(tiles([30,4])),M('#b9b3a8'),M('#b9b3a8'),M('#b9b3a8')]);walk.position.set(0,.15,-4.4);walk.receiveShadow=true;g.add(walk);
  const top=.3;
  // shelter
  const shl=new THREE.Group();shl.position.set(0,top,-3.2);g.add(shl);
  for(const x of[-2.6,2.6])for(const z of[-.9,.9]){const p=box(.14,4.3,.14,'#3a3f47',.04);p.position.set(x,2.15,z);shl.add(p);}
  const roof=box(6,.22,2.4,M('#3a3f47',{roughness:.4,metalness:.4}),.08);roof.position.set(0,4.4,0);shl.add(roof);
  const glassM=new THREE.MeshStandardMaterial({color:'#cfe6f2',transparent:true,opacity:.22,roughness:.05,metalness:.1});
  const back=new THREE.Mesh(new THREE.BoxGeometry(5.2,3.2,.05),glassM);back.position.set(0,2.3,-.9);shl.add(back);
  for(const x of[-2.6,2.6]){const s=new THREE.Mesh(new THREE.BoxGeometry(.05,3.2,1.7),glassM);s.position.set(x,2.3,0);shl.add(s);}
  const map=new THREE.Mesh(new THREE.BoxGeometry(1.4,2.2,.08),glow('#f8f4ea',night?.35:.1));map.position.set(2.0,2.1,-.85);shl.add(map);
  const mapPic=ctex(128,200,(x,w,h)=>{x.fillStyle='#f8f4ea';x.fillRect(0,0,w,h);x.strokeStyle='#2f6fd0';x.lineWidth=6;x.beginPath();x.moveTo(20,20);x.lineTo(60,90);x.lineTo(40,150);x.lineTo(100,185);x.stroke();
   x.strokeStyle='#e63946';x.beginPath();x.moveTo(110,20);x.lineTo(70,110);x.lineTo(110,170);x.stroke();for(const[a,b]of[[60,90],[40,150],[70,110]]){x.fillStyle='#fff';x.beginPath();x.arc(a,b,8,0,7);x.fill();x.stroke();}});
  const mp=new THREE.Mesh(new THREE.PlaneGeometry(1.25,2),new THREE.MeshBasicMaterial({map:mapPic}));mp.position.set(2.0,2.1,-.8);shl.add(mp);
  const bn=P.bench(3.4);bn.position.set(-.6,0,.1);shl.add(bn);
  add(g,P.busSign(),4.6,top,1.0);
  const lamps=[];for(const x of[-11,11]){const l=P.lamp();l.position.set(x,top,.9);l.rotation.y=Math.PI;g.add(l);lamps.push(l);if(night){const pl=new THREE.PointLight('#ffbf6e',35,16,1.6);pl.position.set(x-1.2,top+7,.9);g.add(pl);}else{l.userData.bulb.material=glow('#ffd9a0',.2);}}
  add(g,P.bin(),3.4,top,-1.6);for(const x of[-6,-4.5,7,8.5])add(g,P.bollard(),x,top,1.1);
  add(g,P.planter(),-5.5,top,-2.6);
  const leaf=night?['#2e5a3a','#3a6b45','#24492f']:['#d9822b','#e9a23b','#c2552a','#a8b04a'];
  for(const x of[-8.5,8.2,-16,16]){const t=P.tree(1,leaf);t.position.set(x,top,-1.2+(x>0?-.5:0));g.add(t);}
  // shops + apartments
  const s1=P.shop('#2e8b57','#f4f1e6',night);s1.position.set(-7.5,top,-8.6);g.add(s1);
  const s2=P.shop('#d64545','#f6efe3',night);s2.position.set(7.5,top,-8.6);g.add(s2);
  const bc=['#e7dccd','#d9cbb8','#cfd6dd','#e3d2c2'];
  for(let i=0;i<7;i++){const a=P.apartment(9,20+rnd()*14,8,bc[i%4],night);a.position.set(-30+i*10,0,-34-(i%2)*8);g.add(a);}
  for(let i=0;i<6;i++){const a=P.apartment(10,40+rnd()*16,8,bc[(i+1)%4],night);a.position.set(-27+i*11,0,-66);g.add(a);}
  // poles + wires
  add(g,P.pole(),-14,top,-.4);add(g,P.pole(),14,top,-.4);
  for(const y of[10.2,9.4])for(const dz of[-1,1]){g.add(P.wire([-14+dz*1.1,y,-.4],[14+dz*1.1,y,-.4],1.1,.025));}
  g.add(P.wire([-14,9.8,-.4],[-30,9.8,-30],1.5,.025));
  const car=P.car('#3f6fb5');car.position.set(-9,0,4.4);g.add(car);
  const car2=P.car('#e9e4d8');car2.position.set(12,0,4.4);car2.rotation.y=Math.PI;g.add(car2);
  g.userData={lamps,top,shelter:shl};return g;};

// ---------- place: 밤티의 방 (따뜻한 실내, 창문 빛)
P.room=()=>{const g=new THREE.Group();seedReset(5);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,12),tex(wood([3,3]),{roughness:.55}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wp=tex(wallpaper([6,3]),{roughness:.95});
  const wb=new THREE.Mesh(new THREE.PlaneGeometry(14,7),wp);wb.position.set(0,3.5,-5);wb.receiveShadow=true;g.add(wb);
  const wl=new THREE.Mesh(new THREE.PlaneGeometry(12,7),wp);wl.position.set(-7,3.5,1);wl.rotation.y=Math.PI/2;wl.receiveShadow=true;g.add(wl);
  const base=box(14,.3,.08,'#d8c3a5');base.position.set(0,.15,-4.95);g.add(base);const base2=box(.08,.3,12,'#d8c3a5');base2.position.set(-6.95,.15,1);g.add(base2);
  // window (back wall) with bright outside + frame + curtains
  const out=ctex(256,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#8fc2ef');gr.addColorStop(1,'#e6f1fb');x.fillStyle=gr;x.fillRect(0,0,w,h);
    x.fillStyle='#c9d4de';for(let i=0;i<6;i++){const bh=60+rnd()*90;x.fillRect(i*45,h-bh,38,bh);}x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(60,60,26,0,7);x.arc(90,55,20,0,7);x.fill();});
  const win=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.6),new THREE.MeshBasicMaterial({map:out}));win.position.set(1.8,3.6,-4.97);g.add(win);
  for(const[w,h,x,y]of[[3.9,.16,1.8,4.98],[3.9,.16,1.8,2.22],[.16,2.9,-.13,3.6],[.16,2.9,3.73,3.6],[.08,2.6,1.8,3.6],[3.6,.08,1.8,3.6]]){const f=box(w,h,.14,'#fbf7f0',.03);f.position.set(x,y,-4.92);g.add(f);}
  const sill=box(4.2,.12,.45,'#fbf7f0',.03);sill.position.set(1.8,2.12,-4.75);g.add(sill);
  for(const side of[-1,1]){const cg=new THREE.Group();for(let i=0;i<6;i++){const f=cyl(.13,.16,3.6,M('#9cc3a8',{roughness:.95}),10);f.position.set(i*.2,0,(i%2)*.08);cg.add(f);}cg.position.set(1.8+side*2.35-(side>0?0:1.0),3.3,-4.75);g.add(cg);}
  const rod=cyl(.04,.04,6,'#8a6a4b',8);rod.rotation.z=Math.PI/2;rod.position.set(1.8,5.15,-4.75);g.add(rod);
  // sun patch through the window: spot light from outside
  const sp=new THREE.SpotLight('#fff1d6',120,30,.45,.5,1.4);sp.position.set(3.2,7.5,-10);sp.target.position.set(.3,0,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);g.add(sp,sp.target);
  // bed (left back)
  const bed=new THREE.Group();bed.position.set(-4.4,0,-2.6);g.add(bed);
  const frame=box(3.2,.6,4.6,'#c9a27e',.1);frame.position.y=.3;bed.add(frame);
  const head=box(3.4,1.8,.25,'#b88f69',.1);head.position.set(0,.9,-2.3);bed.add(head);
  const mat=box(3,.45,4.3,'#fbfaf7',.2);mat.position.y=.82;bed.add(mat);
  const quilt=box(3.1,.3,3,new THREE.MeshStandardMaterial({map:fabric('#f2c6a0','#eab48a',[3,3]),roughness:.95}),.15);quilt.position.set(0,1.1,.6);bed.add(quilt);
  const pil=box(1.6,.35,.8,'#ffffff',.17);pil.position.set(0,1.18,-1.6);pil.rotation.x=-.15;bed.add(pil);
  // rug + electric mat (the star prop)
  const rugT=ctex(256,256,(x,w,h)=>{x.fillStyle='#e9dcc8';x.fillRect(0,0,w,h);for(let r=120;r>0;r-=16){x.strokeStyle=r%32?'#d4a373':'#cdb4db';x.lineWidth=6;x.beginPath();x.arc(128,128,r,0,7);x.stroke();}});
  const rug=new THREE.Mesh(new THREE.CylinderGeometry(3,3,.04,48),new THREE.MeshStandardMaterial({map:rugT,roughness:1}));rug.position.set(.8,.02,.6);rug.receiveShadow=true;g.add(rug);
  const matT=ctex(256,256,(x,w,h)=>{x.fillStyle='#d9a7a0';x.fillRect(0,0,w,h);x.strokeStyle='#c48b84';x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke();}
    x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*32+16,j*32+16,6,0,7);x.fill();}});
  const emat=box(2.6,.12,3.2,new THREE.MeshStandardMaterial({map:matT,roughness:.9}),.06);emat.position.set(.8,.08,.6);g.add(emat);
  const ctrl=box(.45,.14,.3,'#f4f1ea',.05);ctrl.position.set(2.5,.09,2.6);g.add(ctrl);
  const led=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),glow('#ff2a2a',6));led.position.set(2.62,.17,2.7);g.add(led);
  g.add(P.wire([2.1,.15,1.8],[2.5,.12,2.5],.0,.025));g.add(P.wire([2.75,.1,2.6],[6.5,.05,2.8],-.0,.025));
  // yellow cushion, cardboard box, plant, desk + lamp + books, frames
  const cush=box(1.3,.45,1.3,'#f2c14e',.22);cush.position.set(4,.25,-1.2);cush.rotation.y=.3;g.add(cush);
  const cb=new THREE.Group();cb.position.set(4.4,0,1.6);cb.rotation.y=-.4;g.add(cb);
  const cbc='#c68b59';const cbB=box(1.5,.05,1.1,cbc);cbB.position.y=.03;cb.add(cbB);for(const s of[-1,1]){const a=box(.05,.9,1.1,cbc);a.position.set(s*.75,.45,0);cb.add(a);const b=box(1.5,.9,.05,cbc);b.position.set(0,.45,s*.55);cb.add(b);
   const fl=box(1.5,.04,.5,'#b5773f');fl.position.set(0,.92,s*.75);fl.rotation.x=s*.6;cb.add(fl);}
  const tape=box(1.52,.02,.18,'#d9b48a');tape.position.set(0,.91,0);cb.add(tape);
  const pot=cyl(.38,.3,.7,'#d17b5a',18);pot.position.set(-6.1,.35,2.6);g.add(pot);for(let i=0;i<7;i++){const lf=ball(.35,['#4a9a5a','#3f8650','#5cae6a'][i%3],12);lf.scale.set(.6,1.3,.4);lf.position.set(-6.1+(rnd()-.5)*.7,1.1+rnd()*.7,2.6+(rnd()-.5)*.5);lf.rotation.z=(rnd()-.5);g.add(lf);}
  const desk=new THREE.Group();desk.position.set(4.4,0,-4.1);g.add(desk);const dt=box(3,.14,1.4,'#d7b48c',.05);dt.position.y=1.75;desk.add(dt);for(const x of[-1.35,1.35])for(const z of[-.55,.55]){const l=box(.1,1.7,.1,'#a58463');l.position.set(x,.85,z);desk.add(l);}
  for(let i=0;i<6;i++){const bk=box(.18,.7+rnd()*.25,.55,['#e76f51','#2a9d8f','#e9c46a','#457b9d','#f4a261','#8d99ae'][i],.03);bk.position.set(-1.2+i*.2,2.17,-.3);desk.add(bk);}
  const lb=cyl(.2,.25,.08,'#33363d',16);lb.position.set(.9,1.86,0);desk.add(lb);const la=cyl(.035,.035,.9,'#33363d',8);la.position.set(.9,2.3,0);la.rotation.z=.25;desk.add(la);
  const sh=new THREE.Mesh(new THREE.ConeGeometry(.35,.4,20,1,true),M('#f2c14e',{side:THREE.DoubleSide}));sh.position.set(.75,2.8,.05);sh.rotation.z=.5;desk.add(sh);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.1,12,10),glow('#ffe2a8',4));bulb.position.set(.72,2.68,.05);desk.add(bulb);
  const pl=new THREE.PointLight('#ffcf8a',8,9,1.6);pl.position.set(.6,2.5,.3);desk.add(pl);
  for(const[x,y,cl]of[[-2.2,4.1,'#9cc3a8'],[-1.1,4.5,'#f2c6a0']]){const fr=box(.8,1,.08,'#8a6a4b',.03);fr.position.set(x,y,-4.95);g.add(fr);const pic=box(.62,.8,.02,cl);pic.position.set(x,y,-4.9);g.add(pic);}
  const warm=new THREE.PointLight('#ffd7a8',10,18,1.5);warm.position.set(0,5.5,3);g.add(warm);
  g.userData={mat:emat,led};return g;};


// ---------- 연출 소품 (2026-12-16)
P.hand=(sleeve='#5b7db1')=>{const g=new THREE.Group();const skin='#f3c9a8';const palm=box(.9,.28,1,skin,.14);g.add(palm);
  for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.45,6,10),SMat(skin));f.castShadow=true;f.rotation.x=Math.PI/2;f.position.set(-.32+i*.21,0,-.75);g.add(f);}
  const th=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.35,6,10),SMat(skin));th.rotation.set(Math.PI/2,0,.9);th.position.set(.55,0,-.2);g.add(th);
  const sl=cyl(.5,.55,1.6,sleeve,20);sl.rotation.x=Math.PI/2;sl.position.set(0,0,1.2);g.add(sl);return g;};
P.bolt=(len=1.6,col='#9fe7ff')=>{const g=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:col});
  g.userData.tick=(t)=>{g.clear();let p=new THREE.Vector3(0,0,0);const pts=[p.clone()];const n=7;for(let i=1;i<=n;i++){const q=new THREE.Vector3((Math.sin(t*90+i*7)*.18),-len*i/n,(Math.cos(t*70+i*3)*.18));pts.push(q);}
   g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.035,5),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:6})));};g.userData.tick(0);return g;};
P.steam=(n=8,col='#ffffff')=>{const g=new THREE.Group();for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:.45,depthWrite:false,roughness:1}));m.userData={o:i/n,x:(rnd()-.5)*.8};g.add(m);}
  g.userData.tick=(t,k=1)=>g.children.forEach(m=>{const q=(t*.5+m.userData.o)%1;m.position.set(m.userData.x+Math.sin(t*3+q*6)*.15,q*2.2,0);m.scale.setScalar((.6+q*1.6)*k);m.material.opacity=.5*(1-q)*Math.min(1,k);});return g;};
const letterTex=(ch,col)=>ctex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 110px P, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#1b1b1b';x.strokeText(ch,64,68);x.fillStyle=col;x.fillText(ch,64,68);});
P.zzz=()=>{const g=new THREE.Group();const t=letterTex('Z','#ffffff');for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.renderOrder=900;s.userData.o=i/3;g.add(s);}
  g.userData.tick=(t)=>g.children.forEach(s=>{const q=(t*.45+s.userData.o)%1;s.position.set(q*.9,q*1.4,0);s.scale.setScalar(.25+q*.45);s.material.opacity=1-q;});return g;};
P.sprite=(ch,col,size=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:letterTex(ch,col),transparent:true,depthTest:false}));s.renderOrder=901;s.scale.setScalar(size);return s;};
P.thermo=(v=44)=>{const g=new THREE.Group();const tube=box(.34,2.4,.2,M('#ffffff',{roughness:.2}),.16);tube.position.y=1.2;g.add(tube);
  const bulbM=glow('#ff3b30',.6);const b=new THREE.Mesh(new THREE.SphereGeometry(.28,20,14),bulbM);b.position.y=.05;g.add(b);
  const fill=new THREE.Mesh(new THREE.BoxGeometry(.12,1,.22),bulbM);fill.position.y=.5;g.add(fill);for(let i=0;i<8;i++){const tk=box(.12,.025,.22,'#333');tk.position.set(-.1,.4+i*.25,0);g.add(tk);}
  g.userData.set=(k)=>{fill.scale.y=Math.max(.05,k*1.9);fill.position.y=.15+fill.scale.y*.5;};g.userData.set(.3);return g;};
P.phone=()=>{const g=new THREE.Group();const b=box(1.1,2.1,.14,M('#22252b',{roughness:.3,metalness:.4}),.16);g.add(b);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.96,1.92),new THREE.MeshBasicMaterial({color:'#0e1420'}));scr.position.z=.075;g.add(scr);
  const bat=new THREE.Group();bat.position.set(0,.1,.09);g.add(bat);const fr=box(.6,.3,.02,M('#e9edf2'),.05);bat.add(fr);const cap=box(.06,.12,.02,'#e9edf2');cap.position.x=.33;bat.add(cap);
  const inner=box(.52,.22,.03,M('#0e1420'));bat.add(inner);const lvl=new THREE.Mesh(new THREE.BoxGeometry(.5,.2,.04),glow('#34c759',1.2));bat.add(lvl);
  g.userData.set=(k)=>{lvl.scale.x=Math.max(.02,k);lvl.position.x=-.25+.25*Math.max(.02,k);lvl.material.color.set(k<.2?'#ff3b30':'#34c759');lvl.material.emissive.set(k<.2?'#ff3b30':'#34c759');};g.userData.set(0);return g;};
P.furball=(col='#f6b26b')=>{const g=new THREE.Group();for(let i=0;i<9;i++){const b=ball(.35+rnd()*.2,col,12);b.position.set((rnd()-.5)*.7,(rnd()-.5)*.5,(rnd()-.5)*.7);g.add(b);}return g;};
P.snow=(n=160,area=24)=>{const g=new THREE.Group();const geo=new THREE.SphereGeometry(.05,6,4);const mm=new THREE.MeshBasicMaterial({color:'#ffffff'});
  for(let i=0;i<n;i++){const s=new THREE.Mesh(geo,mm);s.userData={x:(rnd()-.5)*area,z:(rnd()-.5)*area*.6,o:rnd()};g.add(s);}
  g.userData.tick=(t)=>g.children.forEach(s=>{const q=(t*.12+s.userData.o)%1;s.position.set(s.userData.x+Math.sin(t+s.userData.o*9)*.3,12-q*12,s.userData.z);});return g;};
// ---------- place: 겨울 놀이터 (눈 덮인 바닥, 철봉, 나무 벤치, 미끄럼틀, 그네, 아파트)
P.playground=()=>{const g=new THREE.Group();seedReset(3);
  const snowT=ctex(256,256,(x,w,h)=>{x.fillStyle='#f4f7fb';x.fillRect(0,0,w,h);for(let i=0;i<2500;i++){const l=225+Math.floor(rnd()*30);x.fillStyle=`rgb(${l},${l+3},${Math.min(255,l+8)})`;x.fillRect(rnd()*w,rnd()*h,2,2);}},[10,10]);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(120,120),tex(snowT,{roughness:.9}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;g.add(gr);
  for(let i=0;i<14;i++){const m=ball(.6+rnd()*1.1,'#f7f9fc',14);m.scale.y=.35;m.position.set((rnd()-.5)*30,0,-4-rnd()*10);m.castShadow=false;g.add(m);}
  // 철봉 (금속, 반짝)
  const metal=M('#c7ccd4',{roughness:.18,metalness:.9});
  const bar=new THREE.Group();g.add(bar);for(const x of[-1.6,1.6]){const p=cyl(.08,.08,2.6,metal,16);p.position.set(x,1.3,0);bar.add(p);const ft=cyl(.16,.2,.15,'#8d939c',16);ft.position.set(x,.07,0);bar.add(ft);}
  const rod=cyl(.05,.05,3.4,metal,16);rod.rotation.z=Math.PI/2;rod.position.set(0,1.9,0);bar.add(rod);
  const frostM=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.6,transparent:true,opacity:.55});for(let i=0;i<10;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),frostM);f.position.set(-1.5+i*.33,1.95,(rnd()-.5)*.04);f.scale.set(1.6,.5,1);bar.add(f);}
  // 나무 벤치 (눈 조금)
  const bn=P.bench(2.6);bn.position.set(-4.2,0,-.8);bn.rotation.y=.35;g.add(bn);const sn=box(2.4,.08,.9,'#ffffff',.04);sn.position.set(0,.93,-.25);bn.add(sn);
  // 미끄럼틀
  const sl=new THREE.Group();sl.position.set(5,0,-3.2);sl.rotation.y=-.5;g.add(sl);const tw=box(1.6,2.4,1.6,'#e76f51',.12);tw.position.y=1.2;sl.add(tw);const rf=new THREE.Mesh(new THREE.ConeGeometry(1.3,1,4),M('#f4a261'));rf.position.y=2.9;rf.rotation.y=Math.PI/4;sl.add(rf);
  const ch=box(.9,.1,3.4,M('#2a9d8f',{roughness:.35}),.05);ch.position.set(0,1.1,2.3);ch.rotation.x=.62;sl.add(ch);const sc=box(1.5,.12,1.5,'#ffffff',.06);sc.position.y=2.47;sl.add(sc);
  // 그네
  const sw=new THREE.Group();sw.position.set(-1,0,-6.5);g.add(sw);for(const x of[-2,2]){for(const s of[-1,1]){const l=cyl(.07,.07,3.4,'#3d5a80',10);l.position.set(x,1.65,s*.6);l.rotation.x=s*.18;sw.add(l);}}
  const tb=cyl(.08,.08,4.2,'#3d5a80',10);tb.rotation.z=Math.PI/2;tb.position.y=3.3;sw.add(tb);for(const x of[-1,1]){for(const dx of[-.3,.3]){const c=cyl(.015,.015,2.3,'#9aa1ab',6);c.position.set(x+dx,2.15,0);sw.add(c);}const seat=box(.8,.08,.35,'#ffd166',.03);seat.position.set(x,1,0);sw.add(seat);}
  // 나무(앙상) + 아파트 + 가로등
  for(const [x,z] of [[-8,-4],[8,-2],[-12,-9],[11,-10]]){const t=P.tree(1,['#e8edf3','#dfe6ee','#f4f7fb']);t.position.set(x,0,z);g.add(t);}
  const bc=['#e7dccd','#d9cbb8','#cfd6dd','#e3d2c2'];for(let i=0;i<7;i++){const a=P.apartment(10,26+rnd()*14,8,bc[i%4],false);a.position.set(-33+i*11,0,-30-(i%2)*7);const cap=box(10.4,.5,8.4,'#ffffff');cap.position.y=a.children[0].scale.y;g.add(a);}
  const l1=P.lamp();l1.position.set(-6.5,0,1.5);g.add(l1);
  const fence=new THREE.Group();g.add(fence);for(let i=0;i<24;i++){const p=box(.1,1,.1,'#7a8b99');p.position.set(-14+i*1.2,.5,-12);fence.add(p);}const fr=box(28,.08,.08,'#7a8b99');fr.position.set(0,.85,-12);fence.add(fr);
  g.userData={bar:rod,bench:bn};return g;};


// ---------- 좀비 편 (2026-12-16): 좀비 만들기, 편의점 거리, 욕실, 현관
P.zombify=(o,skin='#9bb38a')=>{o.traverse(m=>{if(m.isMesh&&m.material&&m.material.color){const c=m.material.color.getHexString();m.material=m.material.clone();
  if(c!=='111111'&&c!=='1a1a1a'&&c!=='7a2e3a')m.material.color.lerp(new THREE.Color(skin),.65);m.material.roughness=.9;}});return o;};
P.cstore=(night=true)=>{const g=new THREE.Group();seedReset(21);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(90,16),tex(asphalt([9,1.6]),{roughness:.95}));road.rotation.x=-Math.PI/2;road.position.set(0,0,9.5);road.receiveShadow=true;g.add(road);
  const walk=new THREE.Mesh(new THREE.BoxGeometry(90,.3,12),[M('#b9b3a8'),M('#b9b3a8'),tex(tiles([30,4])),M('#b9b3a8'),M('#b9b3a8'),M('#b9b3a8')]);walk.position.set(0,.15,-4.4);walk.receiveShadow=true;g.add(walk);
  const curb=box(90,.3,.35,'#b9b3a8',.05);curb.position.set(0,.15,1.6);g.add(curb);const top=.3;
  // 편의점: 밝은 통유리 + 진열대 + 초록/주황 띠 간판
  const st=new THREE.Group();st.position.set(0,top,-6);g.add(st);
  const wall=box(12,5,6,'#efece6');wall.position.set(0,2.5,-3);st.add(wall);
  const inside=new THREE.Mesh(new THREE.BoxGeometry(10.6,3.2,.06),new THREE.MeshStandardMaterial({color:'#f6fbff',emissive:'#e8f4ff',emissiveIntensity:night?.55:.25,roughness:.2}));inside.position.set(0,1.7,.02);st.add(inside);
  for(let r=0;r<3;r++)for(let i=0;i<9;i++){const it=box(.7,.35,.25,['#e63946','#2a9d8f','#f4a261','#457b9d','#e9c46a','#8ecae6'][(i+r)%6],.04);it.position.set(-4.4+i*1.1,.7+r*.8,.12);st.add(it);}
  for(const x of[-5.4,-1.8,1.8,5.4]){const f=box(.14,3.4,.2,'#d9dde2');f.position.set(x,1.7,.1);st.add(f);}
  const band=ctex(512,64,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#1f9d55';x.fillRect(0,0,w,22);x.fillStyle='#f28c28';x.fillRect(0,42,w,22);});
  const sign=new THREE.Mesh(new THREE.BoxGeometry(12.2,1.1,.3),[M('#ddd'),M('#ddd'),M('#ddd'),M('#ddd'),new THREE.MeshStandardMaterial({map:band,emissive:'#ffffff',emissiveMap:band,emissiveIntensity:night?.5:.15}),M('#ddd')]);sign.position.set(0,3.9,.1);st.add(sign);
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.6,.05),new THREE.MeshStandardMaterial({color:'#cfe6f2',transparent:true,opacity:.35,roughness:.05}));door.position.set(3.6,1.3,.2);st.add(door);
  if(night){const pl=new THREE.PointLight('#e8f4ff',12,18,1.4);pl.position.set(0,2.6,3.5);st.add(pl);}
  // 파라솔 테이블, 쓰레기통, 가로등, 전봇대
  for(const x of[-3.6,0]){const t=new THREE.Group();t.position.set(x,top,-1.6);g.add(t);const tb=cyl(.5,.5,.06,'#f2f2f2',20);tb.position.y=.75;t.add(tb);const lg=cyl(.04,.04,.75,'#888',8);lg.position.y=.37;t.add(lg);
    const pa=new THREE.Mesh(new THREE.ConeGeometry(1.3,.5,10,1,true),M('#1f9d55',{side:THREE.DoubleSide}));pa.position.y=2.4;t.add(pa);const pp=cyl(.03,.03,2.4,'#ccc',6);pp.position.y=1.2;t.add(pp);}
  add(g,P.bin(),5.5,top,-1.4);
  const lamps=[];for(const x of[-10,10]){const l=P.lamp();l.position.set(x,top,.9);l.rotation.y=Math.PI;g.add(l);lamps.push(l);if(night){const pl=new THREE.PointLight('#ffbf6e',30,16,1.6);pl.position.set(x-1.2,top+7,.9);g.add(pl);}}
  add(g,P.pole(),-14,top,-.4);add(g,P.pole(),14,top,-.4);for(const y of[10.2,9.4])g.add(P.wire([-14,y,-.4],[14,y,-.4],1.1,.025));
  const s1=P.shop('#d64545','#f6efe3',night);s1.position.set(-13,top,-8.6);g.add(s1);const s2=P.shop('#2f6fd0','#f6efe3',night);s2.position.set(13,top,-8.6);g.add(s2);
  const bc=['#e7dccd','#d9cbb8','#cfd6dd','#e3d2c2'];for(let i=0;i<7;i++){const a=P.apartment(9,20+rnd()*14,8,bc[i%4],night);a.position.set(-30+i*10,0,-34-(i%2)*8);g.add(a);}
  const car=P.car('#e9e4d8');car.position.set(-6,0,5.2);car.rotation.y=.25;g.add(car);
  g.userData={top,store:st,lamps};return g;};
P.bathroom=()=>{const g=new THREE.Group();seedReset(31);
  const tl=tex(tiles([6,6],'#eef3f6','#e2e9ee'),{roughness:.35});const fl=new THREE.Mesh(new THREE.PlaneGeometry(10,10),tex(tiles([8,8],'#cfd6dc','#bfc8cf'),{roughness:.5}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wb=new THREE.Mesh(new THREE.PlaneGeometry(10,6),tl);wb.position.set(0,3,-3);g.add(wb);const wl=new THREE.Mesh(new THREE.PlaneGeometry(10,6),tl);wl.rotation.y=Math.PI/2;wl.position.set(-4,3,2);g.add(wl);
  // 욕조
  const tub=new THREE.Group();tub.position.set(-1.6,0,-1.9);g.add(tub);const W='#fbfbfb';
  const TM=M(W,{roughness:.15});for(const[w,h,d,x,y,z]of[[3.4,1.1,.2,0,.55,-.8],[3.4,1.1,.2,0,.55,.8],[.2,1.1,1.8,-1.6,.55,0],[.2,1.1,1.8,1.6,.55,0],[3.4,.2,1.8,0,.1,0]]){const b=box(w,h,d,TM,.08);b.position.set(x,y,z);tub.add(b);}const inn=new THREE.Mesh(new THREE.PlaneGeometry(3,1.4),M('#e3eaef'));inn.rotation.x=-Math.PI/2;inn.position.y=.21;tub.add(inn);
  const water=new THREE.Mesh(new THREE.BoxGeometry(2.96,.02,1.36),new THREE.MeshStandardMaterial({color:'#8fd3ff',transparent:true,opacity:.7,roughness:.02,metalness:.1}));water.position.y=.3;tub.add(water);
  const fau=new THREE.Group();fau.position.set(-1.3,1.35,-.85);tub.add(fau);const fp=cyl(.06,.06,.5,M('#d0d5db',{metalness:.9,roughness:.15}),10);fp.position.y=0;fau.add(fp);const sp=cyl(.05,.05,.45,M('#d0d5db',{metalness:.9,roughness:.15}),10);sp.rotation.x=Math.PI/2;sp.position.set(0,.22,.2);fau.add(sp);
  const stream=new THREE.Mesh(new THREE.CylinderGeometry(.04,.06,1,10),new THREE.MeshStandardMaterial({color:'#bfe7ff',transparent:true,opacity:.75,roughness:.02}));fau.add(stream);
  // 세면대 + 거울 + 수건
  const sink=box(1.3,.25,.8,M(W,{roughness:.15}),.1);sink.position.set(2,1.4,-2.55);g.add(sink);const ped=cyl(.18,.24,1.3,M(W),12);ped.position.set(2,.65,-2.6);g.add(ped);
  const mir=box(1.2,1.4,.05,M('#cfe3ee',{metalness:.8,roughness:.05}),.05);mir.position.set(2,2.7,-2.95);g.add(mir);
  const tw=box(.9,1.1,.08,'#f2c6a0',.04);tw.position.set(-3.9,2,.8);tw.rotation.y=Math.PI/2;g.add(tw);
  const lt=new THREE.PointLight('#fff4e0',18,16,1.6);lt.position.set(0,5,2.5);g.add(lt);const lt2=new THREE.PointLight('#dfefff',8,14,1.6);lt2.position.set(2.5,3,4);g.add(lt2);
  g.userData={tub,water,fau,stream,wb};return g;};
P.door=()=>{const g=new THREE.Group();seedReset(41);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(10,10),tex(wood([3,3]),{roughness:.6}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wl=new THREE.Mesh(new THREE.PlaneGeometry(10,6),tex(wallpaper([4,2]),{roughness:.95}));wl.position.set(0,3,-2);g.add(wl);
  const dr=box(1.5,3,.15,M('#6f7d8c',{roughness:.4,metalness:.5}),.04);dr.position.set(0,1.5,-1.9);g.add(dr);const fr=box(1.75,3.15,.1,'#e9e4da');fr.position.set(0,1.55,-1.97);g.add(fr);
  const hd=cyl(.06,.06,.3,M('#c9ccd2',{metalness:.9,roughness:.2}),10);hd.rotation.z=Math.PI/2;hd.position.set(.55,1.4,-1.75);g.add(hd);
  const ph=cyl(.05,.05,.08,M('#222',{metalness:.6}),12);ph.rotation.x=Math.PI/2;ph.position.set(0,2.15,-1.8);g.add(ph);
  const lock=box(.18,.4,.08,'#2b2f36',.03);lock.position.set(.55,1.85,-1.8);g.add(lock);
  const shoes=[['#e63946',-.5],['#457b9d',.3]];for(const[c,x]of shoes){const sh=box(.35,.2,.7,c,.08);sh.position.set(x,.1,-1.2);g.add(sh);}
  const lt=new THREE.PointLight('#ffd7a8',45,14,1.4);lt.position.set(.5,4,2.5);g.add(lt);
  g.userData={door:dr,peep:ph};return g;};


// ---------- 바람 편 (2026-12-16): 색 바꾼 고양이, 카페(창 너머 안쪽이 보임), 벽시계
P.tint=(o,col,k=.75)=>{o.traverse(m=>{if(m.isMesh&&m.material&&m.material.color){const c=m.material.color.getHexString();m.material=m.material.clone();
  if(!['111111','1a1a1a','7a2e3a','ff7b9c','ffffff'].includes(c))m.material.color.lerp(new THREE.Color(col),k);}});return o;};
P.clock=()=>{const g=new THREE.Group();const f=cyl(.45,.45,.08,M('#fbf7f0'),32);f.rotation.x=Math.PI/2;g.add(f);const r=new THREE.Mesh(new THREE.TorusGeometry(.45,.04,8,32),M('#3a3f47'));g.add(r);
  for(let i=0;i<12;i++){const t=box(.03,.08,.02,'#333');const a=i/12*Math.PI*2;t.position.set(Math.sin(a)*.37,Math.cos(a)*.37,.05);t.rotation.z=-a;g.add(t);}
  const hh=box(.04,.22,.02,'#222');hh.geometry.translate(0,.11,0);hh.position.z=.06;g.add(hh);const mh=box(.03,.33,.02,'#c0392b');mh.geometry.translate(0,.16,0);mh.position.z=.07;g.add(mh);
  g.userData.set=(min)=>{mh.rotation.z=-min/60*Math.PI*2;hh.rotation.z=-(3+min/60)/12*Math.PI*2;};g.userData.set(0);return g;};
P.cafe=()=>{const g=new THREE.Group();seedReset(51);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(90,16),tex(asphalt([9,1.6]),{roughness:.95}));road.rotation.x=-Math.PI/2;road.position.set(0,0,12);road.receiveShadow=true;g.add(road);
  const walk=new THREE.Mesh(new THREE.PlaneGeometry(90,8),tex(tiles([30,3]),{roughness:.8}));walk.rotation.x=-Math.PI/2;walk.position.set(0,.01,3.6);walk.receiveShadow=true;g.add(walk);
  // 앞벽(창 구멍) z=0
  const WC='#5b4636';for(const[w,h,x,y]of[[14,.6,0,.3],[14,1.6,0,4],[4,3.4,-5,1.9],[4,3.4,5,1.9]]){const b=box(w,h,.3,M(WC,{roughness:.7}));b.position.set(x,y,0);g.add(b);}
  const glass=new THREE.Mesh(new THREE.BoxGeometry(6,2.6,.04),new THREE.MeshStandardMaterial({color:'#dff0f7',transparent:true,opacity:.12,roughness:.02,metalness:.2}));glass.position.set(0,1.9,0);g.add(glass);
  for(const x of[-3,3]){const m=box(.1,2.6,.12,'#2b211a');m.position.set(x,1.9,.05);g.add(m);}
  const door=box(1.2,2.6,.08,M('#2b211a',{roughness:.5}),.03);door.position.set(4,1.3,.18);g.add(door);const dg=box(.8,1.8,.1,M('#dff0f7',{transparent:true,opacity:.3}));dg.position.set(4,1.5,.18);g.add(dg);
  const handle=cyl(.03,.03,.5,M('#d4b36a',{metalness:.9,roughness:.2}),8);handle.position.set(3.6,1.3,.3);g.add(handle);
  const awT=ctex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#1f4d3a':'#f3ece0';x.fillRect(i*w/8,0,w/8,h);}});
  const aw=new THREE.Mesh(new THREE.BoxGeometry(14,.1,1.6),tex(awT));aw.position.set(0,3.4,.8);aw.rotation.x=.3;g.add(aw);
  // 안쪽
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,7),tex(wood([4,2],'#a77b56','#94693f'),{roughness:.6}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.005,-3.5);g.add(fl);
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(14,5),M('#e9dcc6',{roughness:.95}));bw.position.set(0,2.5,-7);g.add(bw);
  for(const x of[-7,7]){const sw=new THREE.Mesh(new THREE.PlaneGeometry(7,5),M('#e2d3bb'));sw.position.set(x,2.5,-3.5);sw.rotation.y=x<0?Math.PI/2:-Math.PI/2;g.add(sw);}
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(14,7),M('#3a2e26'));ceil.rotation.x=Math.PI/2;ceil.position.set(0,4.6,-3.5);g.add(ceil);
  const counter=box(4,1.1,1,'#6b4a33',.05);counter.position.set(-4,.55,-6);g.add(counter);for(let i=0;i<5;i++){const c=cyl(.1,.08,.2,['#fff','#e9c46a','#fff','#f4a261','#fff'][i],10);c.position.set(-5.4+i*.6,1.2,-6);g.add(c);}
  const shelf=box(3,.08,.4,'#6b4a33');shelf.position.set(3,2.6,-6.8);g.add(shelf);for(let i=0;i<7;i++){const j=cyl(.12,.12,.35,['#7a5c3e','#3d5a80','#c0392b'][i%3],10);j.position.set(1.8+i*.4,2.82,-6.8);g.add(j);}
  const clk=P.clock();clk.position.set(-1.5,3.2,-6.95);g.add(clk);
  // 테이블 + 의자 (창가)
  const tbl=new THREE.Group();tbl.position.set(0,0,-1.6);g.add(tbl);const top=cyl(.85,.85,.07,M('#f3ece0',{roughness:.3}),28);top.position.y=1.0;tbl.add(top);
  const leg=cyl(.06,.06,1,'#2b2f36',10);leg.position.y=.5;tbl.add(leg);const ft=cyl(.4,.45,.05,'#2b2f36',16);ft.position.y=.03;tbl.add(ft);
  for(const x of[-1.15,1.15]){const ch=new THREE.Group();ch.position.set(x,0,-1.6);g.add(ch);const sb=box(.7,.08,.7,'#7a5638',.03);sb.position.y=.62;ch.add(sb);const bk=box(.08,.8,.7,'#7a5638',.03);bk.position.set(x<0?-.33:.33,1.05,0);ch.add(bk);
    for(const dx of[-.28,.28])for(const dz of[-.28,.28]){const l=cyl(.03,.03,.62,'#2b2f36',6);l.position.set(dx,.31,dz);ch.add(l);}}
  const cup1=cyl(.1,.08,.18,'#ffffff',12);cup1.position.set(-.35,1.13,-1.5);g.add(cup1);const cup2=cyl(.1,.08,.18,'#ffffff',12);cup2.position.set(.35,1.13,-1.5);g.add(cup2);
  const pend=new THREE.Group();pend.position.set(0,4.6,-1.6);g.add(pend);const cord=cyl(.01,.01,1.4,'#111',4);cord.position.y=-.7;pend.add(cord);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.35,.35,20,1,true),M('#1f4d3a',{side:THREE.DoubleSide}));shade.position.y=-1.5;pend.add(shade);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),glow('#ffd89a',3));bulb.position.y=-1.62;pend.add(bulb);
  const pl=new THREE.PointLight('#ffcf8a',9,9,1.5);pl.position.set(0,3,-1.6);g.add(pl);const pl2=new THREE.PointLight('#ffe0b0',8,14,1.5);pl2.position.set(0,3.5,-5);g.add(pl2);
  // 밖: 화분, 벤치, 가로등, 건물
  add(g,P.planter('#3f7d4e'),-4.5,0,.9);const bn=P.bench(2.4);bn.position.set(-2.2,0,2.4);bn.rotation.y=Math.PI;g.add(bn);
  const lp=P.lamp();lp.position.set(7.5,0,5.6);lp.rotation.y=Math.PI;g.add(lp);
  const fl2=box(14,3,.3,'#d9cbb8');fl2.position.set(0,6.3,0);g.add(fl2);for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),glow('#ffe7b8',.3));w.position.set(-5.6+i*2.8,6.3,.16);g.add(w);}
  g.userData={table:tbl,clock:clk,door,handle,bench:bn,glass};return g;};


// ---------- 일상 속의 만약에 (2026-12-16): 언 한강, 오리, 보신각, 코끼리, 지하철 승강장, 집게
P.duck=()=>{const g=new THREE.Group();const b=ball(.3,'#8a6a4b',16);b.scale.set(1.3,.8,.9);b.position.y=.3;g.add(b);const h=ball(.17,'#2e7d4f',14);h.position.set(.33,.55,0);g.add(h);
  const bk=box(.16,.05,.1,'#f2a33a',.02);bk.position.set(.5,.53,0);g.add(bk);const w=ball(.02,'#111',6);w.position.set(.42,.6,.1);g.add(w);const w2=w.clone();w2.position.z=-.1;g.add(w2);
  for(const z of[-.1,.1]){const f=box(.12,.02,.08,'#f2a33a');f.position.set(0,.02,z);g.add(f);const l=cyl(.02,.02,.1,'#f2a33a',4);l.position.set(0,.07,z);g.add(l);}return g;};
P.hanriver=()=>{const g=new THREE.Group();seedReset(61);
  const iceT=ctex(512,512,(x,w,h)=>{x.fillStyle='#dbe9f1';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const l=200+Math.floor(rnd()*50);x.fillStyle=`rgba(${l},${l+8},${l+14},.5)`;x.fillRect(rnd()*w,rnd()*h,3+rnd()*20,2+rnd()*6);}
    x.strokeStyle='rgba(120,150,170,.35)';x.lineWidth=2;for(let i=0;i<30;i++){x.beginPath();let a=rnd()*w,b=rnd()*h;x.moveTo(a,b);for(let k=0;k<5;k++){a+=(rnd()-.5)*90;b+=(rnd()-.5)*90;x.lineTo(a,b);}x.stroke();}},[6,6]);
  const ice=new THREE.Mesh(new THREE.PlaneGeometry(160,60),tex(iceT,{roughness:.25,metalness:.05}));ice.rotation.x=-Math.PI/2;ice.receiveShadow=true;g.add(ice);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(160,4.5),new THREE.MeshStandardMaterial({color:'#2c4a5e',roughness:.08,metalness:.3}));water.rotation.x=-Math.PI/2;water.position.set(0,.01,-9);g.add(water);
  for(let i=0;i<40;i++){const f=box(.6+rnd()*1.4,.12,.4+rnd()*.8,M('#e8f2f7',{roughness:.3}),.05);f.position.set((rnd()-.5)*40,.04,-9+(rnd()-.5)*3.5);f.rotation.y=rnd()*3;g.add(f);}
  // 갈라짐
  const crack=new THREE.Group();g.add(crack);for(let i=0;i<9;i++){const a=i/9*Math.PI*2+rnd()*.4;const c=box(1,.03,.05,'#3b5566');c.geometry.translate(.5,0,0);c.rotation.y=a;c.position.y=.02;c.userData.len=1.2+rnd()*1.6;crack.add(c);}
  crack.userData.set=(k)=>crack.children.forEach(c=>{c.scale.x=Math.max(.001,k*c.userData.len);});crack.userData.set(0);
  const hole=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshStandardMaterial({color:'#1f3a4c',roughness:.05,metalness:.3}));hole.rotation.x=-Math.PI/2;hole.position.y=.015;hole.visible=false;g.add(hole);
  // 다리 (뒤쪽)
  const br=new THREE.Group();br.position.set(0,0,-26);g.add(br);const deck=box(160,1.2,6,'#b9b6ae');deck.position.y=7;br.add(deck);
  for(let i=-6;i<=6;i++){const p=box(1.6,7,3,'#a8a49b');p.position.set(i*12,3.5,0);br.add(p);}const rail=box(160,.6,.2,'#6e7680');rail.position.set(0,7.9,3);br.add(rail);
  for(let i=0;i<20;i++){const l=box(.2,1.4,.2,'#4b525a');l.position.set(-75+i*8,8.4,3);br.add(l);const bl=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),glow('#ffd59a',1.5));bl.position.set(-75+i*8,9.1,3);br.add(bl);}
  // 가까운 강둑 (콘크리트 계단)
  for(let i=0;i<4;i++){const st=box(160,.35,1.2,'#c9c4ba');st.position.set(0,.17+i*.35,9+i*1.2);g.add(st);}
  // 먼 강변 아파트
  const bc=['#e7dccd','#d9cbb8','#cfd6dd','#e3d2c2'];for(let i=0;i<10;i++){const a=P.apartment(9,22+rnd()*18,8,bc[i%4],false);a.position.set(-50+i*11,0,-42-(i%2)*6);g.add(a);}
  g.userData={ice,water,crack,hole,bridge:br};return g;};
P.elephant=()=>{const g=new THREE.Group();const C='#9aa0a8';const b=ball(1,C,18);b.scale.set(1.4,1,1);b.position.y=1.6;g.add(b);const h=ball(.65,C,16);h.position.set(1.4,2.1,0);g.add(h);
  const tr=cyl(.15,.22,1.4,C,10);tr.position.set(1.95,1.4,0);tr.rotation.z=.2;g.add(tr);for(const z of[-.55,.55]){const e=ball(.5,'#8d939b',12);e.scale.set(.25,1,1);e.position.set(1.2,2.3,z);g.add(e);}
  for(const[x,z]of[[-.8,-.5],[-.8,.5],[.7,-.5],[.7,.5]]){const l=cyl(.3,.3,1.2,C,12);l.position.set(x,.6,z);g.add(l);}return g;};
P.bosingak=()=>{const g=new THREE.Group();seedReset(71);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(120,80),tex(tiles([30,20],'#8d8a85','#7f7c77'),{roughness:.9}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;g.add(gr);
  const base=box(9,2.2,9,M('#b8b0a2',{roughness:.9}),.1);base.position.y=1.1;g.add(base);
  const RED='#8f2a24',GRN='#2f6b5a';for(const x of[-3.6,-1.2,1.2,3.6])for(const z of[-3.6,3.6]){const c=cyl(.22,.25,4.2,RED,12);c.position.set(x,4.3,z);g.add(c);}
  for(const z of[-1.2,1.2])for(const x of[-3.6,3.6]){const c=cyl(.22,.25,4.2,RED,12);c.position.set(x,4.3,z);g.add(c);}
  const beam=box(8.6,.5,8.6,GRN,.05);beam.position.y=6.5;g.add(beam);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(8.2,3.2,4,1),M('#2a2c30',{roughness:.7}));roof.rotation.y=Math.PI/4;roof.position.y=8.4;roof.scale.set(1,1,1);g.add(roof);
  const rail=box(8.4,.6,8.4,M(RED),.02);rail.position.y=2.5;rail.scale.set(1,1,1);g.add(rail);const inner=box(8,.62,8,'#5a3a2a');inner.position.y=2.52;g.add(inner);
  // 종 (Lathe)
  const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(new THREE.Vector2(.9+Math.pow(t,1.6)*.55+(t>.9?(t-.9)*1.2:0),3.1-t*3.1));}pts.unshift(new THREE.Vector2(0,3.15));
  const bell=new THREE.Mesh(new THREE.LatheGeometry(pts,48),M('#4a5a4c',{metalness:.85,roughness:.35}));bell.castShadow=true;const BL=new THREE.Group();BL.add(bell);BL.position.set(0,3.0,0);g.add(BL);
  const band=new THREE.Mesh(new THREE.TorusGeometry(1.42,.06,8,40),M('#6d7b5e',{metalness:.8,roughness:.3}));band.rotation.x=Math.PI/2;band.position.y=.5;BL.add(band);
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.25,.08,8,16),M('#333'));hook.position.y=3.35;BL.add(hook);const ch=cyl(.05,.05,.6,'#333',6);ch.position.set(0,6.05,0);g.add(ch);
  // 당목 (종 치는 나무)
  const log=new THREE.Group();log.position.set(-3.2,4.4,0);g.add(log);const lg=cyl(.28,.28,3,M('#8b6a48',{roughness:.8}),14);lg.rotation.z=Math.PI/2;lg.position.x=1.5;log.add(lg);
  for(const x of[.6,2.4]){const r=cyl(.02,.02,1.9,'#d9c8a0',4);r.position.set(x,.95,0);log.add(r);}
  // 초롱 + 주변 빌딩
  for(let i=0;i<10;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),glow(i%2?'#ff6b4a':'#ffd166',2));l.scale.y=1.3;l.position.set(-14+i*3.1,5.2,8.5);g.add(l);}
  const bc=['#3c4655','#4b5563','#2f3a48','#55606e'];for(let i=0;i<9;i++){const a=P.apartment(10,30+rnd()*30,10,bc[i%4],true);a.position.set(-48+i*12,0,-24-(i%2)*8);g.add(a);}
  // 인파
  const crowd=new THREE.Group();g.add(crowd);const cols=['#2b2d42','#8d99ae','#ef233c','#3a86ff','#ffbe0b','#6a4c93','#1b4332','#e5e5e5'];
  for(let i=0;i<420;i++){const p=new THREE.Group();const bd=cyl(.26,.3,1.1,cols[i%cols.length],8);bd.position.y=.55;p.add(bd);const hd=ball(.2,'#f1c27d',8);hd.position.y=1.3;p.add(hd);
    let x,z;do{x=(rnd()-.5)*40;z=(rnd()-.2)*28;}while(Math.abs(x)<6&&Math.abs(z)<6);p.position.set(x,0,z);p.userData.o=rnd()*6;crowd.add(p);}
  crowd.userData.tick=(t,k=1)=>crowd.children.forEach(p=>{p.children[1].position.y=1.3+Math.max(0,Math.sin(t*6+p.userData.o))*.12*k;});
  for(const x of[-6,6]){const pl=new THREE.PointLight('#ffd7a0',40,22,1.5);pl.position.set(x,7,6);g.add(pl);}const bl2=new THREE.PointLight('#ffe7c2',8,10,1.5);bl2.position.set(0,5.6,3);g.add(bl2);
  g.userData={bell:BL,log,crowd,top:2.2};return g;};
P.tongs=()=>{const g=new THREE.Group();for(const s of[-1,1]){const a=cyl(.025,.025,2,'#c9ccd2',6);a.position.set(s*.04,1,0);a.rotation.z=s*.03;g.add(a);}const h=box(.12,.25,.12,'#222',.03);h.position.y=2;g.add(h);return g;};
P.subway=()=>{const g=new THREE.Group();seedReset(81);const PY=1.1;
  const pf=new THREE.Mesh(new THREE.BoxGeometry(60,PY,8),[M('#9a978f'),M('#9a978f'),tex(tiles([20,3],'#d9d6cf','#cfcbc3'),{roughness:.5}),M('#9a978f'),M('#9a978f'),M('#9a978f')]);pf.position.set(0,PY/2,-4);pf.receiveShadow=true;g.add(pf);
  const yl=box(60,.02,.3,'#f2c14e');yl.position.set(0,PY+.01,-.5);g.add(yl);
  // 선로 (앞쪽 아래)
  const pit=new THREE.Mesh(new THREE.PlaneGeometry(60,5),M('#4a4744',{roughness:1}));pit.rotation.x=-Math.PI/2;pit.position.set(0,0,2.5);g.add(pit);
  for(let i=0;i<40;i++){const sl=box(.25,.12,3,'#6b625a');sl.position.set(-30+i*1.5,.06,2.5);g.add(sl);}for(const z of[1.75,3.25]){const r=box(60,.15,.1,M('#b8bcc2',{metalness:.9,roughness:.3}));r.position.set(0,.18,z);g.add(r);}
  const wallF=box(60,6,.3,'#6f7782');wallF.position.set(0,3,5.3);g.add(wallF);
  // 스크린도어
  const doors=[];const glassM=new THREE.MeshStandardMaterial({color:'#cfe6f2',transparent:true,opacity:.22,roughness:.05,metalness:.2});
  for(let i=0;i<8;i++){const x=-14+i*4;const fr=box(.15,2.3,.15,'#8a9099');fr.position.set(x-1.9,PY+1.15,-.1);g.add(fr);
    const top=box(4,.5,.25,'#3a4048');top.position.set(x,PY+2.55,-.1);g.add(top);
    const nt=ctex(128,64,(c,w,h)=>{c.fillStyle='#ffd400';c.fillRect(0,0,w,h);c.fillStyle='#111';c.font='bold 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(`${3+Math.floor(i/4)}-${i%4+1}`,64,34);});
    const num=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshBasicMaterial({map:nt}));num.position.set(x,PY+2.55,-.24);num.rotation.y=Math.PI;g.add(num);
    const L=new THREE.Mesh(new THREE.BoxGeometry(.9,2.2,.04),glassM);L.position.set(x-.45,PY+1.1,-.1);const R=L.clone();R.position.x=x+.45;g.add(L,R);doors.push({L,R,x});
    for(const dx of[-1.4,1.4]){const fx=new THREE.Mesh(new THREE.BoxGeometry(.9,2.2,.04),glassM);fx.position.set(x+dx,PY+1.1,-.1);g.add(fx);}}
  // 기둥, 천장, 조명, 벤치, 노선도
  const ceil=box(60,.2,10,'#3a3f47');ceil.position.set(0,PY+4.2,0);g.add(ceil);for(let i=0;i<12;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(2,.05,.25),glow('#f4fbff',2));l.position.set(-22+i*4,PY+4.08,-3);g.add(l);}
  for(const x of[-16,0,16]){const c=box(.8,4.2,.8,'#c9ccd2');c.position.set(x,PY+2.1,-5);g.add(c);}const back=box(60,4.4,.3,'#e8e4dc');back.position.set(0,PY+2.2,-8);g.add(back);
  const mapT=ctex(512,256,(c,w,h)=>{c.fillStyle='#fbfbf7';c.fillRect(0,0,w,h);const L=[['#0052a4',40],['#00a84d',90],['#ef7c1c',140],['#00a5de',190]];for(const[col,y]of L){c.strokeStyle=col;c.lineWidth=10;c.beginPath();c.moveTo(20,y);for(let x=60;x<500;x+=60)c.lineTo(x,y+Math.sin(x/40+y)*25);c.stroke();}
    for(let i=0;i<30;i++){c.fillStyle='#fff';c.strokeStyle='#333';c.lineWidth=3;c.beginPath();c.arc(30+rnd()*460,30+rnd()*200,7,0,7);c.fill();c.stroke();}});
  const map=new THREE.Mesh(new THREE.PlaneGeometry(4,2),new THREE.MeshBasicMaterial({map:mapT}));map.position.set(-7,PY+2.4,-7.8);g.add(map);
  const bn=P.bench(2.4);bn.position.set(6,PY,-6.8);g.add(bn);
  // 열차
  const train=new THREE.Group();g.add(train);const car=box(19,3.2,3,M('#d9dde2',{metalness:.4,roughness:.35}),.3);car.position.set(0,1.95,2.5);train.add(car);
  const strip=box(19.05,.25,3.05,'#00a84d');strip.position.set(0,2.4,2.5);train.add(strip);for(let i=0;i<6;i++){const w=box(1.6,1,.05,M('#2a3440',{roughness:.05,metalness:.5}));w.position.set(-7.5+i*3,2.7,.98);train.add(w);}
  const hl=new THREE.Mesh(new THREE.BoxGeometry(.05,.3,.6),glow('#fff4d6',3));hl.position.set(9.53,1.4,2.5);train.add(hl);
  for(const x of[-8,8]){const pl=new THREE.PointLight('#eef6ff',20,20,1.4);pl.position.set(x,PY+3.6,-2);g.add(pl);}
  g.userData={PY,train,doors,map};return g;};

P.word=(txt,col='#ffffff',h=.5)=>{const H=160;const mc=document.createElement('canvas').getContext('2d');mc.font='900 112px P, sans-serif';const W=Math.max(512,Math.ceil(mc.measureText(txt).width+56));const t=ctex(W,H,(x,w,hh)=>{x.clearRect(0,0,w,hh);let fs=112;x.font=`900 ${fs}px P, sans-serif`;while(fs>40&&x.measureText(txt).width>w-36){fs-=4;x.font=`900 ${fs}px P, sans-serif`;}x.textAlign='center';x.textBaseline='middle';x.lineWidth=18*fs/112;x.strokeStyle='#1b1b1b';x.strokeText(txt,w/2,hh/2+6);x.fillStyle=col;x.fillText(txt,w/2,hh/2+6);});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.renderOrder=902;s.scale.set(h*W/H,h,1);return s;};

// ---------- 2026-12-16 "일상 속의 만약에" 10편 장소들
const txtTex=(lines,bg,fg,W=512,H=256,font=80)=>ctex(W,H,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`900 ${font}px P, sans-serif`;x.textAlign='center';x.textBaseline='middle';
  lines.forEach((l,i)=>x.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*font*1.15));});
const plate=(lines,bg,fg,w,h,font=80)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:txtTex(lines,bg,fg,512,Math.round(512*h/w),font)}));
P.txt=plate;
P.elevator=()=>{const g=new THREE.Group();seedReset(91);const W=6.4,H=5.6,D=6;
  const steel=ctex(256,256,(x,w,h)=>{x.fillStyle='#b9bec5';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(255,255,255,${rnd()*.12})`;x.fillRect(0,rnd()*h,w,1);}});
  const sm=tex(steel,{roughness:.35,metalness:.7});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),tex(tiles([3,3],'#3d3a37','#45413d'),{roughness:.6}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),sm);back.position.set(0,H/2,-D/2);g.add(back);
  const mir=new THREE.Mesh(new THREE.PlaneGeometry(W*.7,H*.45),new THREE.MeshStandardMaterial({color:'#aeb9c4',roughness:.15,metalness:.3}));mir.position.set(0,H*.6,-D/2+.02);g.add(mir);
  for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(D,H),sm);w.position.set(s*W/2,H/2,0);w.rotation.y=-s*Math.PI/2;g.add(w);
    const rail=cyl(.05,.05,D*.8,M('#e6e9ee',{metalness:.9,roughness:.2}),10);rail.rotation.x=Math.PI/2;rail.position.set(s*(W/2-.12),1.9,0);g.add(rail);}
  const rb=cyl(.05,.05,W*.8,M('#e6e9ee',{metalness:.9,roughness:.2}),10);rb.rotation.z=Math.PI/2;rb.position.set(0,1.9,-D/2+.12);g.add(rb);
  const ceil=box(W,.1,D,'#d9dde2');ceil.position.y=H;g.add(ceil);const lt=new THREE.Mesh(new THREE.BoxGeometry(W*.8,.04,D*.7),glow('#f4fbff',.8));lt.position.y=H-.06;g.add(lt);
  // 앞쪽 문(두 짝) + 문 뒤 통로: 층 사이라 아래 절반은 콘크리트
  const doorM=tex(steel,{roughness:.3,metalness:.75});const dL=box(1.25,4.2,.08,doorM);const dR=dL.clone();dL.position.set(-.62,2.1,D/2);dR.position.set(.62,2.1,D/2);g.add(dL,dR);
  const jamb=box(W,H-4.2,.12,sm);jamb.position.set(0,4.2+(H-4.2)/2,D/2);g.add(jamb);for(const s of[-1,1]){const j=box(W/2-1.25,4.2,.12,sm);j.position.set(s*(1.25+(W/2-1.25)/2),2.1,D/2);g.add(j);}
  const slab=box(3,2.4,.4,'#7b7a76');slab.position.set(0,1.2,D/2+.35);g.add(slab);const dark=box(3,2,.2,'#0b0b0d');dark.position.set(0,3.2,D/2+.6);g.add(dark);
  // 버튼판 (오른쪽 벽 앞쪽)
  const pan=box(.08,1.6,.6,M('#2a2d33',{metalness:.5,roughness:.4}),.03);pan.position.set(W/2-.05,2.6,D/2-.7);g.add(pan);const btns=[];
  for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.04,16),glow('#ffe7a8',.3));b.rotation.z=Math.PI/2;b.position.set(W/2-.1,2.2+Math.floor(i/2)*.22,D/2-.85+(i%2)*.28);g.add(b);btns.push(b);}
  const bell=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.05,20),glow('#ff3b30',.6));bell.rotation.z=Math.PI/2;bell.position.set(W/2-.1,3.2,D/2-.7);g.add(bell);
  const no=plate(['승강기 번호','1234-567'],'#f4f1ea','#1b1b1b',.9,.5,70);no.position.set(W/2-.03,1.55,D/2-.7);no.rotation.y=-Math.PI/2;g.add(no);
  const disp=plate(['7'],'#101418','#ff8a3d',.5,.4,200);disp.position.set(0,4.75,D/2-.07);disp.rotation.y=Math.PI;g.add(disp);
  const pl=new THREE.PointLight('#f4fbff',7,16,1.3);pl.position.set(0,H-.4,0);g.add(pl);
  g.userData={W,H,D,dL,dR,bell,btns,light:lt,pl,disp,no};return g;};

P.lotto=()=>{const g=new THREE.Group();seedReset(92);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(20,24),tex(tiles([8,8],'#cfc6b6','#c2b8a6'),{roughness:.7}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wall=box(20,6,.2,'#e9c25a');wall.position.set(0,3,-4);g.add(wall);const stripe=box(16,.5,.22,'#d6453d');stripe.position.set(0,4.6,-3.98);g.add(stripe);
  const sign=plate(['로또 명당'],'#d6453d','#fff6d8',3.4,.9,150);sign.position.set(0,5.3,-3.88);g.add(sign);
  const cnt=box(7,1.3,1.2,'#8a5a3b',.06);cnt.position.set(0,.65,-1.6);g.add(cnt);const top=box(7.2,.08,1.4,'#efe6d8',.03);top.position.set(0,1.34,-1.6);g.add(top);
  // 추첨기: 투명 공 + 색 공
  const drum=new THREE.Mesh(new THREE.SphereGeometry(1.1,32,20),new THREE.MeshStandardMaterial({color:'#e8f6ff',transparent:true,opacity:.25,roughness:.05}));drum.position.set(-4.6,2.4,-2.6);g.add(drum);
  const stand=cyl(.2,.5,1.3,'#3a3f47',12);stand.position.set(-4.6,.65,-2.6);g.add(stand);const balls=new THREE.Group();balls.position.copy(drum.position);g.add(balls);
  const cols=['#f2c14e','#3e8ed0','#e0533d','#8a8f98','#43b05c'];for(let i=0;i<22;i++){const b=ball(.16,M(cols[i%5],{roughness:.3}),12);b.userData.p=[rnd()*6,rnd()*6,rnd()*6];balls.add(b);}
  // 용지 꽂이, 벽 포스터
  for(let i=0;i<5;i++){const s=box(.5,.02,.7,'#fbfbf7');s.position.set(1.4+i*.6,1.4,-1.5);s.rotation.y=rnd()*.3;g.add(s);}
  const pos=plate(['1등','당첨'],'#ffffff','#d6453d',1.4,1.4,150);pos.position.set(4.6,3.2,-3.88);g.add(pos);
  const pl=new THREE.PointLight('#fff1d6',6,24,1.2);pl.position.set(0,5.5,-1);g.add(pl);
  g.userData={drum,balls,counter:cnt};return g;};
P.cash=(n=10)=>{const g=new THREE.Group();const bill=M('#d8c58a',{roughness:.8});const band=M('#7a5a2b');
  for(let i=0;i<n;i++){const s=new THREE.Group();const b=box(.9,.35,.45,bill,.02);s.add(b);const bd=box(.22,.36,.46,band);s.add(bd);s.position.set((i%5-2)*.95,.18+Math.floor(i/5)%4*.36,Math.floor(i/20)*.5);g.add(s);}return g;};

P.beach=()=>{const g=new THREE.Group();seedReset(93);
  const sand=new THREE.Mesh(new THREE.PlaneGeometry(90,30),tex(ctex(512,512,(x,w,h)=>{x.fillStyle='#e9d6a8';x.fillRect(0,0,w,h);for(let i=0;i<6000;i++){x.fillStyle=`rgba(${150+rnd()*60},${120+rnd()*50},70,.25)`;x.fillRect(rnd()*w,rnd()*h,2,2);}},[12,4]),{roughness:1}));
  sand.rotation.x=-Math.PI/2;sand.position.z=12;sand.receiveShadow=true;g.add(sand);
  const seaT=ctex(512,512,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1a5f8f');gr.addColorStop(1,'#2fa4c4');x.fillStyle=gr;x.fillRect(0,0,w,h);for(let i=0;i<300;i++){x.strokeStyle=`rgba(255,255,255,${rnd()*.25})`;x.lineWidth=2;x.beginPath();const y=rnd()*h,X=rnd()*w;x.moveTo(X,y);x.lineTo(X+20+rnd()*30,y);x.stroke();}},[6,6]);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(120,80,60,30),new THREE.MeshStandardMaterial({map:seaT,roughness:.45,metalness:.05}));sea.rotation.x=-Math.PI/2;sea.position.set(0,.05,-40);g.add(sea);
  // 이안류: 바다 쪽으로 빠지는 어두운 물길 + 거품 줄
  const rip=new THREE.Mesh(new THREE.PlaneGeometry(4,40),new THREE.MeshBasicMaterial({color:'#0b3350',transparent:true,opacity:.75}));rip.rotation.x=-Math.PI/2;rip.position.set(0,.09,-20);g.add(rip);
  const foam=[];for(let i=0;i<4;i++){const f=new THREE.Group();for(let j=0;j<14;j++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2+rnd()*3,.22),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.45}));m.rotation.x=-Math.PI/2;m.position.set(-30+j*4.4+rnd()*2,0,rnd()*.4);if(Math.abs(m.position.x)>2.2)f.add(m);}f.position.set(0,.1,-1-i*3);g.add(f);foam.push(f);}
  const flags=[];for(const x of[-8,8,-22]){const p=cyl(.05,.05,3,'#dddddd',8);p.position.set(x,1.5,4);g.add(p);const fl=box(1.1,.7,.03,'#e0332b');fl.position.set(x+.55,2.6,4);g.add(fl);flags.push(fl);}
  for(const [x,z,c] of [[-14,9,'#f25f5c'],[12,8,'#3e8ed0'],[22,11,'#f2c14e']]){const p=cyl(.06,.06,3.2,'#f4f1ea',8);p.position.set(x,1.6,z);g.add(p);const u=new THREE.Mesh(new THREE.ConeGeometry(1.8,.8,12),M(c));u.position.set(x,3.3,z);g.add(u);}
  const tower=new THREE.Group();tower.position.set(16,0,5);g.add(tower);for(const [x,z] of[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]){const l=cyl(.08,.08,3,'#f4f1ea',6);l.position.set(x,1.5,z);tower.add(l);}const cab=box(2,1.2,2,'#e0332b',.1);cab.position.y=3.6;tower.add(cab);
  g.userData={sea,rip,foam,flags,seaT};return g;};

P.office=()=>{const g=new THREE.Group();seedReset(94);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(16,12),tex(ctex(256,256,(x,w,h)=>{x.fillStyle='#6d7580';x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){x.fillStyle=`rgba(255,255,255,${rnd()*.06})`;x.fillRect(rnd()*w,rnd()*h,2,2);}},[4,4]),{roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wall=box(16,6,.2,'#e9e6df');wall.position.set(0,3,-4);g.add(wall);
  const city=ctex(512,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#9cc8ee');gr.addColorStop(1,'#dcecf8');x.fillStyle=gr;x.fillRect(0,0,w,h);for(let i=0;i<14;i++){const bh=60+rnd()*150;x.fillStyle=`hsl(210,12%,${55+rnd()*20}%)`;x.fillRect(i*38,h-bh,32,bh);}});
  const win=new THREE.Mesh(new THREE.PlaneGeometry(9,3.4),new THREE.MeshBasicMaterial({map:city}));win.position.set(1,3.4,-3.88);g.add(win);for(let i=0;i<4;i++){const m=box(.12,3.4,.1,'#cfd3d8');m.position.set(-3.5+i*3,3.4,-3.85);g.add(m);}
  const desk=box(5,.12,2.2,'#d8c3a5',.04);desk.position.set(0,1.5,-1.4);g.add(desk);for(const x of[-2.3,2.3]){const l=box(.12,1.5,2,'#8a8f98');l.position.set(x,.75,-1.4);g.add(l);}
  const mon=box(2.2,1.3,.08,'#1c1f24',.05);mon.position.set(0,2.55,-2.1);g.add(mon);const scr=new THREE.Mesh(new THREE.PlaneGeometry(2.05,1.15),new THREE.MeshBasicMaterial({map:ctex(256,128,(x,w,h)=>{x.fillStyle='#eaf2fb';x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle='#9fb3c8';x.fillRect(14,12+i*12,60+rnd()*160,5);}})}));scr.position.set(0,2.55,-2.05);g.add(scr);
  const st=box(.2,.6,.2,'#1c1f24');st.position.set(0,1.85,-2.1);g.add(st);const kb=box(1.6,.05,.5,'#eceff2',.02);kb.position.set(0,1.59,-1.1);g.add(kb);
  const chair=new THREE.Group();chair.position.set(0,0,.6);g.add(chair);const seat=box(1.6,.2,1.4,'#2f3540',.1);seat.position.y=1;chair.add(seat);const bk=box(1.6,1.6,.2,'#2f3540',.1);bk.position.set(0,1.9,.65);chair.add(bk);const ps=cyl(.08,.08,.9,'#555',8);ps.position.y=.5;chair.add(ps);
  const plant=P.tree?null:null;const pot=cyl(.4,.3,.7,'#c9a27e',12);pot.position.set(-5.5,.35,-3);g.add(pot);for(let i=0;i<6;i++){const lf=ball(.45,'#4fa35c',10);lf.position.set(-5.5+(rnd()-.5)*.8,1.1+rnd()*.8,-3+(rnd()-.5)*.6);g.add(lf);}
  const pl=new THREE.PointLight('#fff6e8',22,20,1.2);pl.position.set(0,5.5,1);g.add(pl);
  g.userData={desk,scr,chair};return g;};
P.cup=()=>{const g=new THREE.Group();const c=cyl(.22,.17,.6,M('#f4f1ea',{roughness:.6}),18);c.position.y=.3;g.add(c);const sl=cyl(.225,.2,.25,'#a0703f',18);sl.position.y=.3;g.add(sl);const lid=cyl(.24,.24,.06,'#ffffff',18);lid.position.y=.62;g.add(lid);return g;};

P.highway=()=>{const g=new THREE.Group();seedReset(95);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(14,200),tex(asphalt([2,30]),{roughness:.95}));road.rotation.x=-Math.PI/2;road.receiveShadow=true;g.add(road);
  for(const x of[-2.33,2.33]){for(let i=0;i<40;i++){const d=box(.15,.02,2.4,'#f4f4f0');d.position.set(x,.02,-95+i*5);g.add(d);}}
  for(const x of[-6.4,5.2]){const l=box(.18,.02,200,x>0?'#f4f4f0':'#f2c14e');l.position.set(x,.02,0);g.add(l);}
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(4,200),tex(asphalt([1,30]),{roughness:1,color:'#bbbbbb'}));sh.rotation.x=-Math.PI/2;sh.position.set(9,.005,0);g.add(sh);
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(40,200),M('#5f8a4a',{roughness:1}));grass.rotation.x=-Math.PI/2;grass.position.set(31,-.02,0);g.add(grass);const g2=grass.clone();g2.position.x=-27;g.add(g2);
  const gm=M('#cfd3d8',{metalness:.7,roughness:.3});const rail=box(.12,.35,200,gm);rail.position.set(11.2,.75,0);g.add(rail);for(let i=0;i<50;i++){const p=box(.12,.8,.12,gm);p.position.set(11.3,.4,-98+i*4);g.add(p);}
  const rail2=rail.clone();rail2.position.x=-7.2;g.add(rail2);
  for(let i=0;i<8;i++){const h=new THREE.Mesh(new THREE.SphereGeometry(10+rnd()*8,16,10),M('#4e7a42',{roughness:1}));h.position.set((rnd()<.5?-1:1)*(40+rnd()*20),-4,-60-rnd()*80);g.add(h);}
  const sign=box(4,1.6,.1,'#1f7a3d',.05);sign.position.set(9,5,-30);g.add(sign);const sp=cyl(.1,.1,5,'#8a8f98',8);sp.position.set(9,2.5,-30);g.add(sp);
  g.userData={};return g;};

P.kitchen=()=>{const g=new THREE.Group();seedReset(96);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(16,12),tex(wood([4,3],'#c49a6c','#b68a5c'),{roughness:.6}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(16,7),tex(tiles([10,4],'#f4f1ea','#ebe6dc'),{roughness:.4}));wall.position.set(0,3.5,-4);g.add(wall);
  const cab=box(9,1.6,1.4,'#7aa6a1',.06);cab.position.set(2,.8,-3.3);g.add(cab);const ct=box(9.2,.1,1.5,'#e9e4da',.03);ct.position.set(2,1.65,-3.3);g.add(ct);
  const up=box(9,1.4,.8,'#7aa6a1',.06);up.position.set(2,4.6,-3.6);g.add(up);const hood=box(1.8,.6,1,'#c9ced4',.05);hood.position.set(4,3.7,-3.5);g.add(hood);
  const stove=box(1.6,.06,1,'#2a2d33',.02);stove.position.set(4,1.72,-3.3);g.add(stove);
  const tbl=box(3.4,.14,2.2,'#d8b07e',.05);tbl.position.set(0,1.35,0);g.add(tbl);for(const[x,z]of[[-1.5,-.9],[1.5,-.9],[-1.5,.9],[1.5,.9]]){const l=box(.12,1.3,.12,'#a87e52');l.position.set(x,.65,z);g.add(l);}
  const fr=box(1.6,4.2,1.4,'#e9edf2',.1);fr.position.set(-5.4,2.1,-3.2);g.add(fr);
  const lamp=new THREE.Mesh(new THREE.ConeGeometry(.7,.6,20,1,true),M('#f2c14e',{side:THREE.DoubleSide}));lamp.position.set(0,5.2,0);g.add(lamp);const bulb=ball(.18,glow('#fff1c9',1),12);bulb.position.set(0,5.0,0);g.add(bulb);
  const pl=new THREE.PointLight('#ffe7c2',8,16,1.3);pl.position.set(0,4.8,.6);pl.castShadow=true;g.add(pl);const fill=new THREE.PointLight('#ffffff',3,14,1.4);fill.position.set(2,3.5,5);g.add(fill);
  g.userData={tbl,TY:1.42};return g;};
P.pot=()=>{const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.75,.7,.55,28,1,true),M('#e8b13a',{metalness:.25,roughness:.35,side:THREE.DoubleSide}));p.position.y=.28;g.add(p);
  const bt=cyl(.7,.7,.04,M('#e8b13a',{metalness:.25,roughness:.35}),28);bt.position.y=.02;g.add(bt);for(const s of[-1,1]){const h=box(.3,.06,.12,'#e8b13a');h.position.set(s*.88,.48,0);g.add(h);}
  const soup=new THREE.Mesh(new THREE.CircleGeometry(.72,28),M('#d9541e',{roughness:.3}));soup.rotation.x=-Math.PI/2;soup.position.y=.42;g.add(soup);
  const nd=new THREE.Group();for(let i=0;i<26;i++){const n=new THREE.Mesh(new THREE.TorusGeometry(.08+Math.random()*.08,.022,6,10),M('#f2d27a'));n.position.set((Math.random()-.5)*1,.44,(Math.random()-.5)*1);n.rotation.x=Math.PI/2;nd.add(n);}g.add(nd);
  g.userData={soup,nd};return g;};

P.gameroom=()=>{const g=new THREE.Group();seedReset(97);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,12),tex(wood([3,3],'#6b5a4c','#5e4f43'),{roughness:.7}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wall=box(14,6,.2,'#2f3446');wall.position.set(0,3,-4);g.add(wall);const wl=box(.2,6,12,'#2a2f40');wl.position.set(-7,3,2);g.add(wl);
  const desk=box(4.6,.12,1.8,'#1f2229',.04);desk.position.set(0,1.5,-2.6);g.add(desk);for(const x of[-2.1,2.1]){const l=box(.12,1.5,1.6,'#1f2229');l.position.set(x,.75,-2.6);g.add(l);}
  const scrT=ctex(256,160,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#6a3df5');gr.addColorStop(1,'#16c4f5');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#ffd166';for(let i=0;i<6;i++)x.fillRect(20+i*38,110-i*12,24,24);});
  for(const[x,ry]of[[-1.1,.2],[1.1,-.2]]){const m=box(2,1.2,.08,'#111'),s=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.1),new THREE.MeshBasicMaterial({map:scrT}));m.position.set(x,2.5,-3.2);m.rotation.y=ry;s.position.set(x,2.5,-3.15);s.rotation.y=ry;g.add(m,s);}
  const led=new THREE.Mesh(new THREE.BoxGeometry(4.6,.05,.05),glow('#b44dff',2));led.position.set(0,1.44,-1.7);g.add(led);
  const scrL=new THREE.PointLight('#7a6cff',6,8,1.5);scrL.position.set(0,2.5,-2);g.add(scrL);
  // 창문: 밖이 점점 밝아짐 (아침)
  const winM=new THREE.MeshBasicMaterial({color:'#1a2340'});const win=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.2),winM);win.position.set(4.4,3.4,-3.88);g.add(win);
  for(const[w,h,x,y]of[[2.8,.12,4.4,4.5],[2.8,.12,4.4,2.3],[.12,2.3,3.1,3.4],[.12,2.3,5.7,3.4],[.08,2.2,4.4,3.4]]){const f=box(w,h,.1,'#d8d8d8');f.position.set(x,y,-3.85);g.add(f);}
  const bed=box(3,.8,4.4,'#3a4a6b',.15);bed.position.set(-5,.4,0);g.add(bed);const pil=box(1.4,.3,.7,'#e8e8f0',.12);pil.position.set(-5,.95,-1.6);g.add(pil);
  const chair=new THREE.Group();chair.position.set(0,0,-.8);g.add(chair);const seat=box(1.6,.2,1.4,'#c0392b',.1);seat.position.y=1;chair.add(seat);const bk=box(1.6,2,.2,'#c0392b',.1);bk.position.set(0,2.1,.65);chair.add(bk);
  const pl=new THREE.PointLight('#ffffff',3,14,1.4);pl.position.set(0,5,2);g.add(pl);
  g.userData={winM,chair,scrL,pl};return g;};

P.cabin=()=>{const g=new THREE.Group();seedReset(98);const R=2.6,L=30;
  const hull=new THREE.Mesh(new THREE.CylinderGeometry(R,R,L,40,1,true,0,Math.PI*2),M('#e9ecef',{side:THREE.BackSide,roughness:.7}));hull.rotation.x=Math.PI/2;hull.position.y=R-.6;g.add(hull);
  const fl=box(4.6,.1,L,'#5b6b8a');fl.position.y=0;g.add(fl);const aisle=box(.7,.11,L,'#3e4a63');g.add(aisle);
  const seats=[];for(let r=0;r<9;r++)for(const x of[-1.6,-.95,.95,1.6]){const s=new THREE.Group();const sb=box(.6,.18,.6,'#2c3e66',.08);sb.position.y=.65;s.add(sb);const bk=box(.6,1.1,.16,'#2c3e66',.08);bk.position.set(0,1.25,.32);s.add(bk);const hd=box(.6,.22,.18,'#f4f1ea',.05);hd.position.set(0,1.75,.33);s.add(hd);
    s.position.set(x,0,-10+r*2.2);g.add(s);seats.push(s);}
  const bins=[-1,1].map(sd=>{const b=box(1.2,.6,L,'#f4f6f8',.1);b.position.set(sd*1.7,3.1,0);g.add(b);return b;});
  const lt=new THREE.Mesh(new THREE.BoxGeometry(.4,.04,L),glow('#eaf4ff',1));lt.position.set(0,3.95,0);g.add(lt);
  // 비상문 (오른쪽 벽, z=8)
  const door=new THREE.Group();door.position.set(2.15,1.6,8);g.add(door);const dp=box(.15,2.4,1.3,'#dfe3e8',.08);door.add(dp);const dw=new THREE.Mesh(new THREE.CircleGeometry(.22,20),new THREE.MeshBasicMaterial({color:'#9fd0ff'}));dw.position.set(-.08,.5,0);dw.rotation.y=-Math.PI/2;door.add(dw);
  const hd=box(.12,.12,.7,'#d6453d',.03);hd.position.set(-.12,-.1,0);door.add(hd);const ex=plate(['EXIT'],'#1f9d55','#ffffff',.8,.3,140);ex.position.set(-.1,1.45,0);ex.rotation.y=-Math.PI/2;door.add(ex);
  const wins=[];for(let r=0;r<12;r++)for(const sd of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.35,.5),new THREE.MeshBasicMaterial({color:'#bfe3ff'}));w.position.set(sd*2.42,1.9,-11+r*2);w.rotation.y=-sd*Math.PI/2;if(!(sd>0&&Math.abs(w.position.z-8)<1.2)){g.add(w);wins.push(w);}}
  const pl=new THREE.PointLight('#f4f8ff',8,30,1.2);pl.position.set(0,3.6,4);g.add(pl);
  g.userData={door,handle:hd,seats,R};return g;};
P.plane=()=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(1,8,8,16),M('#f4f6f8',{roughness:.4}));b.rotation.x=Math.PI/2;g.add(b);
  const w=box(11,.15,2,'#dfe3e8',.05);w.position.set(0,-.2,.3);g.add(w);const t=box(.15,2.2,1.6,'#3e8ed0',.05);t.position.set(0,1.2,4.4);g.add(t);const ts=box(3.6,.12,1,'#dfe3e8',.05);ts.position.set(0,.2,4.4);g.add(ts);
  for(let i=0;i<10;i++)for(const s of[-1,1]){const wi=new THREE.Mesh(new THREE.CircleGeometry(.12,10),new THREE.MeshBasicMaterial({color:'#2a3440'}));wi.position.set(s*1.0,.25,-3.6+i*.8);wi.rotation.y=s*Math.PI/2;g.add(wi);}return g;};

P.mountain=()=>{const g=new THREE.Group();seedReset(99);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(120,120,40,40),M('#5b7d4a',{roughness:1,flatShading:true}));gr.rotation.x=-Math.PI/2;const pa=gr.geometry.attributes.position;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i);const r=Math.hypot(x,y);pa.setZ(i,(r>10?Math.min(14,(r-10)*.25):0)+Math.sin(x*.3)*Math.cos(y*.27)*.6);}gr.geometry.computeVertexNormals();g.add(gr);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(2.2,30),M('#a88a63',{roughness:1}));path.rotation.x=-Math.PI/2;path.position.set(0,.03,4);g.add(path);
  // 큰 나무 한 그루 (벼락 맞는 나무)
  const big=P.tree(1.9,['#2f6b3a','#3b7d45','#28592f']);big.position.set(-2.6,0,-2);g.add(big);
  for(let i=0;i<22;i++){const t=P.tree(.8+rnd()*.6,['#2f6b3a','#3b7d45','#28592f']);const a=rnd()*Math.PI*2,r=14+rnd()*20;t.position.set(Math.cos(a)*r,0,Math.sin(a)*r-6);g.add(t);}
  const rocks=[];for(const[x,z,s]of[[5,-3,1.4],[6.5,-1,.8],[-7,3,1]]){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),M('#8a8a86',{roughness:1,flatShading:true}));r.position.set(x,s*.6,z);g.add(r);rocks.push(r);}
  const pud=new THREE.Mesh(new THREE.CircleGeometry(1.4,24),M('#4f6e86',{roughness:.1,metalness:.3}));pud.rotation.x=-Math.PI/2;pud.position.set(3,.04,4);g.add(pud);
  const hut=new THREE.Group();hut.position.set(9,0,8);g.add(hut);const hb=box(4,2.6,3.4,'#c9a27e',.06);hb.position.y=1.3;hut.add(hb);const rf=new THREE.Mesh(new THREE.ConeGeometry(3.4,1.6,4),M('#7a3b2e'));rf.position.y=3.4;rf.rotation.y=Math.PI/4;hut.add(rf);const hd=box(1,1.8,.1,'#6b4a33');hd.position.set(0,.9,-1.75);hut.add(hd);
  g.userData={big,rocks,pud,hut};return g;};
P.cloud=(n=6,col='#5d6470')=>{const g=new THREE.Group();for(let i=0;i<n;i++){const b=ball(2+Math.random()*1.5,M(col,{roughness:1}),12);b.position.set((i-n/2)*2.4,Math.random()*1.2,Math.random()*1.5);g.add(b);}return g;};

P.living=()=>{const g=new THREE.Group();seedReset(100);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(16,12),tex(wood([4,3],'#d2b48c','#c4a57d'),{roughness:.6}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
  const wall=box(16,6,.2,'#dfe8e4');wall.position.set(0,3,-4);g.add(wall);
  const sofa=new THREE.Group();sofa.position.set(0,0,-2.4);g.add(sofa);const sb=box(5,.8,1.8,'#6c8ebf',.2);sb.position.y=.6;sofa.add(sb);const sk=box(5,1.4,.5,'#6c8ebf',.2);sk.position.set(0,1.4,-.7);sofa.add(sk);for(const s of[-1,1]){const a=box(.5,1.1,1.8,'#5f7fae',.2);a.position.set(s*2.6,.9,0);sofa.add(a);}
  const cu=box(1,.8,.3,'#f2c14e',.15);cu.position.set(-1.6,1.4,-.4);cu.rotation.z=.2;sofa.add(cu);
  const tv=box(.12,1.9,3.4,'#111',.04);tv.position.set(-7.4,2.8,1);g.add(tv);const tvs=box(.5,1.2,3.8,'#8a6a4b',.05);tvs.position.set(-7.3,.6,1);g.add(tvs);
  const frame=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.1),new THREE.MeshBasicMaterial({map:ctex(256,180,(x,w,h)=>{x.fillStyle='#f6d6a8';x.fillRect(0,0,w,h);x.fillStyle='#f2a65a';x.beginPath();x.arc(128,80,40,0,7);x.fill();x.fillStyle='#7ab87a';x.fillRect(0,130,w,50);})}));frame.position.set(-3.4,3.6,-3.88);g.add(frame);
  const lamp=cyl(.06,.06,3.4,'#333',8);lamp.position.set(3.4,1.7,-3);g.add(lamp);const sh=new THREE.Mesh(new THREE.ConeGeometry(.6,.7,16,1,true),M('#fff3d6',{side:THREE.DoubleSide}));sh.position.set(3.4,3.5,-3);g.add(sh);
  const pl=new THREE.PointLight('#fff1d6',9,16,1.3);pl.position.set(1,4.5,0);g.add(pl);
  g.userData={sofa};return g;};
P.bubble=(txt,me=false)=>{const t=ctex(512,200,(x,w,h)=>{x.fillStyle=me?'#ffe14d':'#ffffff';const r=40;x.beginPath();x.moveTo(r,0);x.lineTo(w-r,0);x.quadraticCurveTo(w,0,w,r);x.lineTo(w,h-r);x.quadraticCurveTo(w,h,w-r,h);x.lineTo(r,h);x.quadraticCurveTo(0,h,0,h-r);x.lineTo(0,r);x.quadraticCurveTo(0,0,r,0);x.fill();
  x.fillStyle='#1b1b1b';x.font='700 56px P, sans-serif';x.textBaseline='middle';const ls=txt.split('\n');ls.forEach((l,i)=>x.fillText(l,30,h/2+(i-(ls.length-1)/2)*64,w-60));});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,200/512),new THREE.MeshBasicMaterial({map:t,transparent:true}));return m;};

function seedReset(s){for(let i=0;i<s;i++)rnd();}
return P;}
