// 시안 A: 밤티가 100미터가 되면 (남산타워 옆)
import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
// 도시 + 남산
const CITY=reg(new THREE.Group());
const gr=K.ground('#9ad08a',300);CITY.add(gr);
const hill=new THREE.Mesh(new THREE.SphereGeometry(14,32,16,0,Math.PI*2,0,Math.PI/2),M('#4f9d5d'));hill.scale.set(1,.45,1);hill.position.set(-14,0,-12);CITY.add(hill);
const tower=new THREE.Group();{const b=cyl(1.2,1.6,2,'#d9dde3');b.position.y=1;const sh=cyl(.45,.6,14,'#eef1f5');sh.position.y=9;const pod=cyl(1.6,1.3,2.2,'#e9eef3');pod.position.y=16.6;
 const ring=cyl(1.75,1.75,.4,'#3a86ff');ring.position.y=17.3;const ant=cyl(.12,.2,7,'#c9ced6');ant.position.y=21.2;const tip=ball(.25,'#ff006e');tip.position.y=24.8;tower.add(b,sh,pod,ring,ant,tip);}
tower.position.set(-14,6.3,-12);CITY.add(tower);
const blds=[];for(let i=0;i<60;i++){const h=1+Math.random()*4;const b=box(1.6,h,1.6,['#cfd8e3','#b8c4d6','#e2e8f0','#a9b8cc'][i%4]);
 const a=Math.random()*Math.PI*2,r=10+Math.random()*40;b.position.set(Math.cos(a)*r+8,h/2,Math.sin(a)*r-6);if(Math.hypot(b.position.x-2,b.position.z-2)<6)continue;CITY.add(b);blds.push(b);}
const giant=makeCat();CITY.add(giant);
// 저울
const SC=reg(new THREE.Group());SC.add(K.indoor('#e9c46a','#f4f1de'));
const base=box(3.4,.6,2.4,'#adb5bd');base.position.y=.3;const plate=box(3,.15,2.2,'#dee2e6');plate.position.y=.68;const dial=cyl(.7,.7,.15,'#ffffff',24);dial.rotation.x=Math.PI/2;dial.position.set(0,.35,1.25);
const needle=box(.08,.55,.04,'#e63946');needle.position.set(0,.35,1.34);SC.add(base,plate,dial,needle);
const bits=[];for(let i=0;i<14;i++){const b=box(.3,.15,.3,i%2?'#adb5bd':'#dee2e6');bits.push(b);SC.add(b);}
const scat=makeCat();SC.add(scat);
// 바다 + 유조선
const SEA=reg(new THREE.Group());const sea=box(300,.4,300,'#2a78d6');sea.position.y=-.2;SEA.add(sea);
const ship=new THREE.Group();{const h=box(26,2.4,4.6,'#c1121f');h.position.y=.8;const d=box(26,.3,4.6,'#6c757d');d.position.y=2.15;const br=box(3,3,4,'#f8f9fa');br.position.set(-10.5,3.8,0);ship.add(h,d,br);}
ship.position.set(4,0,-6);SEA.add(ship);const scat2=makeCat();SEA.add(scat2);
// 뼈 확대
const BONE=reg(new THREE.Group());
const skin=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.3,8,32),new THREE.MeshStandardMaterial({color:'#f6b26b',transparent:true,opacity:.28}));skin.position.y=4;
const bone=cyl(.35,.35,7.4,'#fbf8ef',20);bone.position.y=4;const k1=ball(.6,'#fbf8ef');k1.position.y=7.7;const k2=ball(.6,'#fbf8ef');k2.position.y=.3;BONE.add(skin,bone,k1,k2);
const cracks=[];for(let i=0;i<5;i++){const cr=box(.5,.07,.72,'#d00000');cr.position.set(0,3+i*.45,0);cr.rotation.z=(i%2?.5:-.5);cr.visible=false;BONE.add(cr);cracks.push(cr);}
const wt=box(3.6,1.2,3.6,'#495057');BONE.add(wt);
function city(){only(CITY);sky('#9fd3f7',80,320);hemi.intensity=1.5;}
function shake(t,a){return Math.sin(t*47)*a;}
return [
 // 1 0초부터 거대 밤티가 남산타워 옆에서 주저앉기 시작
 (t,d)=>{city();const k=ease(t/d);giant.scale.setScalar(9);giant.position.set(2,lerp(0,-2.2,k),2);giant.rotation.set(0,-.35,lerp(0,.12,k));
  pose(giant,{shock:1,squat:k,armsUp:.8});const s=shake(t,.25*k);camAt([18+s,6+s,30],[-2,10,-2]);},
 // 2 작은 밤티가 쑥쑥 커짐
 (t,d)=>{city();const k=ease(t/(d*.8));giant.scale.setScalar(lerp(1,9,k));giant.position.set(2,0,2);giant.rotation.set(0,-.35,0);pose(giant,{armsUp:.5+.3*Math.sin(t*6)});
  camAt([lerp(6,18,k),lerp(2,6,k),lerp(10,30,k)],[lerp(2,-2,k),lerp(1,10,k),lerp(2,-2,k)]);},
 // 3 저울이 터짐
 (t,d)=>{only(SC);sky('#f4f1de');hemi.intensity=1.6;const boom=t>1.1;scat.position.set(0,.76,0);pose(scat,{shock:boom?1:0,armsUp:boom?.9:0});
  needle.rotation.z=-t*9;plate.visible=base.visible=!boom;
  bits.forEach((b,i)=>{b.visible=boom;const a=i/bits.length*Math.PI*2,q=Math.max(0,t-1.1);b.position.set(Math.cos(a)*q*4,.4+q*3-q*q*4,Math.sin(a)*q*4);b.rotation.set(q*6,q*4,0);});
  scat.scale.setScalar(boom?1.15:1+t*.1);camAt([0,2.2,lerp(6,5,t/d)],[0,1,0]);},
 // 4 25만 톤: 유조선 옆 거대 밤티
 (t,d)=>{only(SEA);sky('#9fd3f7',80,320);scat2.scale.setScalar(9);scat2.position.set(-8,-1,6);scat2.rotation.y=.4;pose(scat2,{wave:t*6});
  camAt([lerp(26,22,t/d),9,34],[0,6,0]);},
 // 5 다리뼈에 금이 감
 (t,d)=>{only(BONE);sky('#1d3557');hemi.intensity=1.4;wt.position.set(0,lerp(10,8.6,ease(t/1)),0);cracks.forEach((c,i)=>c.visible=t>.9+i*.25);
  const s=t>.9?shake(t,.05):0;camAt([6+s,5,9],[0,4.5,0]);},
 // 6 납작 엎드린 밤티
 (t,d)=>{city();giant.scale.set(9,9*lerp(1,.35,ease(t/.6)),9);giant.position.set(2,0,2);giant.rotation.set(0,-.35,0);pose(giant,{shock:1,armsUp:0});
  camAt([16,4,26],[0,3,0]);},
 // 7 원래 크기로 엄지척, 끝에 다시 커지려는 순간
 (t,d)=>{city();const g=t>d-.6?lerp(1,1.6,(t-(d-.6))/.6):1;giant.scale.setScalar(g);giant.position.set(2,0,2);giant.rotation.set(0,-.2,0);
  pose(giant,{armR:2.6,armL:-.5,shock:t>d-.6?1:0});camAt([4.5,2,7],[2,1.3,2]);},
];}
