// 애인이 내 친구랑 손잡는 걸 봤다면 (카페). 문장마다 화면이 말을 따라감. 마지막: 탁자 밑 손잡기 + 창밖에서 웃는 밤티
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,ball,cyl,M,glow}=c;
const CF=reg(PL.cafe());const U=CF.userData;
const me=makeCat();CF.add(me);
const lv=PL.tint(makeCat(),'#fbf3ef',.8);CF.add(lv);
{const bw=new THREE.Group();const m=M('#ff6f9c');for(const s of[-1,1]){const k=new THREE.Mesh(new THREE.ConeGeometry(.11,.22,4),m);k.rotation.z=s*Math.PI/2;k.position.x=s*.12;bw.add(k);}bw.add(ball(.06,'#ff6f9c',8));bw.position.set(.25,1.45,.1);lv.userData.torso.add(bw);}
const fr=PL.tint(makeCat(),'#6d7685',.8);CF.add(fr);
{const cp=new THREE.Mesh(new THREE.SphereGeometry(.42,20,12,0,Math.PI*2,0,Math.PI/2),M('#2f4b7c'));cp.position.set(0,1.18,0);cp.scale.set(1.1,.7,1.1);fr.userData.torso.add(cp);const br=box(.5,.04,.35,'#2f4b7c',.02);br.position.set(0,1.2,.45);fr.userData.torso.add(br);}
// 얼굴 빨개짐
const blush=new THREE.Mesh(new THREE.SphereGeometry(.52,24,16),new THREE.MeshBasicMaterial({color:'#ff3030',transparent:true,opacity:0,depthWrite:false}));blush.position.y=.92;blush.scale.set(1.1,.97,1.02);me.userData.torso.add(blush);
const steam=PL.steam(8);me.userData.torso.add(steam);steam.position.set(0,1.4,0);steam.scale.setScalar(.5);
const heart=PL.sprite('♥','#ff3b5c',.6);CF.add(heart);
const tclock=PL.clock();tclock.scale.setScalar(.8);CF.add(tclock);
const gift=new THREE.Group();{const b=box(.5,.4,.4,'#e63946',.04);gift.add(b);const r1=box(.52,.42,.08,'#ffd166');gift.add(r1);const r2=box(.08,.42,.42,'#ffd166');gift.add(r2);const bo=ball(.08,'#ffd166',8);bo.position.y=.24;gift.add(bo);}CF.add(gift);
// 손(앞발) 이어 주기: 두 점 사이 굵은 막대 + 끝에 동그란 발
const limb=(col)=>{const g=new THREE.Group();const a=new THREE.Mesh(new THREE.CapsuleGeometry(.1,1,6,10),M(col));g.add(a);const p=ball(.13,col,12);g.add(p);g.userData={a,p};CF.add(g);return g;};
const L1=limb('#efe3dc'),L2=limb('#5f6875');
const reach=(L,from,to)=>{const d=new THREE.Vector3().subVectors(to,from);const n=d.length();L.visible=true;L.userData.a.position.copy(from).addScaledVector(d,.5);L.userData.a.scale.set(1,n/1.2,1);
 L.userData.a.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());L.userData.p.position.copy(to);};
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
const TZ=-1.6;
function sit(){lv.position.set(-.72,.38,TZ);lv.rotation.set(0,Math.PI/2,0);fr.position.set(.72,.38,TZ);fr.rotation.set(0,-Math.PI/2,0);pose(lv,{});pose(fr,{});}
function base(){only(CF);me.visible=true;setTime('day',[0,0,0]);bloom.strength=.12;sit();L1.visible=L2.visible=heart.visible=tclock.visible=gift.visible=false;blush.material.opacity=0;steam.visible=false;
 me.position.set(2.6,0,1.4);me.rotation.set(0,Math.PI+.25,0);pose(me,{});me.userData.eyes.forEach(e=>e.scale.set(1,1,1));}
// 테이블 위 손잡기 (두 발이 가운데서 만남)
const handsUp=(k=1)=>{reach(L1,new THREE.Vector3(-.5,1.1,TZ+.05),new THREE.Vector3(lerp(-.4,-.07,k),1.12,TZ+.08));reach(L2,new THREE.Vector3(.5,1.1,TZ+.05),new THREE.Vector3(lerp(.4,.07,k),1.12,TZ+.08));};
const handsDown=(k=1)=>{reach(L1,new THREE.Vector3(-.5,.8,TZ+.1),new THREE.Vector3(lerp(-.45,-.07,k),.76,TZ+.75));reach(L2,new THREE.Vector3(.5,.8,TZ+.1),new THREE.Vector3(lerp(.45,.07,k),.76,TZ+.75));};
return [
 // 1 창밖에서 본다: 밤티 등 너머로 창 안, 두 사람 손이 천천히 겹침 → 카메라 밀고 들어감
 (t,d)=>{base();const k=ease(clamp(t/(d*.55)));handsUp(k);
   camAt([lerp(1.4,.8,ease(t/d)),1.7,lerp(5.0,3.6,ease(t/d))],[0,1.15,TZ],lerp(46,38,ease(t/d)));},
 // 2 심장 쿵: 안쪽에서 본 밤티 얼굴, 쿵 순간 화면 흔들 + 심장 커졌다 작아짐
 (t,d)=>{base();handsUp();me.position.set(2.4,0,1.0);pose(me,{shock:1});const b=Math.max(0,1-Math.abs(t-.35)*4);
   heart.visible=true;heart.position.set(2.9,2.5,1.1);heart.scale.setScalar(.45+b*.35+Math.max(0,Math.sin(t*9))*.06);
   const sh=shake(t,b*.08);camAt([2.0+sh[0],1.55+sh[1],-1.6],[2.4,1.4,1.0],lerp(50,42,ease(t/d)));},
 // 3 손 떨림 + 얼굴 빨개짐 + 김
 (t,d)=>{base();handsUp();me.position.set(2.4+Math.sin(t*40)*.015,0,1.0);const k=ease(t/(d*.6));pose(me,{shock:1,armL:-.35-Math.sin(t*45)*.15,armR:.35+Math.sin(t*47)*.15});
   blush.material.opacity=.35*k;steam.visible=k>.5;steam.userData.tick(t,.8);
   camAt([lerp(1.7,2.0,t/d),1.35,-1.5],[2.4,1.25,1.0],46);},
 // 4 문으로 돌진 → 손잡이 잡고 멈춤 (판단 뇌가 꺼진 순간: 화면이 붉게)
 (t,d)=>{base();handsUp();const k=ease(clamp(t/(d*.45)));me.position.set(lerp(2.4,3.25,k),0,lerp(1.2,.85,k));me.rotation.set(0,Math.PI-.3,0);
   const grab=k>=1;pose(me,grab?{shock:1,armR:2.2,armL:-.35}:{walk:t*14,shock:1});blush.material.opacity=grab?.45:.3;
   bloom.strength=grab?.4:.2;const sh=shake(t,grab?.03:0);camAt([lerp(6.6,6.2,t/d)+sh[0],2.0+sh[1],5.6],[3.3,1.3,.6],40);},
 // 5 20분 참기: 벤치에 앉은 밤티 위로 시계가 빙글빙글, 해가 기움
 (t,d)=>{base();handsUp();const k=t/d;setTime(k<.5?'day':'sunset',[0,0,0]);me.position.set(-2.2,.55,2.35);me.rotation.set(0,0,0);pose(me,{});blush.material.opacity=.3*(1-k);
   tclock.visible=true;tclock.position.set(-2.2,2.9,2.5);tclock.userData.set(k*20);tclock.rotation.y=0;
   camAt([lerp(-1.2,-1.6,k),2.0,6.4],[-2.2,1.95,2.3],42);},
 // 6 다시 창문으로: 밤티 등 뒤에서 천천히 다가감
 (t,d)=>{base();setTime('sunset',[0,0,0]);handsUp();
   camAt([lerp(1.3,.7,ease(t/d)),1.7,lerp(5.2,3.4,ease(t/d))],[0,1.2,TZ],lerp(44,36,ease(t/d)));},
 // 7 생일 선물! 두 사람이 선물 상자를 들어 보임, 밤티 안도 + 하트
 (t,d)=>{base();setTime('sunset',[0,0,0]);gift.visible=true;const k=ease(clamp(t*2));gift.position.set(0,1.25+k*.25,TZ+.1);gift.rotation.y=Math.sin(t*2)*.2;
   reach(L1,new THREE.Vector3(-.5,1.1,TZ+.05),new THREE.Vector3(-.28,1.3+k*.25,TZ+.1));reach(L2,new THREE.Vector3(.5,1.1,TZ+.05),new THREE.Vector3(.28,1.3+k*.25,TZ+.1));
   pose(me,{wave:t*6});heart.visible=t>.5;heart.position.set(2.6,2.4,1.4);heart.scale.setScalar(.4);
   camAt([1.0,1.8,4.4],[.6,1.3,TZ+.6],42);},
 // 8 아무도 모르죠: 안쪽 낮은 곳에서 탁자 밑 손잡기, 뒤로 창밖에 웃는 밤티
 (t,d)=>{base();setTime('sunset',[0,0,0]);gift.visible=true;gift.position.set(0,1.25,TZ+.1);gift.rotation.y=.2;const k=ease(clamp((t-.3)/(d*.5)));handsDown(k);
   me.visible=false;
   camAt([lerp(.5,.2,ease(t/d)),lerp(1.05,.88,ease(t/d)),lerp(3.6,2.2,ease(t/d))],[0,.8,TZ+.6],lerp(40,32,ease(t/d)));},
];}
