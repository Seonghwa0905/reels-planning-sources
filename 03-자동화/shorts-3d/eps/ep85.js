// 벼락 칠 때 나무 밑에 숨으면 (산, 폭풍). 끝: 우산 높이 = 하늘에 주소
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,cyl,M,hemi}=c;
const MT=reg(PL.mountain());const U=MT.userData;
const me=makeCat();MT.add(me);
const clouds=[0,1,2,3,4].map(i=>{const k=PL.cloud(6,'#3c424c');k.position.set(-20+i*10,22+(i%2)*2,-12-(i%3)*6);MT.add(k);return k;});
const rain=new THREE.Group();MT.add(rain);const rm=new THREE.MeshBasicMaterial({color:'#c9d6e6',transparent:true,opacity:.5});for(let i=0;i<260;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(.02,.6,.02),rm);r.userData.p=[Math.random()*30-15,Math.random()*16,Math.random()*24-14];rain.add(r);}
const bolt=PL.bolt(16,'#e8f4ff');bolt.scale.set(3,1,3);MT.add(bolt);const side=PL.bolt(2.2,'#e8f4ff');side.scale.set(2,1,2);MT.add(side);
const umb=new THREE.Group();MT.add(umb);{const s=cyl(.03,.03,1.6,'#333',6);s.position.y=.8;umb.add(s);const top=new THREE.Mesh(new THREE.ConeGeometry(.9,.45,12,1,true),M('#e0332b',{side:THREE.DoubleSide}));top.position.y=1.7;umb.add(top);}
const stick=cyl(.03,.03,1.6,'#8a6a4b',6);MT.add(stick);
const X=[0,1].map(()=>{const x=PL.sprite('X','#ff4d4d',1.3);MT.add(x);return x;});
const arrow=PL.sprite('↓','#ffd166',1.4);MT.add(arrow);
const W=(t,c,h)=>{const w=PL.word(t,c,h);MT.add(w);return w;};
const wHike=W('등산 중 사고 1위','#ffd166',.45),w30=W('30분','#9be7a1',.8),wAddr=W('여기요!','#ffd166',.6);
const clock=PL.clock?PL.clock():null;if(clock){clock.scale.setScalar(.6);MT.add(clock);}
const ALL=[bolt,side,umb,stick,...X,arrow,wHike,w30,wAddr].concat(clock?[clock]:[]);
const BT=U.big.position;// 큰 나무 (-2.6,0,-2)
function base(t){only(MT);setTime('storm',[0,0,0]);bloom.strength=.4;hemi.intensity=.8;ALL.forEach(o=>o.visible=false);rain.visible=true;
 rain.children.forEach(r=>{const p=r.userData.p;r.position.set(p[0],((p[1]-t*14)%16+16)%16,p[2]);});me.visible=true;me.scale.setScalar(1.15);me.position.set(1,0,4);me.rotation.set(0,0,0);pose(me,{});}
const flash=(t,t0)=>{const k=t-t0;const on=k>0&&k<.5&&((k*14)|0)%2===0;hemi.intensity=on?4:.8;return k>0&&k<.9;};
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
return [
 // 1 천둥 번쩍, 밤티가 큰 나무 밑으로 뛰어감
 (t,d)=>{base(t);flash(t,.15);const k=ease(clamp(t/(d*.8)));me.position.set(lerp(3,BT.x+1.1,k),0,lerp(6,BT.z+1.2,k));me.rotation.set(0,lerp(-.6,-2.2,k),0);pose(me,{walk:k<1?t*12:0,shock:1});
   camAt([5.5,3.2,11],[-1,2.4,0],48);},
 // 2 벼락은 높이 솟은 곳에: 큰 나무 꼭대기로 쾅
 (t,d)=>{base(t);const on=flash(t,d*.3);bolt.visible=on;bolt.position.set(BT.x,BT.y+26,BT.z);bolt.userData.tick(t);me.position.set(BT.x+1.1,0,BT.z+1.2);pose(me,{shock:1,armsUp:.6});
   const sh=shake(t,on?.15:0);camAt([6+sh[0],5+sh[1],14],[BT.x,6,BT.z],50);},
 // 3 옆 사람에게 튐: 나무 줄기에서 밤티 쪽으로 옆번개
 (t,d)=>{base(t);const on=flash(t,d*.35);side.visible=on;side.position.set(BT.x+.3,2.6,BT.z+.3);side.rotation.z=Math.PI/2+.4;side.rotation.y=-.6;side.userData.tick(t);me.position.set(BT.x+1.4,0,BT.z+1.3);
   me.position.x+=on?Math.sin(t*80)*.08:0;pose(me,{shock:1,armsUp:on?1:.3});camAt([BT.x+4.2,2.6,BT.z+6],[BT.x+.6,2.2,BT.z],46);},
 // 4 등산하다가 가장 많이: 지팡이 든 등산 밤티
 (t,d)=>{base(t);me.position.set(.2,0,lerp(8,5,ease(t/d)));me.rotation.set(0,Math.PI,0);pose(me,{walk:t*9,armR:.8});stick.visible=true;stick.position.set(me.position.x-.9,.8,me.position.z+.2);stick.rotation.z=.2;
   wHike.visible=true;wHike.position.set(.2,3.5,me.position.z);camAt([.2,3.4,me.position.z-6],[.2,2.0,me.position.z],50);},
 // 5 낮은 곳, 건물 안으로: 산장 쪽으로 뛰어 들어감
 (t,d)=>{base(t);flash(t,d*.6);const k=ease(clamp(t/(d*.85)));const hp=U.hut.position;me.position.set(lerp(2,hp.x,k),0,lerp(3,hp.z-2.1,k));me.rotation.set(0,Math.atan2(hp.x-2,hp.z-2.1-3),0);pose(me,{walk:t*13});
   camAt([hp.x-6,3.4,hp.z-10],[hp.x-2,1.6,hp.z-3],50);},
 // 6 물웅덩이, 튀어나온 바위도 피하기: X 표시
 (t,d)=>{base(t);me.position.set(0,0,6);pose(me,{});const p=U.pud.position,r=U.rocks[0].position;X[0].visible=true;X[0].position.set(p.x,1.0,p.z);X[1].visible=t>d*.35;X[1].position.set(r.x,r.y+1.8,r.z);
   camAt([2,5,12],[3,.8,1],50);},
 // 7 천둥 그쳐도 30분 기다리기: 산장 문간에서 기다리는 밤티
 (t,d)=>{base(t);rain.visible=t<d*.4;const hp=U.hut.position;me.position.set(hp.x,0,hp.z-2.3);me.rotation.set(0,Math.PI,0);pose(me,{});w30.visible=true;w30.position.set(hp.x,4.6,hp.z-2.3);
   if(clock){clock.visible=true;clock.position.set(hp.x+1.6,3.4,hp.z-2.4);clock.userData.set&&clock.userData.set(t/d*30);}camAt([hp.x-1.2,2.6,hp.z-8.5],[hp.x,2.2,hp.z-2],46);},
 // 8 우산 높이 들기 = 하늘에 주소 알려 주기: 언덕 위 빨간 우산, 하늘이 겨눔
 (t,d)=>{base(t);me.position.set(0,0,2);me.rotation.set(0,0,0);pose(me,{armR:2.8,armL:-2.6});umb.visible=true;umb.position.set(-.75,2.4,2);const k=clamp(t/d);arrow.visible=true;arrow.position.set(-.75,lerp(9,6,ease(k))+Math.sin(t*6)*.15,2);
   wAddr.visible=k>.4;wAddr.position.set(-.75,lerp(9,6,ease(k))+1.2,2);const on=flash(t,d*.85);camAt([1.6,2.8,9.5],[-.3,3.2,2],52);},
];}
