// 엘리베이터에 갇힌다면 (엘리베이터 안). 끝: 화장실이 급해지는 밤티
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom}=c;
const EL=reg(PL.elevator());const U=EL.userData;const D=U.D;
const me=makeCat();EL.add(me);
const ph=PL.phone();ph.scale.setScalar(.22);EL.add(ph);
const warn=PL.sprite('!','#ff4d4d',.9);EL.add(warn);
const sw=[0,1,2].map(()=>{const s=PL.sprite('!','#5bb8ff',.45);EL.add(s);return s;});
const air=PL.steam(10,'#dff3ff');EL.add(air);
const wOK=PL.word('질식 걱정 X','#9be7a1',.45);EL.add(wOK);
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
function base(){only(EL);setTime('day');indoor('#0b0c0e');bloom.strength=.18;[ph,warn,wOK,air,...sw].forEach(o=>o.visible=false);
 U.dL.position.x=-.62;U.dR.position.x=.62;U.light.material.emissiveIntensity=.8;U.pl.intensity=7;U.bell.material.emissiveIntensity=.6;
 me.visible=true;me.position.set(0,0,-.4);me.rotation.set(0,0,0);pose(me,{});}
const doorsOpen=k=>{U.dL.position.x=-.62-k*.5;U.dR.position.x=.62+k*.5;};
return [
 // 1 덜컹! 흔들리며 멈춤, 불 깜빡
 (t,d)=>{base();const j=t<.9?1-t/.9:0;const fl=(t>.2&&t<1.1)&&Math.sin(t*70)>0;U.light.material.emissiveIntensity=fl?.1:.8;U.pl.intensity=fl?1.5:7;
   me.position.y=Math.abs(Math.sin(t*14))*.25*j;pose(me,{shock:1,armsUp:.6});const sh=shake(t,.12*j);
   camAt([2.4+sh[0],3.9+sh[1],2.8],[0,1.3,-.8],58);},
 // 2 문을 억지로 열고 싶다: 문 앞에서 두 손으로 벌리는 밤티
 (t,d)=>{base();me.position.set(0,0,2.1);me.rotation.set(0,Math.PI,0);const k=clamp(t/d);pose(me,{armL:-1.5-Math.sin(t*9)*.1,armR:1.5+Math.sin(t*9)*.1});doorsOpen(.12*ease(k));
   camAt([2.2,3.6,-2.6],[0,1.8,2.4],56);},
 // 3 억지로 열면 위험: 틈 너머 층 사이 콘크리트, 밤티가 놀라 물러섬
 (t,d)=>{base();doorsOpen(.55);const k=ease(clamp(t/(d*.4)));me.position.set(-1.2,0,lerp(2.1,.6,k));me.rotation.set(0,Math.PI,0);pose(me,{shock:1,armsUp:.4});
   warn.visible=true;warn.position.set(0,3.6+Math.sin(t*6)*.08,D/2-.2);camAt([-2.4,3.4,-2.4],[0,2.0,2.8],54);},
 // 4 비상 버튼: 빨간 버튼이 깜빡, 밤티가 누름
 (t,d)=>{base();me.position.set(1.9,0,.9);me.rotation.set(0,Math.PI/2+.3,0);const k=ease(clamp(t/(d*.4)));pose(me,{armR:lerp(.35,2.2,k)});
   U.bell.material.emissiveIntensity=.6+(k>.9?Math.abs(Math.sin(t*8))*2.2:0);camAt([-.6,3.4,-.6],[3.1,2.7,2.3],48);},
 // 5 119 + 승강기 번호 7자리: 폰 든 밤티, 번호판 쪽으로 카메라
 (t,d)=>{base();me.position.set(1.5,0,-.2);me.rotation.set(0,Math.PI/2+.5,0);pose(me,{armL:-2.4});ph.visible=true;ph.position.set(1.75,2.35,-.5);ph.rotation.set(0,Math.PI/2,0);
   const k=ease(clamp((t-d*.35)/(d*.5)));camAt([lerp(-1.2,1.6,k),lerp(3.0,1.6,k),lerp(-1.0,2.3,k)],[3.2,lerp(2.0,1.55,k),2.3],lerp(55,34,k));},
 // 6 질식 걱정 없음: 천장 틈으로 바람이 솔솔, 밤티가 숨 크게
 (t,d)=>{base();air.visible=true;air.children.forEach((m,i)=>{const q=(t*.35+i/10)%1;m.position.set(Math.sin(i*2)*1.2,5.2-q*3,Math.cos(i*3)*.8);m.material.opacity=.4*(1-q);});
   const br=1+Math.sin(t*3)*.04;me.scale.set(1.15*br,1.15*br,1.15*br);pose(me,{armsUp:.15});wOK.visible=t>d*.45;wOK.position.set(0,4.4,0);camAt([2.2,3.6,2.8],[0,2.0,-.8],56);},
 // 7 자세 낮추고 손잡이 잡고 기다림
 (t,d)=>{base();me.position.set(2.35,0,-.6);me.rotation.set(0,-Math.PI/2,0);pose(me,{squat:1,armL:-1.1});me.scale.setScalar(1.15);camAt([-2.0,3.0,2.7],[1.8,1.3,-.8],54);},
 // 8 그런데 화장실이 급해짐: 다리 꼬고 꿈틀, 땀방울
 (t,d)=>{base();me.scale.setScalar(1.15);me.position.set(Math.sin(t*9)*.06,0,0);me.rotation.set(0,0,0);pose(me,{shock:1,squat:.4,armL:-.2,armR:.2});
   me.userData.lL.rotation.z=.25;me.userData.lR.rotation.z=-.25;sw.forEach((s,i)=>{s.visible=true;s.position.set(-.8+i*.8,3.0+((t*.8+i*.3)%1)*-.6,.2);});
   const k=ease(t/d);camAt([lerp(2.2,1.0,k),lerp(3.6,3.0,k),lerp(2.9,2.2,k)],[0,1.5,-.2],lerp(58,50,k));},
];}
