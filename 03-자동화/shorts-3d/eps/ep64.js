// 시안 B: 강남역에 10원짜리만 한 블랙홀이 생기면
import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const ST=reg(new THREE.Group());
const road=box(200,.4,200,'#4a4e57');road.position.y=-.2;ST.add(road);
for(let i=0;i<8;i++){const z=box(.7,.02,4,'#f8f9fa');z.position.set(-5+i*1.4,.01,6);ST.add(z);const x=box(4,.02,.7,'#f8f9fa');x.position.set(6,.01,-5+i*1.4);ST.add(x);}
const blds=[];const cols=['#cfd8e3','#8ecae6','#adb5bd','#e9ecef','#219ebc','#ced4da'];
for(let i=0;i<40;i++){const h=8+Math.random()*22;const b=box(5,h,5,cols[i%6]);const a=i/40*Math.PI*2,r=20+(i%3)*9;b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);b.userData.home=b.position.clone();ST.add(b);blds.push(b);}
const hole=new THREE.Group();const core=basic(new THREE.SphereGeometry(.5,32,24),'#000000');
const disk=new THREE.Mesh(new THREE.TorusGeometry(1.1,.25,12,48),new THREE.MeshBasicMaterial({color:'#ff9f1c'}));disk.rotation.x=Math.PI/2.3;
const glow=basic(new THREE.SphereGeometry(.9,24,16),'#ffd166',.25);hole.add(core,disk,glow);hole.position.set(0,1.5,0);ST.add(hole);
const cat=makeCat();ST.add(cat);
const coin=cyl(.9,.9,.12,'#b5703a',40);ST.add(coin);
const streaks=[];for(let i=0;i<40;i++){const l=basic(new THREE.BoxGeometry(.04,.04,3),'#ffffff',.7);streaks.push(l);ST.add(l);}
// 저울 (우주)
const SP=reg(new THREE.Group());SP.add(K.stars());
const beam=box(10,.25,.6,'#adb5bd');beam.position.y=3;const post=cyl(.3,.6,3,'#6c757d');post.position.y=1.5;SP.add(beam,post);
const earth=new THREE.Group();{const s=ball(2,'#3a86ff',32);earth.add(s);for(let i=0;i<10;i++){const l=ball(.6+Math.random()*.4,'#57cc99',10);l.position.copy(new THREE.Vector3().randomDirection().multiplyScalar(1.75));l.scale.setScalar(.6);earth.add(l);}}
SP.add(earth);const dot=basic(new THREE.SphereGeometry(.18,16,12),'#000000');SP.add(dot);const dotRing=new THREE.Mesh(new THREE.TorusGeometry(.35,.06,8,30),new THREE.MeshBasicMaterial({color:'#ff9f1c'}));SP.add(dotRing);
const press=[];for(let i=0;i<4;i++){const a=c.arrow(1.6,'#ef476f',.12);SP.add(a);press.push(a);}
// 방
const RM=reg(new THREE.Group());RM.add(K.indoor('#d4a373','#faedcd'));
const bed=box(4,.7,6,'#ffffff');bed.position.set(0,.35,0);const blanket=box(4.1,.3,3.6,'#90be6d');blanket.position.set(0,.85,.9);const pillow=box(2,.4,1,'#f1faee');pillow.position.set(0,.9,-2.2);
const win=box(3,2.4,.1,'#1d3557');win.position.set(3.5,4,-5.8);const bh=basic(new THREE.SphereGeometry(.18,12,10),'#000000');bh.position.set(3.5,4,-5.7);RM.add(bed,blanket,pillow,win,bh);
const rcat=makeCat();RM.add(rcat);const sw=K.sweat();RM.add(sw);
function street(){only(ST);sky('#5c677d',60,200);hemi.intensity=1.3;coin.visible=false;hole.visible=true;hole.scale.setScalar(1);cat.visible=true;streaks.forEach(l=>l.visible=false);
 blds.forEach(b=>{b.position.copy(b.userData.home);b.rotation.set(0,0,0);b.scale.set(1,1,1);});}
return [
 // 1 0초부터 밤티가 공중에서 블랙홀로 끌려감
 (t,d)=>{street();const k=ease(t/d);const p=new THREE.Vector3(lerp(6,1.2,k),lerp(2,1.6,k),lerp(5,1,k));cat.position.copy(p);cat.lookAt(0,1.5,0);
  cat.scale.set(1.15,1.15,1.15*lerp(1,1.8,k));pose(cat,{shock:1,armsUp:1});disk.rotation.z=t*4;
  streaks.forEach((l,i)=>{l.visible=true;const a=i*2.4,r=8-((t*10+i)%8);l.position.set(Math.cos(a)*r,1.5+Math.sin(i)*2,Math.sin(a)*r);l.lookAt(0,1.5,0);});
  camAt([lerp(11,8,k),4,lerp(12,9,k)],[2,1.6,1]);},
 // 2 10원짜리 옆 까만 점
 (t,d)=>{street();cat.visible=false;coin.visible=true;coin.position.set(1.3,.06,0);hole.position.set(-.9,.5,0);hole.scale.setScalar(.6);disk.rotation.z=t*4;
  camAt([0,lerp(3.2,2.6,t/d),lerp(3.6,3,t/d)],[.2,.3,0]);},
 // 3 저울: 까만 점 = 지구
 (t,d)=>{only(SP);sky('#05061a');hemi.intensity=1.2;earth.scale.setScalar(1);earth.position.set(4,5.3,0);earth.rotation.y=t;dot.position.set(-4,3.35,0);dotRing.position.copy(dot.position);dotRing.rotation.x=1.2;
  dot.visible=dotRing.visible=true;press.forEach(a=>a.visible=false);beam.visible=post.visible=true;beam.rotation.z=Math.sin(t*3)*.03*(1-t/d);camAt([0,4,16],[0,3.6,0]);},
 // 4 지구를 꾹 누르면
 (t,d)=>{only(SP);sky('#05061a');beam.visible=post.visible=false;dot.visible=dotRing.visible=false;const k=ease(t/(d*.85));earth.position.set(0,3,0);earth.scale.setScalar(lerp(1,.05,k));earth.rotation.y=t*2;
  press.forEach((a,i)=>{a.visible=true;const ang=i*Math.PI/2;const r=lerp(4.6,.9,k);a.position.set(Math.cos(ang)*r,3+Math.sin(ang)*r,0);a.rotation.z=ang+Math.PI/2;});
  camAt([0,3,12],[0,3,0]);},
 // 5 1미터 옆 중력: 밤티가 한쪽으로 쭉 늘어남
 (t,d)=>{street();hole.position.set(-2.2,1.5,0);cat.position.set(.6,.2,0);cat.rotation.set(0,-Math.PI/2+.4,0);const k=ease(t/d);cat.scale.set(1.15,1.15,1.15*lerp(1,2.2,k));
  pose(cat,{shock:1,armsUp:.6});disk.rotation.z=t*4;camAt([.5,2,6],[-.6,1.3,0]);},
 // 6 빌딩이 한 점으로 휘어 들어감
 (t,d)=>{street();cat.visible=false;hole.position.set(0,1.5,0);hole.scale.setScalar(2);disk.rotation.z=t*6;const k=ease(t/d);
  blds.forEach((b,i)=>{const h=b.userData.home;const q=clamp(k*1.4-(i%5)*.08);b.position.set(lerp(h.x,0,q),lerp(h.y,1.5,q),lerp(h.z,0,q));b.scale.setScalar(lerp(1,.05,q));b.rotation.set(q*2,q*3,0);});
  camAt([0,lerp(30,40,k),lerp(48,56,k)],[0,4,0]);},
 // 7 꿈이었다: 이불에서 벌떡
 (t,d)=>{only(RM);sky('#faedcd');hemi.intensity=1.6;const up=ease(t/.5);rcat.position.set(0,lerp(.4,.75,up),.2);rcat.rotation.set(lerp(-1.3,0,up),0,0);
  pose(rcat,{shock:t<1.4?1:0,armsUp:t<1.4?.7:0});sw.position.set(.55,2.2+Math.sin(t*3)*.05,.6);sw.visible=t>.5;
  const lk=t>d-.8;camAt(lk?[1.5,3.5,6]:[0,2.5,5.5],lk?[3.5,4,-5.7]:[0,1.6,0]);},
];}
