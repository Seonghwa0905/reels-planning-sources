// 하루 꼬박 안 자면 (게임방, 밤→아침). 끝: 침대로, 이 영상도 그만
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom,box,cyl,M,glow}=c;
const GR=reg(PL.gameroom());const U=GR.userData;
const me=makeCat();GR.add(me);
const bottle=new THREE.Group();GR.add(bottle);{const b=cyl(.22,.22,.9,M('#2f9e5b',{transparent:true,opacity:.85,roughness:.1}),16);b.position.y=.45;bottle.add(b);const n=cyl(.08,.12,.35,M('#2f9e5b',{transparent:true,opacity:.85}),12);n.position.y=1.07;bottle.add(n);}
const wheel=new THREE.Mesh(new THREE.TorusGeometry(.55,.07,10,30),M('#222'));GR.add(wheel);
const cup=PL.cup();GR.add(cup);const drops=[];for(let i=0;i<14;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),M('#7cc8ff',{transparent:true,opacity:.8}));GR.add(d);drops.push(d);}
const zz=PL.zzz();GR.add(zz);
const W=(t,c,h)=>{const w=PL.word(t,c,h);GR.add(w);return w;};
const wAM=W('AM 7:00','#ffd166',.6),w17=W('17시간 = 술','#ffffff',.3),w05=W('0.05% 정지','#ffb020',.32),w10=W('0.1% 취소','#ff4d4d',.36),wMS=W('미세수면','#cfe8ff',.36),wDr=W('= 음주운전','#ff4d4d',.5);
const ALL=[bottle,wheel,cup,...drops,zz,wAM,w17,w05,w10,wMS,wDr];
function base(){only(GR);setTime('day');indoor('#0b0d14');bloom.strength=.3;ALL.forEach(o=>o.visible=false);U.winM.color.set('#1a2340');U.pl.intensity=7;U.scrL.intensity=2.5;U.chair.children[1].visible=false;
 me.visible=true;me.position.set(0,1.1,-.75);me.rotation.set(0,Math.PI,0);me.scale.setScalar(1.15);pose(me,{});me.userData.eyes.forEach(e=>e.scale.set(1,1,1));U.chair.visible=true;}
const tired=(k)=>me.userData.eyes.forEach(e=>e.scale.set(1.2,lerp(1,.3,k),1));
const morning=(k)=>{U.winM.color.set(new THREE.Color('#1a2340').lerp(new THREE.Color('#ffd9a0'),k));U.pl.intensity=7+k*5;};
// 옆에서 보는 기본 구도 (의자 옆, 화면과 창문이 같이 보임)
const side=(e=0)=>camAt([lerp(1.4,1.0,e),4.4,-3.7],[0,1.9,-.3],lerp(52,46,e));
return [
 // 1 밤새 게임, 창밖이 밝아짐
 (t,d)=>{base();const k=ease(clamp(t/d));morning(k);tired(k*.7);pose(me,{armL:-1.2+Math.sin(t*20)*.08,armR:1.2-Math.sin(t*22)*.08});wAM.visible=k>.6;wAM.position.set(.6,4.1,-3.0);
   camAt([lerp(1.6,1.2,k),3.5,lerp(2.0,1.5,k)],[.4,2.5,-2.8],56);},
 // 2 17시간이면 술 마신 몸: 옆에 술병이 쿵
 (t,d)=>{base();morning(1);tired(.7);bottle.visible=true;const k=ease(clamp(t*2));bottle.position.set(1.4,1.56+lerp(2,0,k),-1.95);w17.visible=k>.9;w17.position.set(0,3.25,-.1);side();},
 // 3 0.05% 면허 정지
 (t,d)=>{base();morning(1);tired(.75);bottle.visible=true;bottle.position.set(1.4,1.56,-1.95);me.rotation.z=Math.sin(t*2)*.06;w05.visible=true;w05.position.set(0,3.25,-.1);side(.5);},
 // 4 24시간 0.1% 면허 취소: 술병이 두 개
 (t,d)=>{base();morning(1);tired(.85);bottle.visible=true;bottle.position.set(1.4,1.56,-1.95);bottle.scale.setScalar(1.6);me.rotation.z=Math.sin(t*2.5)*.1;w10.visible=true;w10.position.set(0,3.25,-.1);side(1);bottle.scale.setScalar(1);},
 // 5 미세수면: 눈 감기고 고개가 툭, 다시 번쩍
 (t,d)=>{base();morning(1);const nod=(t%1.6)<.6;me.userData.eyes.forEach(e=>e.scale.set(1.2,nod?.05:.5,1));const hd=me.userData.head;if(hd)hd.rotation.x=nod?.45:0;
   wMS.visible=true;wMS.position.set(0,3.25,-.1);camAt([.8,4.2,-3.7],[0,2.0,-.4],44);if(hd&&!nod)hd.rotation.x=0;},
 // 6 밤샌 운전 = 음주운전: 핸들 잡은 밤티가 꾸벅
 (t,d)=>{base();morning(1);U.chair.visible=false;me.position.set(0,0,-.2);me.rotation.set(0,Math.PI,0);wheel.visible=true;wheel.position.set(0,2.0,-1.0);wheel.rotation.set(-.35,0,Math.sin(t*1.5)*.4);
   pose(me,{armL:-1.6,armR:1.6});tired(.9);const hd=me.userData.head;if(hd)hd.rotation.x=(t%1.8)<.5?.4:0;wDr.visible=true;wDr.position.set(0,4.0,-.4);camAt([3.0,3.0,-3.0],[0,2.1,-.5],46);},
 // 7 커피도 세수도 잠깐: 컵 → 물 튀김 → 다시 스르르
 (t,d)=>{base();morning(1);U.chair.visible=false;me.position.set(0,0,0);me.rotation.set(0,0,0);const a=t<d*.4;cup.visible=a;cup.position.set(.7,2.0,.4);pose(me,{armR:a?1.6:.4});
   drops.forEach((p,i)=>{p.visible=!a&&t<d*.75;const q=((t-d*.4)*1.5+i/14)%1;p.position.set(Math.sin(i*2)*.7,2.9+Math.sin(q*Math.PI)*.5-q*.3,.5+Math.cos(i)*.3);});tired(t>d*.7?ease((t-d*.7)/(d*.3)):0);
   camAt([0,3.0,5.4],[0,1.7,0],46);},
 // 8 답은 자는 것: 불 끄고 침대에, Zzz
 (t,d)=>{base();morning(1);U.pl.intensity=3;U.scrL.intensity=0;U.chair.visible=true;me.position.set(-5,1.0,.4);me.rotation.set(-Math.PI/2,0,0);me.userData.eyes.forEach(e=>e.scale.set(1.2,.08,1));
   zz.visible=true;zz.position.set(-4.6,2.0,-.4);zz.children.forEach((z,i)=>{const q=(t*.5+i/3)%1;z.position.set(q*.5,q*1.4,0);z.material.opacity=1-q;});const e=ease(t/d);camAt([lerp(-1.4,-2.4,e),lerp(3.6,3.0,e),lerp(4.2,3.2,e)],[-5,1.2,0],48);},
];}
