// 비행기에서 문을 열면 (비행기 안, 비상문). 끝: 감옥 문만 열림
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom,box,cyl,M,glow}=c;
const CB=reg(PL.cabin());const U=CB.userData;U.seats.forEach(s=>{if(s.position.z>2.5)s.visible=false;});
const SKY=reg(new THREE.Group());const pl=PL.plane();SKY.add(pl);const clouds=[0,1,2,3].map(i=>{const c2=PL.cloud(5,'#ffffff');c2.scale.setScalar(.6);SKY.add(c2);return c2;});
const me=makeCat();CB.add(me);
const DX=2.15,DZ=8;
const push=[0,1,2,3,4,5].map(()=>{const a=PL.sprite('→','#ff6b6b',.7);CB.add(a);return a;});
const pull=PL.sprite('←','#9be7a1',1.1);CB.add(pull);
const cars=[];for(let i=0;i<7;i++){const k=PL.car(['#d9534f','#3e8ed0','#f2c14e','#43b05c','#8e6bd8','#f28c38','#9aa3ad'][i]);k.scale.setScalar(.22);CB.add(k);cars.push(k);}
const cell=new THREE.Group();CB.add(cell);for(let i=0;i<9;i++){const b=cyl(.05,.05,3,M('#3a3f47',{metalness:.7,roughness:.3}),8);b.position.set(-1.6+i*.4,1.5,0);cell.add(b);}const tb=box(3.6,.15,.15,M('#3a3f47',{metalness:.7}));tb.position.y=3;cell.add(tb);const bb=tb.clone();bb.position.y=.05;cell.add(bb);
const W=(t,c,h)=>{const w=PL.word(t,c,h);CB.add(w);return w;};
const wNo=W('꿈쩍도 안 함','#ffffff',.4),w10=W('약 10톤','#ffd166',.7),w7=W('= 승용차 7대','#ffffff',.3),wImp=W('불가능','#ff4d4d',.6),wJail=W('징역 10년 이하','#ff4d4d',.32);
const ALL=[...push,pull,...cars,cell,wNo,w10,w7,wImp,wJail];
const H=U.handle;
function base(){only(CB);setTime('day');indoor('#cfe3f5');bloom.strength=.15;ALL.forEach(o=>o.visible=false);U.door.position.set(DX,1.6,DZ);U.door.rotation.set(0,0,0);H.rotation.set(0,0,0);
 me.visible=true;me.scale.setScalar(1);me.position.set(1.1,0,DZ);me.rotation.set(0,Math.PI/2,0);pose(me,{});}
const tug=(t,a=1)=>{pose(me,{armL:-1.5,armR:1.5,shock:1});me.position.x=1.1-Math.abs(Math.sin(t*9))*.12*a;H.rotation.x=Math.sin(t*9)*.15*a;};
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
const doorCam=(e=0)=>camAt([lerp(-1.5,-1.2,e),2.5,lerp(1.6,2.6,e)],[1.5,1.5,DZ],lerp(40,34,e));
return [
 // 1 하늘을 나는 비행기 → 비상문 손잡이를 잡는 밤티
 (t,d)=>{if(t<d*.35){only(SKY);setTime('day');pl.position.set(0,0,0);pl.rotation.set(0,Math.PI/2,Math.sin(t)*.03);clouds.forEach((c2,i)=>{c2.position.set(((i*9-t*14)%36+36)%36-18,-3+i*1.5,-8-i*3);});camAt([-3,2,12],[0,0,0],44);return;}
   base();tug(t,.5);doorCam(ease((t-d*.35)/(d*.65)));},
 // 2 다행히 안 열림: 아무리 당겨도 꿈쩍
 (t,d)=>{base();tug(t);wNo.visible=t>d*.3;wNo.position.set(1.2,2.9,DZ);const sh=shake(t,.02);camAt([-1.2+sh[0],2.5+sh[1],2.4],[1.5,1.6,DZ],36);},
 // 3 기내 공기가 문을 밖으로 세게 밈: 빨간 화살표가 문 쪽으로
 (t,d)=>{base();me.position.set(-.8,0,DZ-1.2);me.rotation.set(0,Math.PI/2,0);pose(me,{shock:1});push.forEach((a,i)=>{a.visible=true;const q=(t*.8+i/6)%1;a.position.set(lerp(-1.2,1.9,q),.8+(i%3)*.8,DZ-.6+(i%2)*1.2);a.material.opacity=Math.min(1,q*3);});
   camAt([-1.6,2.6,1.2],[.9,1.6,DZ],40);},
 // 4 그 힘이 약 10톤, 승용차 일곱 대: 문 앞에 차가 차곡차곡
 (t,d)=>{base();me.position.set(-.8,0,DZ-1.8);pose(me,{shock:1,armsUp:.5});cars.forEach((k,i)=>{const kk=ease(clamp((t-.2-i*.18)*3));k.visible=kk>0;k.position.set(1.1,lerp(4,.0,kk)+i*.42,DZ);k.rotation.y=Math.PI/2;});
   w10.visible=true;w10.position.set(.4,3.25,DZ);w7.visible=t>d*.6;w7.position.set(.4,2.8,DZ);camAt([-1.7,2.4,1.0],[.6,1.7,DZ],42);},
 // 5 비행기 문은 안쪽으로 먼저 당겨야 열림: 문이 살짝 안으로 들어오는 모습
 (t,d)=>{base();me.position.set(-.8,0,DZ-1.8);const k=Math.sin(clamp(t/d)*Math.PI);U.door.position.x=DX-k*.35;pull.visible=true;pull.position.set(1.2,1.6,DZ);camAt([-1.4,2.4,2.0],[1.6,1.5,DZ],38);},
 // 6 아무리 힘센 사람도 못 엶: 온 힘으로 당기는 밤티, 화면 흔들
 (t,d)=>{base();tug(t*1.4,1.6);me.scale.setScalar(1+Math.abs(Math.sin(t*9))*.05);wImp.visible=t>d*.5;wImp.position.set(1.2,2.9,DZ);const sh=shake(t,.04);camAt([-.8+sh[0],2.3+sh[1],3.0],[1.4,1.6,DZ],38);},
 // 7 시도만 해도 징역: 쇠창살이 쿵 내려옴
 (t,d)=>{base();me.position.set(1.0,0,DZ);me.rotation.set(0,-Math.PI/2,0);pose(me,{shock:1,armsUp:.5});cell.visible=true;const k=ease(clamp(t*2.2));cell.position.set(0,lerp(4,0,k),DZ-.9);cell.rotation.y=Math.PI/2;cell.position.x=.1;
   wJail.visible=k>.95;wJail.position.set(.4,3.0,DZ);camAt([-1.6,2.3,2.4],[.7,1.5,DZ],40);},
 // 8 비행기 문은 못 열고 감옥 문만 열림: 창살 문이 끼익 열렸다 닫힘
 (t,d)=>{base();me.position.set(1.0,0,DZ);me.rotation.set(0,-Math.PI/2,0);pose(me,{});cell.visible=true;cell.position.set(.1,0,DZ-.9);const k=clamp(t/d);cell.rotation.y=Math.PI/2-(k<.5?ease(k*2):ease((1-k)*2))*1.1;
   camAt([-1.7,2.3,2.4],[.7,1.5,DZ],40);},
];}
