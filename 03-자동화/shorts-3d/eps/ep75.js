// 제야의 종 바로 밑에서 들으면 (보신각, 밤). 끝: 인파에 밀려 종소리도 못 듣는 밤티
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,M,glow}=c;
const BG=reg(PL.bosingak());const U=BG.userData;const T=U.top;
const SW=reg(PL.subway());
const me=makeCat();BG.add(me);
const els=[0,1,2].map(i=>{const e=PL.elephant();e.scale.setScalar(.9);BG.add(e);return e;});
const w20=PL.word('약 20톤','#ffd166',1.0);BG.add(w20);const wD=PL.word('덩~','#ffffff',.9);BG.add(wD);const wS=PL.word('안전요원 800+','#ffd400',.6);BG.add(wS);
const waves=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1.6,.05,8,48),new THREE.MeshBasicMaterial({color:'#ffe7a8',transparent:true,opacity:.6}));r.rotation.x=Math.PI/2;BG.add(r);return r;});
const vests=[];U.crowd.children.forEach((p,i)=>{if(i%9===0){p.children[0].material=p.children[0].material.clone();vests.push(p);}});
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
function base(){only(BG);setTime('night',[0,0,0]);bloom.strength=.3;els.forEach(e=>e.visible=false);[w20,wD,wS].forEach(o=>o.visible=false);waves.forEach(w=>w.visible=false);
 U.log.position.x=-4.4;U.bell.rotation.set(0,0,0);me.visible=true;me.position.set(0,T,2.4);me.rotation.set(0,0,0);pose(me,{});vests.forEach(p=>p.children[0].material.color.set('#2b2d42'));}
const strike=(t,t0)=>{const k=t-t0;U.log.position.x=-4.4+(k<0?Math.min(0,k*0)+(-Math.sin(clamp((t0-t)/.8)*Math.PI)*0):0);
 // 뒤로 당겼다가 쾅
 const back=clamp(t/t0);U.log.position.x=k<0?-4.4-Math.sin(back*Math.PI/2)*1.2:-4.4-1.2+Math.min(1.2+.12,k*9);U.log.rotation.z=k<0?back*.15:0;
 if(k>0){U.bell.rotation.z=Math.sin(k*30)*.01*Math.exp(-k*2);waves.forEach((w,i)=>{const q=(k*.9+i/3)%1;w.visible=true;w.position.set(0,4.4,0);w.scale.setScalar(1+q*5);w.material.opacity=.55*(1-q);});}
 return k;};
return [
 // 1 자정, 보신각 종 바로 밑에 선 밤티가 올려다봄
 (t,d)=>{base();U.crowd.userData.tick(t);me.rotation.x=0;pose(me,{});me.userData.torso.rotation.x=-.25;
   camAt([0,lerp(3.6,3.3,ease(t/d)),lerp(10,7.6,ease(t/d))],[0,4.0,0],46);},
 // 2 20톤 = 코끼리 세 마리: 광장에 코끼리 셋이 쿵쿵 나타남
 (t,d)=>{base();U.crowd.userData.tick(t);els.forEach((e,i)=>{const k=ease(clamp((t-.3-i*.35)*3));e.visible=k>0;e.position.set(-3.6+i*3.6,lerp(5,0,k),5.6);e.rotation.y=-Math.PI/2+.25;});
   w20.visible=true;w20.position.set(0,10.4,2);camAt([0,6.5,21],[0,4,3],46);},
 // 3 나무 기둥으로 치면 덩: 당목이 뒤로 갔다가 쾅, 화면 흔들
 (t,d)=>{base();const k=strike(t,d*.4);wD.visible=k>0;wD.position.set(1.8,6.4,1);wD.scale.set(.9*3.2*(1+Math.min(.3,k)),.9*(1+Math.min(.3,k)),1);
   const sh=shake(t,k>0?Math.max(0,.12-k*.08):0);camAt([.2+sh[0],4.6+sh[1],7.4],[-1.4,4.4,0],44);},
 // 4 바닥과 가슴까지 진동: 밤티가 덜덜, 물결이 퍼짐
 (t,d)=>{base();const k=strike(t+1,.5);me.position.set(Math.sin(t*55)*.03,T,2.3);pose(me,{shock:1,armsUp:.3});
   const sh=shake(t,.03);camAt([0+sh[0],3.9+sh[1],6.4],[0,3.5,2.3],40);},
 // 5 진짜 문제는 종소리가 아니에요: 카메라가 위로 쭉 빠지며 인파가 드러남
 (t,d)=>{base();U.crowd.userData.tick(t,1.5);const k=ease(t/d);camAt([lerp(3,6,k),lerp(4,26,k),lerp(7,26,k)],[0,lerp(3.5,0,k),lerp(0,4,k)],lerp(44,52,k));},
 // 6 사람으로 꽉 + 안전요원 8백 명: 노란 조끼들이 켜짐
 (t,d)=>{base();U.crowd.userData.tick(t,1.6);const k=clamp(t*1.5);vests.forEach((p,i)=>p.children[0].material.color.set(i/vests.length<k?'#ffd400':'#2b2d42'));wS.visible=k>.5;wS.position.set(0,12,8);
   camAt([lerp(-8,8,t/d),20,28],[0,0,6],50);},
 // 7 종각역 무정차: 승강장 옆을 열차가 쌩 지나감
 (t,d)=>{only(SW);c.indoor('#0d1015');bloom.strength=.3;const S=SW.userData;S.train.position.x=lerp(-30,30,t/d);S.doors.forEach(o=>{o.L.position.x=o.x-.45;o.R.position.x=o.x+.45;});
   camAt([-3,S.PY+1.8,-5.5],[2,S.PY+1,1.5],54);},
 // 8 종 치는 사람만 밑에, 우리는 인파에 밀려…: 인파 속 밤티가 이리저리 밀림, 멀리 종각
 (t,d)=>{base();U.crowd.userData.tick(t,2);me.position.set(3+Math.sin(t*2.2)*1.2,0,20+Math.cos(t*1.7)*.6);me.rotation.set(0,Math.sin(t*3)*.4,Math.sin(t*4)*.15);pose(me,{shock:1,armsUp:.6});
   camAt([lerp(4.5,3.8,t/d),2.6,lerp(25.5,24.5,t/d)],[3,.4,17],46);},
];}
