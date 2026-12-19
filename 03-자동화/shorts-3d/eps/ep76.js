// 지하철 선로에 폰을 떨어뜨리면 (지하철 승강장). 끝: 길 알려 줄 폰은 선로 위에서 길 안내 중
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,indoor,bloom,box,M,glow}=c;
const SW=reg(PL.subway());const U=SW.userData;const PY=U.PY;
const me=makeCat();SW.add(me);
const st=PL.tint(makeCat(),'#2f4b7c',.7);SW.add(st);
{const cp=new THREE.Mesh(new THREE.CylinderGeometry(.42,.46,.22,20),M('#1d2b45'));cp.position.set(0,1.42,0);st.userData.torso.add(cp);const br=box(.5,.04,.3,'#1d2b45',.02);br.position.set(0,1.33,.42);st.userData.torso.add(br);}
const ph=PL.phone();ph.scale.setScalar(.22);SW.add(ph);
const nav=new THREE.Mesh(new THREE.PlaneGeometry(.96,1.92),new THREE.MeshBasicMaterial({color:'#3f8fe8'}));nav.position.z=.08;ph.add(nav);
const arrow=PL.sprite('↑','#ffffff',.25);SW.add(arrow);
const tg=PL.tongs();SW.add(tg);
const wNo=PL.word('금지!','#ff4d4d',.6);SW.add(wNo);const w2m=PL.word('2m','#ffd166',.45);SW.add(w2m);const wLate=PL.word('운행 끝난 뒤','#cfe8ff',.4);SW.add(wLate);
const qs=[0,1,2].map(()=>{const q=PL.sprite('?','#ffd166',.5);SW.add(q);return q;});
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
const D=U.doors[4];// 4-1 문 (x=2)
const PX=D.x+.35,PZ=.7;
function base(){only(SW);U.map.material.color.set('#8a8a8a');indoor('#0d1015');bloom.strength=.25;[st,tg,wNo,w2m,wLate,arrow,...qs].forEach(o=>o.visible=false);nav.visible=true;
 U.train.visible=true;U.train.position.x=0;U.doors.forEach(o=>{o.L.position.x=o.x-.45;o.R.position.x=o.x+.45;});ph.visible=true;ph.position.set(PX,.22,PZ);ph.rotation.set(-Math.PI/2,0,.4);
 me.visible=true;me.position.set(D.x,PY,-1.2);me.rotation.set(0,Math.PI,0);pose(me,{});st.position.set(-3,PY,-3);st.rotation.set(0,Math.PI/2,0);pose(st,{});}
const openD=(k)=>{D.L.position.x=D.x-.45-k*.85;D.R.position.x=D.x+.45+k*.85;};
return [
 // 1 내리다가 폰이 틈으로 쏙: 열린 문에서 나오는 밤티, 손에서 폰이 미끄러져 선로로
 (t,d)=>{base();openD(1);const T0=d*.42;const k=ease(clamp(t/T0));me.position.set(D.x,PY,lerp(1.0,.15,k));pose(me,{walk:t<T0?t*10:0,armR:1.1});
   const f=clamp((t-T0)/(d*.28));if(t<T0){ph.position.set(D.x+.42,PY+1.05,me.position.z-.42);ph.rotation.set(0,Math.PI,0);}
   else{ph.position.set(lerp(D.x+.42,PX,f),lerp(PY+1.05,.22,f*f),lerp(me.position.z-.42,PZ,f));ph.rotation.set(lerp(0,-Math.PI/2,f)+f*6.28,lerp(Math.PI,0,f),.4*f);pose(me,{shock:1,armsUp:.7});}
   U.train.position.x=0;if(t<T0)camAt([D.x+2.4,PY+1.9,-4.2],[D.x+.1,PY+1.0,.2],46);else camAt([D.x+2.3,PY+1.2,-.6],[PX-.1,.35,PZ],46);},
 // 2 절대 내려가면 안 돼요: 다음 열차가 불빛과 함께 들어옴
 (t,d)=>{base();openD(0);const k=clamp(t/d);U.train.position.x=lerp(-34,-6,ease(k));me.position.set(D.x,PY,-.9);pose(me,{shock:1,armL:-1.2,armR:1.2});wNo.visible=true;wNo.position.set(D.x,PY+3.3,-.8);
   const sh=shake(t,k>.6?.04:0);camAt([D.x+4+sh[0],PY+2.4+sh[1],-6.8],[D.x-2.5,PY+.8,.6],52);},
 // 3 스크린도어 번호를 기억: 문 위 4-1 번호로 카메라가 다가감, 밤티가 가리킴
 (t,d)=>{base();openD(0);U.train.visible=false;me.position.set(D.x+2,PY,-1.6);me.rotation.set(0,Math.PI*.85,0);pose(me,{armL:2.4});const k=ease(t/d);
   camAt([D.x+lerp(.8,.2,k),PY+lerp(1.6,2.3,k),lerp(-7,-4.2,k)],[D.x+.3,PY+lerp(1.6,2.4,k),0],lerp(50,34,k));},
 // 4 역무원에게 알리기: 역무원이 달려옴, 밤티가 손 흔듦
 (t,d)=>{base();openD(0);U.train.visible=false;st.visible=true;const k=ease(clamp(t/(d*.7)));st.position.set(lerp(-5,D.x-1.1,k),PY,-1.4);pose(st,{walk:k<1?t*12:0});
   me.position.set(D.x+.4,PY,-1.3);me.rotation.set(0,-Math.PI/2-.3,0);pose(me,{wave:t*8});camAt([D.x+.6,PY+2.2,-7.2],[D.x-1.2,PY+1.1,-1.2],50);},
 // 5 2미터 집게: 역무원이 긴 집게를 꺼내 들어 보임
 (t,d)=>{base();openD(0);U.train.visible=false;st.visible=true;st.position.set(D.x-1.1,PY,-1.6);st.rotation.set(0,Math.PI,0);tg.visible=true;const k=ease(clamp(t*1.5));
   tg.position.set(D.x-.6,PY+lerp(-1.6,.2,k),-2.2);tg.rotation.set(0,0,.05);pose(st,{armR:.3});me.position.set(D.x+.9,PY,-1.5);me.rotation.set(0,Math.PI-.5,0);pose(me,{shock:1});
   w2m.visible=k>.8;w2m.position.set(D.x-.1,PY+1.9,-3.2);camAt([D.x,PY+2.1,-7.4],[D.x-.1,PY+1.1,-1.2],50);},
 // 6 운행 끝난 밤늦게: 불이 어두워지고 역무원이 문을 열고 집게로 폰을 집음
 (t,d)=>{base();U.train.visible=false;bloom.strength=.15;indoor('#05070a');openD(1);me.visible=false;st.visible=true;st.position.set(D.x-.9,PY,-.6);st.rotation.set(0,0,0);pose(st,{armR:1.4});
   const k=ease(clamp(t/(d*.6)));tg.visible=true;tg.position.set(PX-.2,lerp(PY+.2,.1,k),lerp(-.3,PZ-.05,k));tg.rotation.set(lerp(0,-.35,k),0,0);
   const up=clamp((t-d*.65)/(d*.3));ph.position.y=.22+up*1.2;ph.position.z=PZ-up*.9;wLate.visible=true;wLate.position.set(D.x,PY+3.2,-.6);camAt([D.x+2.4,PY+1.5,-1.1],[PX,.4,PZ-.1],52);},
 // 7 오늘은 폰 없이 집에: 텅 빈 손으로 벤치에 앉은 밤티
 (t,d)=>{base();U.train.visible=false;me.position.set(6,PY+.6,-6.4);me.rotation.set(0,0,0);pose(me,{});me.userData.eyes.forEach(e=>e.scale.set(1.3,.4,1));
   camAt([lerp(6.4,6.2,t/d),PY+1.8,lerp(-2.2,-2.8,t/d)],[6,PY+1.2,-6.4],42);},
 // 8 길 알려 줄 폰은 선로 위: 노선도 앞에서 헤매는 밤티 → 선로 위 폰이 길 안내 중
 (t,d)=>{base();U.train.visible=false;const half=t<d*.55;
   if(half){me.position.set(-6.3,PY,-5.9);me.rotation.set(0,Math.PI+.6,0);pose(me,{});qs.forEach((q,i)=>{q.visible=true;q.position.set(-7.8+i*.8,PY+2.4+Math.sin(t*5+i)*.1,-6.3);});
     camAt([-4.4,PY+2.1,-2.2],[-7.2,PY+1.7,-7.6],48);}
   else{nav.visible=true;arrow.visible=true;arrow.position.set(PX,.75+Math.sin(t*6)*.04,PZ);camAt([PX+.7,.95,PZ+1.3],[PX,.25,PZ],40);}},
];}
