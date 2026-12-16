// 시안 A (v6, engine v2): 키가 100m가 되면 최강일까? 7장면
import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,hemi,M,SMat,setTime,indoor,scene,bloom}=c;
const sky=(col,fn,ff)=>{if(col==='day'){setTime('day',[0,0,0]);scene.fog=new THREE.Fog('#cfe0f2',fn||120,ff||420);}else{indoor(col);}bloom.strength=.15;};const K=kit(c);
// 거인(당신): 단순한 사람 모양. 키 20 (= 100m)
function giant(){const g=makeCat();g.scale.setScalar(12);return g;}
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
const BAL=reg(new THREE.Group());BAL.add(K.indoor('#e9c46a','#f4f1de'));
const beam=box(8,.25,.6,'#6c757d');beam.position.y=3;const post=cyl(.3,.6,3,'#495057');post.position.y=1.5;BAL.add(beam,post);
const wBlock=box(2,1.6,1.6,'#e63946');const bBone=new THREE.Group();{const sh=cyl(.18,.18,1.8,'#fbf8ef',14);sh.rotation.z=Math.PI/2;const e1=ball(.32,'#fbf8ef');e1.position.x=-.9;const e2=ball(.32,'#fbf8ef');e2.position.x=.9;bBone.add(sh,e1,e2);}
BAL.add(wBlock,bBone);
// 바다 + 화물선
const SEA=reg(new THREE.Group());const sea=box(400,.4,400,'#2a78d6');sea.position.y=-.2;SEA.add(sea);
const ship=new THREE.Group();{const h=box(46,4,8,'#1d3557');h.position.y=1;const d=box(46,.4,8,'#e63946');d.position.y=3.2;ship.add(h,d);for(let i=0;i<10;i++){const ct=box(3.6,2.2,7,['#ffb703','#fb8500','#219ebc','#8ecae6'][i%4]);ct.position.set(-18+i*4,4.4,0);ship.add(ct);}const br=box(4,6,7.5,'#f8f9fa');br.position.set(20,6,0);ship.add(br);}
ship.position.set(8,0,-14);SEA.add(ship);const G2=giant();SEA.add(G2);
// 뼈
const BONE=reg(new THREE.Group());
const skin=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.3,8,32),new THREE.MeshStandardMaterial({color:'#3d5a80',transparent:true,opacity:.25}));skin.position.y=4;
const bone=cyl(.35,.35,7.4,'#fbf8ef',20);bone.position.y=4;const k1=ball(.6,'#fbf8ef');k1.position.y=7.7;const k2=ball(.6,'#fbf8ef');k2.position.y=.3;BONE.add(skin,bone,k1,k2);
const cracks=[];for(let i=0;i<5;i++){const cr=box(.5,.07,.72,'#d00000');cr.position.set(0,3+i*.45,0);cr.rotation.z=(i%2?.5:-.5);cr.visible=false;BONE.add(cr);cracks.push(cr);}
const ppl=[];for(let i=0;i<60;i++){const p=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.22,4,8),SMat(['#ef476f','#3a86ff','#ffbe0b','#06d6a0'][i%4]));const h=ball(.1,'#f1c27d',8);h.position.y=.27;p.add(b,h);
 p.position.set(((i%6)-2.5)*.3,8.4+Math.floor(i/6)*.42,((Math.floor(i/3)%2)-.5)*.3);p.userData.y=p.position.y;BONE.add(p);ppl.push(p);}
// 개미
const ANT=reg(new THREE.Group());ANT.add(K.ground('#a3b18a',60));
const ant=new THREE.Group();{const b='#3b2a20';const a1=ball(.45,b);a1.scale.set(1,.85,1.3);a1.position.set(0,.9,-.9);const a2=ball(.28,b);a2.position.set(0,.9,0);const a3=ball(.36,b);a3.position.set(0,1.05,.55);
 for(const x of[-.12,.12]){const e=basic(new THREE.SphereGeometry(.06,8,6),'#ffffff');e.position.set(x,1.15,.85);ant.add(e);const an=cyl(.03,.03,.7,b,6);an.position.set(x*2,1.6,.75);an.rotation.x=-.5;an.rotation.z=x>0?-.3:.3;ant.add(an);}
 const legs=[];for(let i=0;i<3;i++)for(const s of[-1,1]){const l=cyl(.04,.04,1.1,b,6);l.position.set(s*.45,.45,-.25+i*.25);l.rotation.z=s*.7;ant.add(l);legs.push(l);}
 const arm1=cyl(.05,.05,1.1,b,6);arm1.position.set(-.25,1.5,.6);arm1.rotation.z=.25;const arm2=arm1.clone();arm2.position.x=.25;arm2.rotation.z=-.25;ant.add(a1,a2,a3,arm1,arm2);ant.userData.legs=legs;}
const cracker=box(2.6,.45,2.6,'#e9c46a');for(let i=0;i<9;i++){const h=basic(new THREE.CylinderGeometry(.08,.08,.05,8),'#b5838d');h.position.set((i%3-1)*.7,.24,(Math.floor(i/3)-1)*.7);cracker.add(h);}
ANT.add(ant,cracker);
function city(){only(CITY);G.visible=true;sky('day',120,420);hemi.intensity=1.5;G.position.set(0,0,0);G.rotation.set(0,0,0);G.scale.setScalar(12);pose(G,{});dust.forEach(d=>d.visible=false);}
function drive(t){cars.forEach(o=>{o.position.z+=0;o.position.z=((o.userData.v*t+o.userData.z0)%360+360)%360-180;});}
cars.forEach(o=>o.userData.z0=o.position.z+180);
const sh=(t,a)=>Math.sin(t*45)*a;
return [
 // 1 키가 100미터가 되면, 세상에서 제일 센 사람이 될까요? (발밑에 장난감 같은 차들)
 (t,d)=>{city();drive(t);G.position.set(0,0,-10);pose(G,{armsUp:.3+.2*Math.sin(t*3)});camAt([lerp(10,8,t/d),2,lerp(30,26,t/d)],[0,lerp(12,14,t/d),-10]);},
 // 2 롯데타워도 겨우 다섯 배. 그런데 무릎이 후들거려요. (타워 옆 → 무릎 덜덜)
 (t,d)=>{city();drive(t);const h=d*.5;
  if(t<h){G.position.set(-12,0,-26);G.rotation.y=.4;pose(G,{armsUp:.35+.25*Math.abs(Math.sin(t*4))});camAt([30,lerp(14,22,t/h),70],[-18,lerp(16,28,t/h),-28]);}
  else{const tt=t-h;const k=clamp(tt/.6);const u=G.userData;G.position.set(0,Math.abs(sh(tt*.8,.4*k)),0);pose(G,{shock:k>.5?1:0,squat:.3*k});u.lL.rotation.x=sh(tt,.25*k);u.lR.rotation.x=sh(tt+1,.25*k);u.lL.rotation.z=sh(tt*1.3,.12*k);camAt([14,5,34],[0,5,0]);}},
 // 3 어깨도, 배 두께도 60배씩 커져서 몸무게는 21만 배거든요. (세 방향으로 부풀기 → 화물선 옆)
 (t,d)=>{const h=d*.55;
  if(t<h){city();G.position.set(0,0,0);const q=h/3;const a=ease(t/q),b=ease((t-q)/q),c2=ease((t-2*q)/q);G.scale.set(lerp(4,12,b),lerp(4,12,a),lerp(4,12,c2));pose(G,{armsUp:.4});camAt([22,14,44],[0,9,0]);}
  else{const tt=t-h;only(SEA);sky('day',120,420);G2.position.set(-6,-2,8);G2.rotation.y=.3;pose(G2,{wave:tt*6});camAt([lerp(30,26,tt/(d-h)),14,72],[4,8,-6]);}},
 // 4 그런데 뼈 굵기는 3,600배밖에 안 늘어요. (저울이 쾅)
 (t,d)=>{only(BAL);sky('#f4f1de');hemi.intensity=1.6;const k=ease(t/.7);const ang=lerp(0,-.42,k);beam.rotation.z=ang;
  wBlock.position.set(-3.5*Math.cos(ang),3+.95-3.5*Math.sin(-ang)*1,0);bBone.position.set(3.5*Math.cos(ang),3.45+3.5*Math.sin(-ang),0);bBone.rotation.z=Math.sin(t*4)*.1;
  camAt([0,3.6,16],[0,3,0]);},
 // 5 뼈 입장에선 어른 60명을 업고 선 셈이에요. (사람이 쌓이고 금이 감)
 (t,d)=>{only(BONE);sky('#1d3557');hemi.intensity=1.4;const n=Math.floor(clamp(t/(d*.7))*60);ppl.forEach((p,i)=>{p.visible=i<n;p.position.y=p.userData.y-.4;});
  cracks.forEach((c,i)=>c.visible=n>30+i*6);const s2=n>40?sh(t,.05):0;camAt([7+s2,8,19],[0,7.5,0]);},
 // 6 우지끈! 최강은커녕, 서 있지도 못합니다. (한강 둔치에 털썩)
 (t,d)=>{city();drive(t);const k=ease(t/.8);G.position.set(0,lerp(0,-4,k),-96);G.rotation.x=lerp(0,-.25,k);pose(G,{shock:1,squat:k,armsUp:.6});
  dust.forEach((p,i)=>{p.visible=t>.7;const a=i/dust.length*Math.PI*2,q=Math.max(0,t-.7);p.position.set(Math.cos(a)*(6+q*14),1+q*2,-96+Math.sin(a)*(6+q*14));p.scale.setScalar(1+q);});
  const s2=t>.7&&t<1.6?sh(t,.6):0;camAt([20+s2,20+s2,-66],[0,6,-96]);},
 // 7 "…그냥 원래 키로 돌려주세요." 뿅! 원래 크기로 돌아와 인도에 선 고양이
 (t,d)=>{city();drive(t);const k=ease(t/.35);G.position.set(9,0,2);G.rotation.set(0,.78,0);G.scale.setScalar(lerp(12,1.2,k));pose(G,{shock:t<.9?1:0,armR:t>1.1?2.5:null});
  camAt([lerp(40,13.5,k),lerp(20,2.2,k),lerp(50,8,k)],[9,lerp(10,1.2,k),2]);},
];}
