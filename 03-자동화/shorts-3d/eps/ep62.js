// 압축형(25~35초) 시험판. 소품은 ep5와 같고, 첫 장면부터 고양이가 날아가는 사건으로 시작.
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,M,hemi,sun}=c;
// space + globe
const SP=reg(new THREE.Group());
const stars=new THREE.Group();SP.add(stars);for(let i=0;i<160;i++){const s=basic(new THREE.SphereGeometry(.12,4,3),'#ffffff');const v=new THREE.Vector3().randomDirection().multiplyScalar(120);s.position.copy(v);stars.add(s);}
const globe=new THREE.Group();SP.add(globe);
const sea=new THREE.Mesh(new THREE.SphereGeometry(5,48,36),new THREE.MeshStandardMaterial({color:'#3a86ff',roughness:.5}));globe.add(sea);
for(let i=0;i<26;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(1+Math.random()*1.2,14,10),M(i%5?'#57cc99':'#e9c46a'));const v=new THREE.Vector3().randomDirection();
 l.position.copy(v.multiplyScalar(4.75));l.scale.set(1,1,.35);l.lookAt(0,0,0);globe.add(l);}
const eq=new THREE.Mesh(new THREE.TorusGeometry(5.08,.06,6,80),new THREE.MeshBasicMaterial({color:'#ffd166'}));eq.rotation.x=Math.PI/2;globe.add(eq);
const seoulDot=basic(new THREE.SphereGeometry(.22,12,10),'#ff006e');const lat=37.5*Math.PI/180;seoulDot.position.set(0,Math.sin(lat)*5.08,Math.cos(lat)*5.08);globe.add(seoulDot);
const seoulRing=new THREE.Mesh(new THREE.TorusGeometry(Math.cos(lat)*5.08,.05,6,80),new THREE.MeshBasicMaterial({color:'#ff006e'}));seoulRing.rotation.x=Math.PI/2;seoulRing.position.y=Math.sin(lat)*5.08;globe.add(seoulRing);
const gcat=makeCat();gcat.scale.setScalar(.9);gcat.position.set(0,5.05,0);SP.add(gcat);
const spinArrow=new THREE.Group();SP.add(spinArrow);{const t=new THREE.Mesh(new THREE.TorusGeometry(6.2,.14,8,60,Math.PI*1.2),M('#ff9f1c'));t.rotation.x=Math.PI/2;const h=new THREE.Mesh(new THREE.ConeGeometry(.4,.9,10),M('#ff9f1c'));h.position.set(6.2*Math.cos(Math.PI*1.2),0,-6.2*Math.sin(Math.PI*1.2));h.rotation.set(Math.PI/2,0,Math.PI*1.2+Math.PI);spinArrow.add(t,h);}
const plane=new THREE.Group();SP.add(plane);{const b=cyl(.25,.25,2.4,'#f1f1f1',12);b.rotation.z=Math.PI/2;const w=box(.6,.06,2.4,'#dfe3ea');const f=box(.4,.6,.06,'#e63946');f.position.set(-1.1,.3,0);const n=ball(.25,'#f1f1f1',10);n.position.x=1.2;plane.add(b,w,f,n);}
const pArrow=arrow(2,'#90e0ef',.12),gArrow=arrow(4,'#ff9f1c',.14);SP.add(pArrow,gArrow);
// town
const TW=reg(new THREE.Group());
const ground=box(80,1,14,'#74c69d');ground.position.y=-.5;TW.add(ground);
const sea2=box(40,.6,14,'#3a86ff');sea2.position.set(-50,-.4,0);TW.add(sea2);
const things=[];
function house(x,c){const g=new THREE.Group();const b=box(2,1.6,2,c);b.position.y=.8;const r=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.2,4),M('#9d0208'));r.position.y=2.2;r.rotation.y=Math.PI/4;g.add(b,r);g.position.set(x,0,-2.5);return g;}
function tree(x){const g=new THREE.Group();const t=cyl(.15,.2,1,'#6b4226');t.position.y=.5;const l=ball(.8,'#2d6a4f',10);l.position.y=1.5;g.add(t,l);g.position.set(x,0,-1.5);return g;}
function car(x){const g=new THREE.Group();const b=box(1.8,.6,1,'#ffbe0b');b.position.y=.45;const tp=box(1,.45,.9,'#fff');tp.position.set(-.1,.95,0);g.add(b,tp);for(const[a,z]of[[-.6,.5],[.6,.5],[-.6,-.5],[.6,-.5]]){const w=cyl(.22,.22,.2,'#222',10);w.rotation.x=Math.PI/2;w.position.set(a,.2,z);g.add(w);}g.position.set(x,0,1.6);return g;}
[house(-6,'#ffd6a5'),tree(-3),house(4,'#caffbf'),tree(7),car(-1.5),house(10,'#bdb2ff')].forEach(o=>{TW.add(o);things.push(o);o.userData.home=o.position.clone();o.userData.spin=Math.random()*2-1;});
const tcat=makeCat();tcat.scale.setScalar(1.3);tcat.position.set(1.5,0,1.2);TW.add(tcat);things.push(tcat);tcat.userData.home=tcat.position.clone();tcat.userData.spin=.7;
const cup=cyl(.15,.12,.3,'#ffffff',10);TW.add(cup);
const lines=[];for(let i=0;i<30;i++){const l=basic(new THREE.BoxGeometry(2.5,.05,.05),'#ffffff',.8);l.userData={y:Math.random()*5,z:(Math.random()-.5)*6,o:Math.random()};TW.add(l);lines.push(l);}
const wave=new THREE.Group();TW.add(wave);{const w=new THREE.Mesh(new THREE.SphereGeometry(4,24,16,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#4895ef',roughness:.3,transparent:true,opacity:.9}));w.scale.set(1.2,2,3.2);wave.add(w);
 for(let i=0;i<10;i++){const f=ball(.5,'#ffffff',8);f.position.set(Math.random()*2-1,7.5+Math.random()*.6,(Math.random()-.5)*10);wave.add(f);}}
const groundArrow=arrow(3,'#ff9f1c',.14);groundArrow.rotation.z=-Math.PI/2;TW.add(groundArrow);
function resetTown(){things.forEach(o=>{o.position.copy(o.userData.home);o.rotation.set(0,0,0);});lines.forEach(l=>l.visible=false);wave.visible=false;cup.visible=false;groundArrow.visible=false;tcat.rotation.y=0;}
function space(){only(SP);sky('#0b0d21',200,400);hemi.intensity=.7;gcat.visible=true;spinArrow.visible=false;plane.visible=false;pArrow.visible=gArrow.visible=false;seoulDot.visible=seoulRing.visible=false;eq.visible=false;globe.rotation.set(.25,0,0);gcat.position.set(0,5.05,0);gcat.rotation.set(0,0,0);}
function town(){only(TW);sky('#a2d2ff',60,160);hemi.intensity=1.6;resetTown();}
function fly(t,k=1){things.forEach((o,i)=>{const q=Math.max(0,t-.15*i*0);o.position.set(o.userData.home.x+q*q*1.5+q*3.5,o.userData.home.y+q*1.6+Math.sin(i)*q,o.userData.home.z);o.rotation.set(q*o.userData.spin*3,0,-q*2*o.userData.spin);});
 lines.forEach(l=>{l.visible=true;const u=l.userData;l.position.set(((u.o*40+t*60)%40)-20,u.y,u.z);});}
return [
 // 1 사건: 0프레임부터 고양이가 옆으로 날아가는 중
 (t,d)=>{town();fly(t*.9+.5);pose(tcat,{shock:1,armsUp:.9});tcat.rotation.set(0,.25,-.35-.25*Math.sin(t*5));
   const p=tcat.position;camAt([p.x-2.5,p.y+1.2,p.z+7],[p.x,p.y+.6,p.z]);},
 // 2 지구가 딱 멈춤 (0.8초에 급정지), 지구 위 고양이 깜짝
 (t,d)=>{space();globe.rotation.y=t<.8?t*1.5:1.2;pose(gcat,{shock:t>.8?1:0,armsUp:t>.8?.9:0});
   const k=t>.8?Math.sin((t-.8)*40)*.05*Math.max(0,1-(t-.8)*2):0;camAt([k,lerp(6.8,6.2,t/d),lerp(8,6.8,t/d)],[0,4.7,0]);},
 // 3 적도 속도
 (t,d)=>{space();gcat.visible=false;eq.visible=true;globe.rotation.set(0,t*1.2,0);gArrow.visible=true;gArrow.rotation.z=Math.PI/2;gArrow.rotation.y=0;gArrow.position.set(3,0,5.6);
   camAt([0,lerp(4,2,t/d),15],[0,0,0]);},
 // 4 여객기 두 배
 (t,d)=>{space();gcat.visible=false;eq.visible=true;globe.rotation.set(0,t*1.2,0);plane.visible=true;plane.position.set(-1.5+t*.5,3.6,6);pArrow.visible=true;pArrow.rotation.z=-Math.PI/2;pArrow.position.set(-.4+t*.5,3.6,6);
   gArrow.visible=true;gArrow.rotation.z=-Math.PI/2;gArrow.position.set(-2,1.6,6);camAt([0,1.8,15],[0,1.8,0]);},
 // 5 땅만 멈추면 다 같이 튕겨 나감 (넓게)
 (t,d)=>{town();fly(t*.8);pose(tcat,{shock:1,armsUp:.9});camAt([lerp(0,9,t/d),3,16],[lerp(2,11,t/d),1.8,0]);},
 // 6 파도
 (t,d)=>{town();wave.visible=true;wave.position.set(lerp(-26,-1,ease(t/(d*.75))),-.5,0);pose(tcat,{shock:1,armsUp:.9});camAt([8,4,18],[-4,2,0]);},
 // 7 결말: 지구는 잘 돌고, 고양이는 안심하고 손 흔들기
 (t,d)=>{space();globe.rotation.y=t*.6;pose(gcat,{wave:t*7});gcat.rotation.y=0;camAt([0,lerp(6.3,7,t/d),lerp(4.5,7.5,t/d)],[0,lerp(5.2,4.6,t/d),0]);},
];}
