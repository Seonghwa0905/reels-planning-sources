// 시안 A (v3): 내가 100미터가 된다면 — '당신' 시점, 캐릭터 없음
import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,reg,only,sky,hemi,M,SMat}=c;const K=kit(c);
// 거인(당신): 단순한 사람 모양. 키 20 (= 100m)
function giant(){const g=new THREE.Group();const S=(geo,col)=>{const m=new THREE.Mesh(geo,SMat(col));m.castShadow=true;return m;};
 const legs=[];for(const x of[-1.2,1.2]){const l=new THREE.Group();const th=S(new THREE.CapsuleGeometry(1,4.4,6,12),'#3d5a80');th.position.y=-2.6;const sh=S(new THREE.CapsuleGeometry(1.15,.8,6,12),'#f1f1f1');sh.scale.set(1,.6,1.6);sh.position.set(0,-5.6,.5);l.add(th,sh);l.position.set(x,9,0);g.add(l);legs.push(l);}
 const body=S(new THREE.CapsuleGeometry(2.4,4,8,16),'#ef476f');body.position.y=12;const head=S(new THREE.SphereGeometry(1.9,24,18),'#f1c27d');head.position.y=17.4;
 const hair=S(new THREE.SphereGeometry(2,24,18,0,Math.PI*2,0,Math.PI/2),'#3b2a20');hair.position.y=17.6;
 const arms=[];for(const x of[-3,3]){const a=new THREE.Group();const m=S(new THREE.CapsuleGeometry(.8,4.4,6,12),'#ef476f');m.position.y=-2.8;const hd=S(new THREE.SphereGeometry(.85,14,10),'#f1c27d');hd.position.y=-5.6;a.add(m,hd);a.position.set(x,14.2,0);a.rotation.z=x<0?-.15:.15;g.add(a);arms.push(a);}
 for(const x of[-.7,.7]){const e=basic(new THREE.SphereGeometry(.16,10,8),'#111');e.position.set(x,17.6,1.8);g.add(e);}
 g.add(body,head,hair);g.userData={legs,arms,body,head};return g;}
// 도시
const CITY=reg(new THREE.Group());const gr=K.ground('#9ad08a',400);CITY.add(gr);
const road=box(14,.05,400,'#4a4e57');road.position.y=.03;CITY.add(road);for(let i=0;i<40;i++){const s=box(.3,.06,3,'#f8f9fa');s.position.set(0,.04,i*10-200);CITY.add(s);}
const cars=[];const cc=['#ffbe0b','#3a86ff','#ef476f','#ffffff','#8338ec'];for(let i=0;i<40;i++){const cg=new THREE.Group();const b=box(.9,.35,1.8,cc[i%5]);b.position.y=.25;const t=box(.8,.3,.9,'#dff3ff');t.position.y=.55;cg.add(b,t);cg.position.set((i%4-1.5)*2.6,0,i*9-180);cg.userData.v=(i%4<2?1:-1)*(6+i%3*2);CITY.add(cg);cars.push(cg);}
const blds=[];for(let i=0;i<120;i++){const h=2+Math.random()*9;const b=box(5,h,5,['#cfd8e3','#b8c4d6','#e2e8f0','#a9b8cc','#8ecae6'][i%5]);const side=i%2?1:-1;b.position.set(side*(12+Math.random()*60),h/2,i*3.3-200);CITY.add(b);}
const lotte=new THREE.Group();{const t=cyl(2.4,9,90,'#cfe3f3',4);t.position.y=45;const tip=cyl(.2,2.4,10,'#e9f5ff',4);tip.position.y=95;lotte.add(t,tip);}lotte.position.set(-28,0,-30);CITY.add(lotte);
const G=giant();CITY.add(G);
const river=box(400,.1,40,'#3a86ff');river.position.set(0,.05,-120);CITY.add(river);
const dust=[];for(let i=0;i<16;i++){const d=ball(.7,'#e9e3dc',8);d.castShadow=false;dust.push(d);CITY.add(d);}
// 저울
const SC=reg(new THREE.Group());SC.add(K.indoor('#e9c46a','#f4f1de'));
const base=box(3.4,.6,2.4,'#adb5bd');base.position.y=.3;const plate=box(3,.15,2.2,'#dee2e6');plate.position.y=.68;const dial=cyl(.7,.7,.15,'#ffffff',24);dial.rotation.x=Math.PI/2;dial.position.set(0,.35,1.25);
const needle=box(.08,.55,.04,'#e63946');needle.position.set(0,.35,1.34);SC.add(base,plate,dial,needle);
const shoe=new THREE.Mesh(new THREE.CapsuleGeometry(1,1.6,6,12),SMat('#f1f1f1'));shoe.rotation.x=Math.PI/2;shoe.scale.set(.45,.4,.3);SC.add(shoe);
const bits=[];for(let i=0;i<14;i++){const b=box(.3,.15,.3,i%2?'#adb5bd':'#dee2e6');bits.push(b);SC.add(b);}
// 바다 + 화물선
const SEA=reg(new THREE.Group());const sea=box(400,.4,400,'#2a78d6');sea.position.y=-.2;SEA.add(sea);
const ship=new THREE.Group();{const h=box(46,4,8,'#1d3557');h.position.y=1;const d=box(46,.4,8,'#e63946');d.position.y=3.2;ship.add(h,d);for(let i=0;i<10;i++){const ct=box(3.6,2.2,7,['#ffb703','#fb8500','#219ebc','#8ecae6'][i%4]);ct.position.set(-18+i*4,4.4,0);ship.add(ct);}const br=box(4,6,7.5,'#f8f9fa');br.position.set(20,6,0);ship.add(br);}
ship.position.set(8,0,-14);SEA.add(ship);const G2=giant();SEA.add(G2);
// 뼈
const BONE=reg(new THREE.Group());
const skin=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.3,8,32),new THREE.MeshStandardMaterial({color:'#3d5a80',transparent:true,opacity:.25}));skin.position.y=4;
const bone=cyl(.35,.35,7.4,'#fbf8ef',20);bone.position.y=4;const k1=ball(.6,'#fbf8ef');k1.position.y=7.7;const k2=ball(.6,'#fbf8ef');k2.position.y=.3;BONE.add(skin,bone,k1,k2);
const cracks=[];for(let i=0;i<5;i++){const cr=box(.5,.07,.72,'#d00000');cr.position.set(0,3+i*.45,0);cr.rotation.z=(i%2?.5:-.5);cr.visible=false;BONE.add(cr);cracks.push(cr);}
const wt=box(3.6,1.2,3.6,'#495057');BONE.add(wt);
// 개미
const ANT=reg(new THREE.Group());ANT.add(K.ground('#a3b18a',60));
const ant=new THREE.Group();{const b='#3b2a20';const a1=ball(.45,b);a1.scale.set(1,.85,1.3);a1.position.set(0,.9,-.9);const a2=ball(.28,b);a2.position.set(0,.9,0);const a3=ball(.36,b);a3.position.set(0,1.05,.55);
 for(const x of[-.12,.12]){const e=basic(new THREE.SphereGeometry(.06,8,6),'#ffffff');e.position.set(x,1.15,.85);ant.add(e);const an=cyl(.03,.03,.7,b,6);an.position.set(x*2,1.6,.75);an.rotation.x=-.5;an.rotation.z=x>0?-.3:.3;ant.add(an);}
 const legs=[];for(let i=0;i<3;i++)for(const s of[-1,1]){const l=cyl(.04,.04,1.1,b,6);l.position.set(s*.45,.45,-.25+i*.25);l.rotation.z=s*.7;ant.add(l);legs.push(l);}
 const arm1=cyl(.05,.05,1.1,b,6);arm1.position.set(-.25,1.5,.6);arm1.rotation.z=.25;const arm2=arm1.clone();arm2.position.x=.25;arm2.rotation.z=-.25;ant.add(a1,a2,a3,arm1,arm2);ant.userData.legs=legs;}
const cracker=box(2.6,.45,2.6,'#e9c46a');for(let i=0;i<9;i++){const h=basic(new THREE.CylinderGeometry(.08,.08,.05,8),'#b5838d');h.position.set((i%3-1)*.7,.24,(Math.floor(i/3)-1)*.7);cracker.add(h);}
ANT.add(ant,cracker);
function city(){only(CITY);G.visible=true;sky('#9fd3f7',120,420);hemi.intensity=1.5;G.position.set(0,0,0);G.rotation.set(0,0,0);G.userData.legs.forEach(l=>l.rotation.set(0,0,0));dust.forEach(d=>d.visible=false);}
function drive(t){cars.forEach(o=>{o.position.z+=0;o.position.z=((o.userData.v*t+o.userData.z0)%360+360)%360-180;});}
cars.forEach(o=>o.userData.z0=o.position.z+180);
const sh=(t,a)=>Math.sin(t*45)*a;
return [
 // 1 1인칭: 발밑에 장난감 같은 차들
 (t,d)=>{city();drive(t);G.visible=false;camAt([0,lerp(18,19,t/d),3],[0,0,lerp(-14,-16,t/d)]);},
 // 2 롯데타워 옆에 선 거인
 (t,d)=>{city();drive(t);G.position.set(-12,0,-26);G.rotation.y=.4;camAt([30,lerp(14,22,t/d),60],[-18,lerp(18,30,t/d),-28]);},
 // 3 무릎이 후들
 (t,d)=>{city();drive(t);const k=clamp(t/1.2);G.userData.legs.forEach((l,i)=>{l.rotation.x=sh(t+i,.06*k);l.rotation.z=sh(t*1.3+i,.05*k);});G.position.y=sh(t*.8,.15*k);
  camAt([8,6,14],[0,5,0]);},
 // 4 저울이 터짐
 (t,d)=>{only(SC);sky('#f4f1de');hemi.intensity=1.6;const boom=t>1.0;shoe.position.set(0,lerp(4,.95,ease(t/.9)),0);needle.rotation.z=-t*9;plate.visible=base.visible=!boom;
  bits.forEach((b,i)=>{b.visible=boom;const a=i/bits.length*Math.PI*2,q=Math.max(0,t-1);b.position.set(Math.cos(a)*q*4,.4+q*3-q*q*4,Math.sin(a)*q*4);b.rotation.set(q*6,q*4,0);});
  camAt([0,2.6,6],[0,1,0]);},
 // 5 거인 옆 화물선
 (t,d)=>{only(SEA);sky('#9fd3f7',120,420);G2.position.set(-14,-2,6);G2.rotation.y=.3;G2.userData.arms[1].rotation.z=2.4+Math.sin(t*6)*.2;camAt([lerp(46,40,t/d),16,60],[2,8,-6]);},
 // 6 뼈에 금이 감
 (t,d)=>{only(BONE);sky('#1d3557');hemi.intensity=1.4;wt.position.set(0,lerp(10,8.6,ease(t)),0);cracks.forEach((c,i)=>c.visible=t>.8+i*.25);const s=t>.8?sh(t,.05):0;camAt([6+s,5,9],[0,4.5,0]);},
 // 7 한강 둔치에 털썩 주저앉음
 (t,d)=>{city();drive(t);const k=ease(t/.8);G.position.set(0,lerp(0,-7,k),-96);G.rotation.x=lerp(0,-.35,k);G.userData.legs.forEach(l=>l.rotation.x=lerp(0,-1.4,k));
  dust.forEach((p,i)=>{p.visible=t>.7;const a=i/dust.length*Math.PI*2,q=Math.max(0,t-.7);p.position.set(Math.cos(a)*(6+q*14),1+q*2,-96+Math.sin(a)*(6+q*14));p.scale.setScalar(1+q);});
  const s=t>.7&&t<1.6?sh(t,.6):0;camAt([30+s,14+s,-50],[0,6,-96]);},
 // 8 진짜 최강자는 개미
 (t,d)=>{only(ANT);sky('#bde0fe');hemi.intensity=1.6;const up=ease(t/.8);cracker.position.set(0,lerp(.25,2.05,up),.55);cracker.rotation.z=Math.sin(t*4)*.05;ant.position.y=Math.abs(Math.sin(t*5))*.08*up;
  ant.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*10+i)*.2);ant.rotation.y=Math.sin(t*1.5)*.25;camAt([lerp(4.2,3.8,t/d),1.1,lerp(4.4,4,t/d)],[0,1.4,0]);},
];}
