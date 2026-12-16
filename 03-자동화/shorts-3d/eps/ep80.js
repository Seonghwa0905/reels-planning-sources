// 하루에 커피 10잔 마시면 (사무실 책상). 끝: 다음 날 또 10잔, 무한 반복
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom,box,M,glow}=c;
const OF=reg(PL.office());const U=OF.userData;const DY=1.56;
const me=makeCat();OF.add(me);
const cups=[];for(let i=0;i<10;i++){const k=PL.cup();k.scale.setScalar(.9);OF.add(k);cups.push(k);}
const big=PL.cup();big.scale.setScalar(3.2);OF.add(big);
// 카페인 막대: 400mg 선 + 채워지는 막대
const bar=new THREE.Group();OF.add(bar);const frame=box(.9,4.2,.1,M('#ffffff',{transparent:true,opacity:.35}));frame.position.y=2.1;bar.add(frame);
const fill=new THREE.Mesh(new THREE.BoxGeometry(.8,1,.12),glow('#c98a4b',.5));bar.add(fill);const line=new THREE.Mesh(new THREE.BoxGeometry(1.3,.06,.14),glow('#ff4d4d',1.2));line.position.y=4.2/3.75*1;bar.add(line);
const W=(t,c,h)=>{const w=PL.word(t,c,h);OF.add(w);return w;};
const w10=W('10잔','#ffd166',.9),w400=W('400mg','#ff6b6b',.55),w150=W('150mg','#ffd166',.65),w25=W("2.5잔 = 하루치","#ffffff",.38),w4=W('x4','#ff4d4d',1.2),wDay=W('다음 날','#cfe8ff',.6);
const heart=PL.sprite('♥','#ff4d6d',1.0);OF.add(heart);const zz=PL.zzz();OF.add(zz);
const ALL=[...cups,big,bar,w10,w400,w150,w25,w4,wDay,heart,zz];
function base(){only(OF);setTime('day');indoor('#1e2228');bloom.strength=.15;ALL.forEach(o=>o.visible=false);
 me.visible=true;me.position.set(.3,0,.9);me.rotation.set(0,0,0);me.scale.setScalar(1.15);pose(me,{});U.chair.visible=false;}
const lineCups=(n)=>cups.forEach((k,i)=>{k.visible=i<n;k.position.set(-2.1+i*.47,DY,-.9+(i%2)*.25);});
const setBar=(mg)=>{bar.visible=true;const h=mg/400*(4.2/3.75)*1;fill.scale.y=Math.max(.001,h);fill.position.y=h/2;fill.material.color.set(mg>400?'#ff4d4d':'#c98a4b');fill.material.emissive.set(mg>400?'#ff4d4d':'#c98a4b');};
return [
 // 1 커피 10잔이 책상 위에 줄줄이: 밤티 눈 동그래짐
 (t,d)=>{base();const k=clamp(t/(d*.6));lineCups(Math.ceil(k*10));pose(me,{shock:1,armsUp:.3});w10.visible=k>=1;w10.position.set(0,4.4,-.6);
   const e=ease(t/d);camAt([0,lerp(3.4,3.0,e),lerp(7.6,6.2,e)],[0,1.9,-.2],50);},
 // 2 하루 권장량 400mg: 빨간 선이 있는 막대
 (t,d)=>{base();lineCups(10);bar.position.set(-2.6,0,.6);setBar(0);line.position.y=4.2/3.75;w400.visible=true;w400.position.set(-1.9,1.85,.8);me.rotation.set(0,-.4,0);
   camAt([-1.5,3.0,7.4],[-1.5,2.0,0],50);},
 // 3 아메리카노 한 잔 150mg: 커다란 컵 클로즈업
 (t,d)=>{base();big.visible=true;big.position.set(0,0,0);big.rotation.y=t*.4;w150.visible=true;w150.position.set(0,2.25,.6);me.visible=false;OF.userData.chair.position.set(0,0,9);
   camAt([0,2.2,4.6],[0,1.3,0],46);},
 // 4 두 잔 반이면 하루치: 막대가 400 선까지 차오름
 (t,d)=>{base();lineCups(10);cups.forEach((k,i)=>{if(i<3)k.position.y=DY+.6+Math.sin(t*3+i)*.03;});bar.position.set(-2.6,0,.6);const k=ease(clamp(t/(d*.6)));setBar(400*k);line.position.y=4.2/3.75;
   w25.visible=k>.95;w25.position.set(-1.2,3.9,.8);camAt([-1.5,3.0,7.4],[-1.5,2.0,0],50);},
 // 5 10잔이면 네 배: 막대가 천장까지 치솟아 빨개짐
 (t,d)=>{base();lineCups(10);bar.position.set(-2.6,0,.6);const k=ease(clamp(t/(d*.5)));setBar(lerp(400,1500,k));line.position.y=4.2/3.75;w4.visible=k>.9;w4.position.set(-1.4,4.6,.6);
   pose(me,{shock:1,armsUp:.8});camAt([-.8,3.4,8.0],[-1.0,2.6,0],54);},
 // 6 두근두근, 손 떨림, 잠이 안 옴
 (t,d)=>{base();lineCups(10);me.position.x=Math.sin(t*50)*.03;pose(me,{shock:1,armL:-.6+Math.sin(t*40)*.15,armR:.6-Math.sin(t*43)*.15});
   const b=1+Math.max(0,Math.sin(t*9))*.35;heart.visible=true;heart.scale.setScalar(.9*b);heart.position.set(1.4,3.4,1.0);
   const e=ease(t/d);camAt([lerp(1.2,.6,e),2.6,lerp(6.0,4.8,e)],[.3,1.9,.6],46);},
 // 7 다음 날 피곤해서 또 한 잔: 해 뜰 무렵, 졸린 밤티가 컵을 집음
 (t,d)=>{base();setTime('sunset');indoor('#3a2a20');lineCups(1);me.userData.eyes.forEach(e=>e.scale.set(1.3,.35,1));pose(me,{armR:lerp(.4,1.4,ease(clamp(t/d)))});
   zz.visible=true;zz.position.set(1.1,3.2,1.0);zz.children.forEach((z,i)=>{const q=(t*.6+i/3)%1;z.position.set(q*.4,q*1.2,0);z.material.opacity=1-q;});
   wDay.visible=t<d*.5;wDay.position.set(0,4.4,-.6);camAt([1.4,2.8,6.2],[.3,1.9,.2],48);},
 // 8 커피 10잔의 하루가 다시 시작: 컵이 하나씩 다시 늘어남 (1장면과 같은 구도)
 (t,d)=>{base();const k=clamp(t/(d*.7));lineCups(1+Math.floor(k*9));me.userData.eyes.forEach(e=>e.scale.set(1,1,1));pose(me,{shock:1});
   camAt([0,3.4,7.6],[0,1.9,-.2],50);},
];}
