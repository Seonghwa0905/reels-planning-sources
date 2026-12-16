// 로또 1등 되면 진짜 얼마 받을까 (복권 가게). 끝: 사야 받는다
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom,box,M}=c;
const LT=reg(PL.lotto());const U=LT.userData;
const me=makeCat();LT.add(me);
const tk=box(.9,.02,.55,'#fffdf5',.01);LT.add(tk);
const pile=PL.cash(80);LT.add(pile);const tax=PL.cash(40);LT.add(tax);
const W=(t,c,h)=>{const w=PL.word(t,c,h);LT.add(w);return w;};
const w1=W('1등!!','#ffd166',.9),wP=W('814만분의 1','#ffffff',.36),w20=W('20억','#ffd166',.9),w22=W('-22%','#ff6b6b',.7),w33=W('-33%','#ff4d4d',.8),w137=W('13억 7천','#9be7a1',.8),w6=W('세금 6억+','#ff6b6b',.45);
const qs=[0,1].map(()=>{const q=PL.sprite('?','#ffd166',.55);LT.add(q);return q;});
const conf=[];for(let i=0;i<40;i++){const b=box(.12,.02,.18,['#f2c14e','#e0533d','#3e8ed0','#43b05c'][i%4]);LT.add(b);conf.push(b);}
const ALL=[tk,pile,tax,w1,wP,w20,w22,w33,w137,w6,...qs,...conf];
function base(){only(LT);setTime('day');indoor('#2a2118');bloom.strength=.12;ALL.forEach(o=>o.visible=false);me.visible=true;me.position.set(0,0,.4);me.rotation.set(0,0,0);pose(me,{});
 pile.position.set(0,0,-.2);pile.scale.setScalar(1);pile.children.forEach(s=>s.visible=true);tax.position.set(5,0,0);tax.scale.setScalar(1);}
const spin=t=>{U.balls.children.forEach((b,i)=>{const p=b.userData.p;b.position.set(Math.sin(t*4+p[0])*.75,Math.sin(t*5.3+p[1])*.75,Math.cos(t*4.6+p[2])*.75);});};
const showPile=n=>{pile.visible=true;pile.children.forEach((s,i)=>s.visible=i<n);};
return [
 // 1 1등 당첨! 종이 들고 펄쩍, 꽃가루
 (t,d)=>{base();spin(t);me.position.y=Math.abs(Math.sin(t*7))*.5;pose(me,{shock:1,armsUp:1});tk.visible=true;tk.position.set(.95,2.6+me.position.y,.6);tk.rotation.set(Math.PI/2,0,.2);
   w1.visible=true;w1.position.set(0,4.4,.4);conf.forEach((b,i)=>{b.visible=true;const q=(t*.5+i/40)%1;b.position.set(Math.sin(i*7)*3,5.5-q*5.5,Math.cos(i*3)*1.5+.5);b.rotation.set(t*3+i,t*2,i);});
   camAt([0,2.6,7.2],[0,2.2,0],50);},
 // 2 확률 8백만 분의 1: 추첨기 공이 빙글빙글
 (t,d)=>{base();spin(t);me.position.set(-2.4,0,-.6);me.rotation.set(0,-.6,0);pose(me,{});wP.visible=true;wP.position.set(-4.6,4.0,-2.0);
   const k=ease(t/d);camAt([-4.6,2.9,lerp(4.2,3.0,k)],[-4.6,2.6,-2.6],50);},
 // 3 20억: 돈다발 산이 쌓임
 (t,d)=>{base();const k=ease(clamp(t/(d*.6)));showPile(Math.floor(k*80));me.position.set(.4,0,2.8);me.rotation.set(0,0,0);pose(me,{shock:1,armsUp:.6});
   w20.visible=true;w20.position.set(0,3.6,0);camAt([1,4.6,7.6],[.4,1.6,-.4],50);},
 // 4 3억까지 22%: 앞쪽 몇 다발이 빨갛게 빠짐
 (t,d)=>{base();showPile(80);const k=ease(clamp(t/(d*.6)));pile.children.forEach((s,i)=>{if(i<10){s.position.x=(i%5-2)*.95+k*7;}});me.position.set(.4,0,2.8);me.rotation.set(0,0,0);pose(me,{shock:1});
   w22.visible=true;w22.position.set(-.6,3.4,0);camAt([1,4.6,7.6],[.4,1.6,-.4],50);},
 // 5 3억 넘는 부분 33%: 한 층이 통째로 빠짐
 (t,d)=>{base();showPile(80);const k=ease(clamp(t/(d*.6)));pile.children.forEach((s,i)=>{if(i<10)s.position.x=(i%5-2)*.95+7;else if(i<35)s.position.x=(i%5-2)*.95+k*7;});me.position.set(.4,0,2.8);me.rotation.set(0,0,0);pose(me,{shock:1,armsUp:.3});
   w33.visible=true;w33.position.set(-.6,3.4,0);camAt([1,4.6,7.6],[.4,1.6,-.4],50);},
 // 6 손에 쥐는 돈 13억 7천: 남은 돈다발 앞의 밤티
 (t,d)=>{base();pile.children.forEach((s,i)=>{s.position.x=(i%5-2)*.95;s.visible=i>=35;});pile.visible=true;me.position.set(0,0,1.6);pose(me,{armsUp:.4});
   w137.visible=true;w137.position.set(0,4.0,.4);const k=ease(t/d);camAt([0,lerp(3.2,2.8,k),lerp(8.2,7,k)],[0,1.8,0],48);},
 // 7 세금만 6억+: 빠진 돈다발이 옆에 쌓인 산
 (t,d)=>{base();pile.children.forEach((s,i)=>{s.position.x=(i%5-2)*.95;s.visible=i>=35;});pile.visible=true;pile.position.set(-1.8,0,-.2);pile.scale.setScalar(.6);tax.visible=true;tax.position.set(1.8,0,-.2);tax.scale.setScalar(.6);tax.children.forEach((s,i)=>s.visible=i<35);
   me.position.set(0,0,2.6);me.rotation.set(0,0,0);pose(me,{shock:1});w6.visible=true;w6.position.set(1.4,3.0,0);camAt([0,4.4,8.4],[0,1.6,-.2],50);},
 // 8 일단 사야 받는다: 계산대 앞 빈손 밤티, 물음표
 (t,d)=>{base();spin(t);me.position.set(0,0,.2);me.rotation.set(0,0,0);pose(me,{armL:-.9,armR:.9});qs.forEach((q,i)=>{q.visible=true;q.position.set(-.7+i*1.4,3.2+Math.sin(t*5+i)*.1,.2);});
   const k=ease(t/d);camAt([0,lerp(2.6,2.4,k),lerp(6.4,5.2,k)],[0,1.8,-1],50);},
];}
