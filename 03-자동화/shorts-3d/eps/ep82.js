// 라면 국물까지 다 마시면 (부엌 식탁, 밤). 끝: 이미 밥을 말아 버림
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom,box,cyl,ball,M,glow}=c;
const KT=reg(PL.kitchen());const U=KT.userData;const TY=U.TY;
const me=makeCat();KT.add(me);
const pot=PL.pot();KT.add(pot);
const bowl=new THREE.Group();KT.add(bowl);{const b=new THREE.Mesh(new THREE.SphereGeometry(.45,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),M('#f4f1ea',{side:THREE.DoubleSide}));b.position.y=.45;bowl.add(b);const r=ball(.38,M('#ffffff',{roughness:.9}),14);r.scale.y=.5;r.position.y=.42;bowl.add(r);}
const salt=[];for(let i=0;i<60;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.06),M('#ffffff',{roughness:.3}));KT.add(s);salt.push(s);}
const bar=new THREE.Group();KT.add(bar);const frm=box(.9,4,.1,M('#ffffff',{transparent:true,opacity:.35}));frm.position.y=2;bar.add(frm);const fill=new THREE.Mesh(new THREE.BoxGeometry(.8,1,.12),glow('#ff8a3d',.5));bar.add(fill);
const W=(t,c,h)=>{const w=PL.word(t,c,h);KT.add(w);return w;};
const w19=W('1,930mg','#ffd166',.7),wDay=W('하루 2,000mg','#ff6b6b',.42),wPuff=W('퉁퉁','#ffb3c7',.8),wOops=W('...','#ffffff',.9);
const drops=[0,1,2].map(()=>{const s=PL.sprite('!','#ffd166',.5);KT.add(s);return s;});
const ALL=[bowl,...salt,bar,w19,wDay,wPuff,wOops,...drops];
function base(){only(KT);setTime('day');indoor('#140f0c');bloom.strength=.1;ALL.forEach(o=>o.visible=false);pot.visible=true;pot.position.set(0,TY,.1);pot.rotation.set(0,0,0);pot.userData.soup.position.y=.42;pot.userData.nd.visible=true;
 me.visible=true;me.position.set(2.3,0,.5);me.rotation.set(0,-Math.PI/2+.6,0);me.scale.setScalar(1.15);pose(me,{});me.userData.head&&me.userData.head.scale.set(1,1,1);}
const setBar=(v)=>{bar.visible=true;const h=v*3.6;fill.scale.y=Math.max(.001,h);fill.position.y=h/2;};
return [
 // 1 국물 한 방울까지 원샷: 냄비를 들고 벌컥벌컥
 (t,d)=>{base();const k=ease(clamp(t/(d*.5)));pot.position.set(lerp(0,1.55,k),lerp(TY,2.55,k),lerp(.1,.75,k));pot.rotation.set(0,0,lerp(0,1.0,k));pose(me,{armL:-2.2*k-.35,armR:2.2*k+.35});
   pot.userData.soup.position.y=lerp(.42,.08,clamp((t-d*.5)/(d*.4)));pot.userData.nd.visible=t<d*.55;camAt([.2,3.0,6.4],[1.4,2.1,.3],50);},
 // 2 라면 한 그릇 나트륨 1,930mg: 냄비 위로 소금 알갱이가 와르르
 (t,d)=>{base();me.visible=false;salt.forEach((s,i)=>{s.visible=true;const q=(t*.6+i/60)%1;s.position.set(Math.sin(i*7)*.5,TY+2.4-q*2,.1+Math.cos(i*3)*.5);s.rotation.set(t+i,t*2,i);});
   w19.visible=true;w19.position.set(0,TY+2.8,.1);camAt([0,TY+2.2,3.4],[0,TY+.9,0],46);},
 // 3 하루 권장량 2,000mg 거의 다: 막대가 한 그릇만으로 거의 꽉
 (t,d)=>{base();bar.position.set(-1.9,TY,-.3);setBar(.965*ease(clamp(t/(d*.6))));wDay.visible=true;wDay.position.set(-.3,TY+4.0,-.2);const ln=box(1.3,.05,.14,'#ff4d4d');ln.position.set(0,3.6,0);bar.add(ln);
   pose(me,{shock:1});camAt([.2,3.8,10.2],[.2,2.5,0],52);bar.remove(ln);},
 // 4 나트륨은 국물에 잔뜩: 국물 클로즈업, 소금 반짝
 (t,d)=>{base();me.visible=false;salt.forEach((s,i)=>{s.visible=i<30;s.position.set(Math.sin(i*7)*.55,TY+.45+Math.sin(t*3+i)*.02,.1+Math.cos(i*3)*.55);});const e=ease(t/d);camAt([0,lerp(TY+2.4,TY+1.6,e),lerp(2.6,1.6,e)],[0,TY+.4,.1],44);},
 // 5 국물만 남겨도 확 줄어듦: 면만 건져 먹고 국물 남김, 막대가 쑥 내려감
 (t,d)=>{base();pose(me,{armL:-1.2});bar.position.set(-1.9,TY,-.3);setBar(lerp(.965,.4,ease(clamp(t/(d*.6)))));pot.userData.nd.visible=t<d*.4;
   camAt([.2,3.8,10.2],[.2,2.5,0],52);},
 // 6 다음 날 얼굴이 퉁퉁: 아침, 부은 얼굴 밤티
 (t,d)=>{base();setTime('day');indoor('#3a2f26');pot.visible=false;me.rotation.set(0,0,0);me.position.set(0,0,1.8);const k=ease(clamp(t/(d*.5)));const hd=me.userData.head;if(hd)hd.scale.set(1+k*.25,1+k*.12,1+k*.2);
   me.userData.eyes.forEach(e=>e.scale.set(1.2,.4,1));wPuff.visible=k>.9;wPuff.position.set(0,4.4,1.8);camAt([0,3.0,6],[0,2.4,1.8],44);},
 // 7 그럼 국물은 남기면 되겠다: 숟가락 내려놓고 끄덕
 (t,d)=>{base();pose(me,{armsUp:.15});const hd=me.userData.head;if(hd)hd.rotation.x=Math.sin(t*5)*.12;camAt([1.0,3.0,6.8],[1.5,2.1,.3],48);},
 // 8 그런데 이미 밥을 말았다: 밥 한 공기가 국물에 풍덩, 머쓱
 (t,d)=>{base();bowl.visible=true;const k=ease(clamp(t/(d*.4)));bowl.position.set(lerp(1.4,.2,k),TY+lerp(.0,1.0,k),lerp(.4,.1,k));bowl.rotation.z=lerp(0,2.4,k);
   pose(me,{armR:1.4});wOops.visible=t>d*.55;wOops.position.set(2.3,4.2,.5);drops.forEach((s,i)=>{s.visible=t>d*.55;s.position.set(1.7+i*.6,3.5+((t+i*.3)%1)*-.4,.7);});camAt([1.0,3.0,6.8],[1.4,2.0,.3],48);},
];}
