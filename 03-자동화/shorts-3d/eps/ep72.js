// 영하 10도 철봉에 혀 (겨울 놀이터). 과격한 끝: 밤티가 확 당기자 철봉이 통째로 뽑혀 같이 날아감
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,ball,cyl,rnd,M,glow}=c;
const PG=reg(PL.playground());const rod=PG.userData.bar;const BAR=rod.parent;const bench=PG.userData.bench;
const cat=makeCat();PG.add(cat);
const snow=PL.snow(220,26);PG.add(snow);
const tongue=new THREE.Mesh(new THREE.CapsuleGeometry(.07,1,6,10),M('#ff6f8f',{roughness:.35}));tongue.scale.set(1,1,.55);PG.add(tongue);
const frost=new THREE.Group();PG.add(frost);for(let i=0;i<26;i++){const f=new THREE.Mesh(new THREE.OctahedronGeometry(.03+rnd()*.04),new THREE.MeshStandardMaterial({color:'#e8f6ff',emissive:'#bfe6ff',emissiveIntensity:.8,roughness:.2}));f.userData={a:rnd()*6.28,r:rnd(),y:rnd()};frost.add(f);}
const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.02,8,32),glow('#7fd3ff',3));PG.add(ring);
const hand=PL.hand('#c0392b');hand.scale.setScalar(.45);PG.add(hand);
const cup=cyl(.16,.12,.36,M('#ffffff',{roughness:.3}),16);PG.add(cup);
const water=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,1,10),new THREE.MeshStandardMaterial({color:'#8fd3ff',transparent:true,opacity:.6,roughness:.05}));PG.add(water);
const burst=[];for(let i=0;i<50;i++){const b=ball(.06+rnd()*.12,'#ffffff',8);b.userData={vx:(rnd()-.5)*7,vy:2+rnd()*6,vz:(rnd()-.5)*6};PG.add(b);burst.push(b);}
const heart=PL.sprite('♥','#ff5c8a',.5);PG.add(heart);
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
const S=1.15;const MY=(.71+.25)*S,MZ=.55*S; // 입 위치 (고양이 기준)
function lick(from,to){const d=new THREE.Vector3().subVectors(to,from);const L=d.length();tongue.visible=true;tongue.position.copy(from).addScaledVector(d,.5);
 tongue.scale.set(1,Math.max(.05,L/1.14),.55);tongue.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());}
function base(){only(PG);setTime('day',[0,0,0]);bloom.strength=.25;tongue.visible=frost.visible=ring.visible=hand.visible=cup.visible=water.visible=heart.visible=false;burst.forEach(b=>b.visible=false);
 BAR.position.set(0,0,0);BAR.rotation.set(0,0,0);cat.scale.setScalar(S);cat.rotation.set(0,0,0);cat.position.set(.2,0,-1.0);pose(cat,{});snow.visible=true;}
// 매달린 자세: 입이 철봉(높이 1.9)에 닿게
const ROD=new THREE.Vector3(.2,1.9,0);
function hang(t,sw=1){cat.position.set(.2,1.9-MY-.32,-.9);cat.rotation.set(Math.sin(t*2.2)*.08*sw,0,Math.sin(t*1.7)*.06*sw);pose(cat,{shock:1,armsUp:.4});
 const m=new THREE.Vector3(cat.position.x,cat.position.y+MY,cat.position.z+MZ);lick(m,ROD);}
const sideCam=(t,d,z0=2.6)=>camAt([lerp(3.0,2.6,t/d),1.6,lerp(z0,z0-.4,t/d)],[.2,1.5,.4],44);
return [
 // 1 놀이터, 밤티가 철봉 아래에서 올려다보며 혀를 날름
 (t,d)=>{base();snow.userData.tick(t);const k=ease(t/d);cat.position.set(.2,0,lerp(-2.8,-1.2,k));pose(cat,{walk:t*9});
   const m=new THREE.Vector3(.2,MY,cat.position.z+MZ);if(Math.sin(t*6)>.3)lick(m,m.clone().add(new THREE.Vector3(0,-.05,.18)));
   camAt([lerp(3.6,2.8,k),2.0,lerp(5.6,4.8,k)],[.2,1.3,-.8],46);},
 // 2 딱! 점프해서 핥는 순간 붙음 → 대롱대롱
 (t,d)=>{base();snow.userData.tick(t+3);const j=clamp(t/.45);
   if(j<1){cat.position.set(.2,Math.sin(j*Math.PI*.5)*(1.9-MY-.32),lerp(-1.2,-.9,j));pose(cat,{armsUp:1});}else hang(t,2);
   ring.visible=j>=1&&t<1.2;ring.position.copy(ROD);ring.rotation.y=Math.PI/2;ring.scale.setScalar(1+(t-.45)*5);
   const sh=shake(t,j>=1?Math.max(0,.12-(t-.45)*.15):0);camAt([2.6+sh[0],1.7+sh[1],3.6],[.2,1.5,-.4],46);},
 // 3 쇠가 열을 빼앗음: 철봉이 파랗게 빛나며 냉기, 카메라 철봉 따라 이동
 (t,d)=>{base();snow.userData.tick(t+6);hang(t);rod.material.emissive=new THREE.Color('#4fb7ff');rod.material.emissiveIntensity=.4+.4*Math.sin(t*6);bloom.strength=.45;
   camAt([lerp(-1.8,.9,t/d),2.2,2.8],[.2,1.8,-.3],40);},
 // 4 침이 얼어 접착제: 혀끝 클로즈업, 서리 결정이 자라남
 (t,d)=>{base();snow.userData.tick(t+9);hang(t,.4);rod.material.emissiveIntensity=0;frost.visible=true;const k=ease(t/d);
   frost.children.forEach(f=>{const u=f.userData;f.position.set(ROD.x+Math.cos(u.a)*.12*k*(1+u.r),ROD.y-.05+u.y*.12*k,ROD.z-.05+Math.sin(u.a)*.06*k);f.scale.setScalar(k*1.5);});
   camAt([lerp(2.2,1.9,k),2.1,lerp(2.8,2.5,k)],[.2,1.72,-.4],34);},
 // 5 나무 벤치는 핥아도 안 붙음 (벤치에서 혀 날름, 멀쩡)
 (t,d)=>{base();snow.userData.tick(t+12);const bp=bench.position;cat.position.set(-2.3,0,-.95);cat.rotation.set(0,-Math.PI/2,0);
   const lk=Math.sin(t*5)>0;pose(cat,{});const m=new THREE.Vector3(cat.position.x-MZ,MY,cat.position.z);if(lk)lick(m,m.clone().add(new THREE.Vector3(-.25,-.18,0)));
   camAt([lerp(-1.3,-1.5,t/d),1.5,lerp(3.6,3.2,t/d)],[-2.7,.95,-1.0],42);},
 // 6 나무는 천천히: 밤티 행복, 하트
 (t,d)=>{base();snow.userData.tick(t+15);cat.position.set(-2.3,0,-.95);cat.rotation.set(0,.3+Math.sin(t*3)*.1,0);pose(cat,{wave:t*8});
   heart.visible=true;heart.position.set(-2.3,2.3+Math.sin(t*3)*.1,-.9);heart.scale.setScalar(.45+Math.sin(t*8)*.05);
   camAt([lerp(-2.4,-2.5,t/d),1.6,lerp(3.8,3.4,t/d)],[-2.4,1.2,-1.0],44);},
 // 7 미지근한 물: 집사 손이 컵으로 물을 부음
 (t,d)=>{base();snow.userData.tick(t+18);hang(t,.3);const k=ease(t*1.5);cup.visible=hand.visible=true;
   cup.position.set(lerp(1.6,.55,k),2.35,-.15);cup.rotation.set(0,0,lerp(0,1.9,clamp(t-.6)));hand.position.set(cup.position.x+.3,2.35,-.15);hand.rotation.set(0,Math.PI/2,0);
   water.visible=t>1;water.position.set(.3,2.05,-.12);water.scale.set(1,.5,1);
   camAt([2.4,1.9,3.2],[.4,1.8,-.3],42);},
 // 8 펀치라인 → 확 당기자 철봉이 통째로 뽑혀 같이 날아감
 (t,d)=>{base();snow.userData.tick(t+21);const T0=d*.5,k=Math.max(0,t-T0);
   if(k<=0){hang(t,.5);pose(cat,{shock:0,armsUp:.4});}
   else{BAR.position.set(-k*1.5,k*7-k*k*2.5,k*4);BAR.rotation.set(k*3,k*1.5,k*7);
     cat.position.set(.2-k*1.5,1.9-MY-.32+k*7-k*k*2.5,-.9+k*4);cat.rotation.set(k*9,k*4,k*11);pose(cat,{shock:1,armsUp:1});tongue.visible=false;
     burst.forEach(b=>{const u=b.userData;b.visible=k<1.6;b.position.set(u.vx*k,u.vy*k-4.9*k*k,u.vz*k*.6);});}
   const a=k>0?Math.max(0,.3-k*.12):0;const sh=shake(t,a);
   const fy=k>0?Math.min(1.5+k*3,6):1.5;camAt([3.0+sh[0],1.7+sh[1],3.8+k*2],[.0,fy,-.4],k>0?60:46);},
];}
