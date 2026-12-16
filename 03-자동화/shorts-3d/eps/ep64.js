// 시안 B (v5, engine v2): 지구를 얼마나 꾹 눌러야 블랙홀이 될까
import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,hemi,M,SMat,indoor,bloom}=c;
const sky=(col)=>{indoor(col);bloom.strength=.35;};const K=kit(c);
const SP=reg(new THREE.Group());SP.add(K.stars(220,140));
function makeEarth(){const e=new THREE.Group();e.add(ball(2,'#3a86ff',40));for(let i=0;i<14;i++){const l=ball(.7+Math.random()*.4,'#57cc99',12);l.position.copy(new THREE.Vector3().randomDirection().multiplyScalar(1.88));l.scale.set(1,1,.35);l.lookAt(0,0,0);e.add(l);}
 const cl=new THREE.Mesh(new THREE.SphereGeometry(2.08,32,24),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.18}));e.add(cl);return e;}
const earth=makeEarth();SP.add(earth);
function hand(side){const h=new THREE.Group();const skin='#f6b26b';const palm=box(1.2,3.2,2.6,skin);h.add(palm);
 for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.3,1.6,6,10),SMat(skin));f.position.set(0,2.4,-.95+i*.63);h.add(f);}
 const th=new THREE.Mesh(new THREE.CapsuleGeometry(.34,1.2,6,10),SMat(skin));th.position.set(0,.2,1.6);th.rotation.x=-.9;h.add(th);
 const sl=cyl(1.4,1.4,3,'#e0863a',20);sl.position.y=-3;h.add(sl);h.rotation.z=side*Math.PI/2;return h;}
const hL=hand(-1),hR=hand(1);SP.add(hL,hR);
const xm=K.xmark('#ef233c',1.2);SP.add(xm);
// 비교용: 서울(도시판), 남산
const seoul=new THREE.Group();{const p=cyl(3,3,.2,'#adb5bd',40);seoul.add(p);for(let i=0;i<70;i++){const h=.2+Math.random()*.9;const b=box(.3,h,.3,['#e2e8f0','#8ecae6','#cfd8e3'][i%3]);const a=Math.random()*Math.PI*2,r=Math.random()*2.7;b.position.set(Math.cos(a)*r,.1+h/2,Math.sin(a)*r);seoul.add(b);}
 const rv=box(6,.22,.5,'#3a86ff');rv.position.y=.02;seoul.add(rv);}SP.add(seoul);
const nam=new THREE.Group();{const hl=new THREE.Mesh(new THREE.SphereGeometry(3,32,16,0,Math.PI*2,0,Math.PI/2),M('#4f9d5d'));hl.scale.y=.45;nam.add(hl);const t=cyl(.12,.16,2.6,'#eef1f5');t.position.y=2.6;const pod=cyl(.35,.3,.45,'#e9eef3');pod.position.y=3.8;const an=cyl(.04,.06,1.2,'#c9ced6');an.position.y=4.6;nam.add(t,pod,an);}SP.add(nam);
const bb=new THREE.Group();{const b=ball(1.2,'#f77f00',32);bb.add(b);}SP.add(bb);
const coin=cyl(.9,.9,.1,'#c07a3e',40);SP.add(coin);{const t=c.ctex(256,256,(x,w,h)=>{x.fillStyle='#c07a3e';x.fillRect(0,0,w,h);x.strokeStyle='#8a5328';x.lineWidth=10;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.fillStyle='#8a5328';x.font='900 120px P, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('10',128,136);});
 const face=new THREE.Mesh(new THREE.CircleGeometry(.89,40),new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.5}));face.rotation.x=-Math.PI/2;face.position.y=.051;coin.add(face);}
const hole=new THREE.Group();const core=basic(new THREE.SphereGeometry(.45,32,24),'#000000');const disk=new THREE.Mesh(new THREE.TorusGeometry(.95,.16,12,48),new THREE.MeshBasicMaterial({color:'#ff9f1c'}));disk.rotation.x=Math.PI/2.3;
const glow=basic(new THREE.SphereGeometry(.75,24,16),'#ffd166',.25);hole.add(core,disk,glow);SP.add(hole);
const kat=makeCat();kat.scale.setScalar(2.2);SP.add(kat);const swt=K.sweat();swt.scale.setScalar(2);SP.add(swt);
const ghost=new THREE.Mesh(new THREE.SphereGeometry(2,32,24),new THREE.MeshBasicMaterial({color:'#3a86ff',transparent:true,opacity:.22,wireframe:false}));SP.add(ghost);
const moon=new THREE.Group();{const m=ball(1.1,'#ced4da',32);moon.add(m);for(let i=0;i<8;i++){const cr=ball(.18+Math.random()*.15,'#adb5bd',10);cr.position.copy(new THREE.Vector3().randomDirection().multiplyScalar(1.02));cr.scale.z=.3;cr.lookAt(0,0,0);moon.add(cr);}}SP.add(moon);
const orbit=new THREE.Mesh(new THREE.TorusGeometry(7,.03,6,120),new THREE.MeshBasicMaterial({color:'#8ecae6',transparent:true,opacity:.5}));orbit.rotation.x=Math.PI/2;SP.add(orbit);
function reset(){only(SP);sky('#05061a',200,400);hemi.intensity=1.2;[earth,hL,hR,xm,seoul,nam,bb,coin,hole,moon,orbit,kat,swt,ghost].forEach(o=>o.visible=false);earth.position.set(0,0,0);earth.rotation.set(0,0,0);hole.scale.setScalar(1);}
function press(s,gap){hL.visible=hR.visible=true;hL.position.set(-gap,0,0);hR.position.set(gap,0,0);hL.scale.setScalar(s);hR.scale.setScalar(s);}
function x(t,p){xm.visible=t>.6;const k=ease((t-.6)/.25);xm.scale.setScalar(k);xm.position.copy(p);}
return [
 // 1 0초부터 고양이 두 손이 지구를 꾹
 (t,d)=>{reset();earth.visible=true;const k=ease(t/d);earth.scale.set(lerp(1,.8,k),1+.1*k,1+.1*k);earth.rotation.y=t*.5;press(1,lerp(4.2,3.3,k));camAt([0,1.5,lerp(17,15,t/d)],[0,0,0]);},
 // 2 서울만 해져도 아직
 (t,d)=>{reset();seoul.visible=true;seoul.position.set(0,-1.6,0);earth.visible=true;earth.scale.setScalar(.75);earth.position.set(0,1.3,0);earth.rotation.y=t;x(t,new THREE.Vector3(1.3,2.9,1));camAt([0,3.5,12.5],[0,.6,0]);},
 // 3 남산만 해져도 아직
 (t,d)=>{reset();nam.visible=true;nam.position.set(-1.2,-1.8,0);earth.visible=true;earth.scale.setScalar(.45);earth.position.set(2.2,-.4,0);earth.rotation.y=t;x(t,new THREE.Vector3(1.6,1.5,1));earth.position.set(1.5,-.6,0);camAt([0,1.5,12.5],[.2,.4,0]);},
 // 4 농구공만 해져도 아직 (손바닥 위)
 (t,d)=>{reset();hR.visible=true;hR.scale.setScalar(1);hR.rotation.set(0,0,0);hR.position.set(0,-3.4,0);earth.visible=true;earth.scale.setScalar(.6);earth.position.set(0,.9,0);earth.rotation.y=t*2;
  x(t,new THREE.Vector3(1.3,2.4,1));camAt([0,1.2,12],[0,-.1,0]);},
 // 5 탁구공만 해져도 아직!! 땀 흘리는 고양이
 (t,d)=>{reset();kat.visible=true;kat.position.set(0,-2.2,0);pose(kat,{armL:-2.2,armR:2.2,shock:1});earth.visible=true;earth.scale.setScalar(.14);earth.position.set(0,1.4,1.2);earth.rotation.y=t*3;
  swt.visible=true;swt.position.set(1.4,2.4,1.2+Math.sin(t*3)*.05);x(t,new THREE.Vector3(1.3,2.9,1));camAt([0,.8,11],[0,.4,0]);},
 // 6 정답은 10원 동전 크기, 드디어 블랙홀
 (t,d)=>{reset();coin.visible=true;coin.rotation.x=Math.PI/2;coin.position.set(-1.1,0,0);const b=t>1.4;earth.visible=!b;earth.scale.setScalar(lerp(.3,.22,clamp(t/1.4)));earth.position.set(1.1,0,0);
  hole.visible=b;hole.position.set(1.1,0,0);hole.scale.setScalar(b?lerp(.3,1,ease((t-1.4)/.4)):0);disk.rotation.z=t*5;camAt([0,.8,9.5],[0,0,0]);},
 // 7 지구 전체를 동전 하나에
 (t,d)=>{reset();coin.visible=true;coin.rotation.x=Math.PI/2;coin.position.set(0,0,0);hole.visible=true;hole.position.set(0,0,.3);hole.scale.setScalar(.5);disk.rotation.z=t*4;
  ghost.visible=true;ghost.scale.setScalar(lerp(1.3,.2,ease(t/d)));camAt([0,1,12],[0,0,0]);},
 // 8 "…이건 못 하겠다" 손을 놓자 지구가 뽁!
 (t,d)=>{reset();kat.visible=true;kat.position.set(0,-2.6,-2);const pop=t>1.0;pose(kat,{shock:pop?1:0,armL:pop?-2.6:-1.2,armR:pop?2.6:1.2});
  const k=pop?ease((t-1)/.3):0;earth.visible=pop;earth.scale.setScalar(lerp(.1,1,k));earth.position.set(0,1.2,1.5);earth.rotation.y=t;hole.visible=!pop;hole.position.set(0,1.2,1.5);hole.scale.setScalar(.35);disk.rotation.z=t*4;
  earth.scale.setScalar(lerp(.1,.7,k));kat.position.z=-2-k*1.5;camAt([0,1,lerp(12,15,k)],[0,.4,0]);},
];}
