// 바다에서 먼바다로 밀려간다면 (이안류, 해수욕장). 끝: 수영 금지 깃발
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom}=c;
const BC=reg(PL.beach());const U=BC.userData;
const me=makeCat();BC.add(me);
const arr=[0,1,2,3,4].map(()=>{const a=PL.sprite('↑','#ffffff',1.0);a.material.depthTest=true;a.material.transparent=true;BC.add(a);return a;});
const side=PL.sprite('→','#9be7a1',1.4);BC.add(side);
const W=(t,c,h)=>{const w=PL.word(t,c,h);BC.add(w);return w;};
const wRip=W('이안류','#ffffff',1.8),w2=W('초속 2m+','#ffd166',.8),wNo=W('수영 금지','#ff4d4d',.6),wX=W('X','#ff4d4d',1.2);
const sw=[0,1].map(()=>{const s=PL.sprite('!','#ffd166',.5);BC.add(s);return s;});
const ALL=[...arr,side,wRip,w2,wNo,wX,...sw];
function base(t){only(BC);setTime('day');bloom.strength=.15;ALL.forEach(o=>o.visible=false);U.seaT.offset.set(0,(t*.05)%1);
 U.foam.forEach((f,i)=>{f.position.z=-1-i*3+Math.sin(t*1.2+i)*.4;});U.flags.forEach((f,i)=>{f.rotation.y=Math.sin(t*6+i)*.25;});
 me.visible=true;me.scale.setScalar(1.15);me.rotation.set(0,0,0);pose(me,{});}
const swim=(t,y=-1.05)=>{me.position.y=y+Math.sin(t*3)*.06;};
const ripArrows=(t)=>arr.forEach((a,i)=>{a.visible=true;const q=(t*.5+i/5)%1;a.position.set(0,.3,-12-q*14);a.material.opacity=1-q;});
return [
 // 1 몸이 먼바다로 쭉: 해변 쪽 카메라, 밤티가 뒤로 쭉 밀려감
 (t,d)=>{base(t);const k=ease(clamp(t/d));me.position.set(0,0,lerp(-3,-12,k));swim(t);pose(me,{shock:1,armsUp:.9+Math.sin(t*12)*.1});
   sw.forEach((s,i)=>{s.visible=true;s.position.set(me.position.x-.6+i*1.2,1.9,me.position.z);});camAt([0,2.6,lerp(5,3,k)],[0,.6,me.position.z],46);},
 // 2 이안류: 위에서 본 바다, 가운데 어두운 물길로 화살표가 빠져나감
 (t,d)=>{base(t);me.visible=false;ripArrows(t);wRip.visible=true;wRip.position.set(0,6,-8);camAt([0,26,10],[0,0,-10],48);},
 // 3 초속 2m+: 물길 따라 휙 밀리는 밤티
 (t,d)=>{base(t);ripArrows(t);me.position.set(0,0,-4-((t*2.2)%10));swim(t);pose(me,{shock:1,armsUp:.7});w2.visible=true;w2.position.set(0,4.2,me.position.z);
   camAt([5,4,me.position.z+5],[0,.4,me.position.z],50);},
 // 4 해변으로 똑바로 헤엄치면 힘만 빠짐: 열심히 헤엄치는데 뒤로 밀림
 (t,d)=>{base(t);ripArrows(t);me.rotation.set(0,0,0);me.position.set(0,0,-8-t*.4);swim(t);pose(me,{armL:-1.2-Math.sin(t*10)*1.2,armR:1.2+Math.sin(t*10)*1.2,shock:1});
   sw.forEach((s,i)=>{s.visible=t>d*.4;s.position.set(-.6+i*1.2,1.9,me.position.z);});camAt([0,2.2,me.position.z+5.5],[0,.6,me.position.z],46);},
 // 5 해변과 나란히: 위에서, 밤티가 옆으로 빠져나와 해변으로
 (t,d)=>{base(t);ripArrows(t);const k=clamp(t/d);const x=lerp(0,6,ease(clamp(k*1.6)));const z=k<.6?-9:lerp(-9,-3,ease((k-.6)/.4));me.position.set(x,0,z);swim(t,-.9);me.rotation.set(0,k<.6?-Math.PI/2:0,0);
   pose(me,{armL:-1.4-Math.sin(t*9),armR:1.4+Math.sin(t*9)});side.visible=k<.6;side.position.set(3.2,1.2,-9);camAt([2,20,4],[2,0,-8],50);},
 // 6 둥둥 뜨기: 누워서 떠 있는 밤티
 (t,d)=>{base(t);me.position.set(0,-.35+Math.sin(t*2)*.08,-6);me.rotation.set(-Math.PI/2+.25,0,Math.sin(t*1.5)*.1);pose(me,{armL:-1.3,armR:1.3});camAt([2.8,3.4,-2.6],[0,0,-6.2],46);},
 // 7 손 흔들어 알리기: 뒤로 구조대 망루
 (t,d)=>{base(t);me.position.set(0,0,-6);me.rotation.set(0,Math.PI,0);swim(t,-.6);pose(me,{armsUp:1,armL:-2.5-Math.sin(t*10)*.4,armR:2.5+Math.sin(t*10)*.4});
   camAt([-3,2.6,-12],[3,.9,-2],52);},
 // 8 수영 금지 깃발이면 아예 안 들어감: 모래 위 밤티가 빨간 깃발 보고 끄덕
 (t,d)=>{base(t);me.position.set(-6.4,0,6);me.rotation.set(0,-2.4,0);pose(me,{});me.userData.head&&(me.userData.head.rotation.x=Math.sin(t*5)*.15);
   wNo.visible=true;wNo.position.set(-7.5,4.0,4);wX.visible=t>d*.5;wX.position.set(-2,1.6,-4);camAt([-3.4,2.8,10.5],[-7,2,4],48);},
];}
