// 엄마 문자 링크를 눌렀는데 엄마가 아니라면 (거실 소파). 끝: 진짜 엄마는 폰 바꾼 적 없음
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom,box,cyl,ball,M,glow,ctex}=c;
const LV=reg(PL.living());const U=LV.userData;
const me=makeCat();LV.add(me);
const mom=PL.tint(makeCat(),'#e89ab8',.55);LV.add(mom);
// 큰 폰 화면 (상황별로 다시 그림)
const scrC=document.createElement('canvas');scrC.width=480;scrC.height=900;const sx=scrC.getContext('2d');const scrT=new THREE.CanvasTexture(scrC);scrT.colorSpace=THREE.SRGBColorSpace;
const big=new THREE.Group();LV.add(big);const bb=box(2.3,4.2,.18,M('#1c1f24',{roughness:.3,metalness:.4}),.25);big.add(bb);const sc=new THREE.Mesh(new THREE.PlaneGeometry(2.1,3.95),new THREE.MeshBasicMaterial({map:scrT,color:'#cfcfcf'}));sc.position.z=.1;big.add(sc);
const rr=(x,y,w,h,r,col)=>{sx.fillStyle=col;sx.beginPath();sx.moveTo(x+r,y);sx.arcTo(x+w,y,x+w,y+h,r);sx.arcTo(x+w,y+h,x,y+h,r);sx.arcTo(x,y+h,x,y,r);sx.arcTo(x,y,x+w,y,r);sx.fill();};
const T=(txt,x,y,sz,col,b=700)=>{sx.fillStyle=col;sx.font=`${b} ${sz}px P, sans-serif`;sx.fillText(txt,x,y);};
let mode='';function draw(m){if(m===mode)return;mode=m;sx.fillStyle='#eef1f5';sx.fillRect(0,0,480,900);sx.fillStyle='#ffffff';sx.fillRect(0,0,480,90);T('엄마',200,60,36,'#1b1b1b',800);
 if(m==='msg'||m==='tap'){rr(24,130,380,170,28,'#ffffff');T('엄마야~ 폰 고장나서',44,185,30,'#1b1b1b');T('이 앱으로 연락해',44,230,30,'#1b1b1b');rr(44,250,300,40,12,m==='tap'?'#ffd0d0':'#dde8ff');T('▶ 링크 열기',60,280,26,'#2a5bd7');}
 if(m==='bug'){sx.fillStyle='#202428';sx.fillRect(0,90,480,810);for(let i=0;i<6;i++){rr(40+(i%3)*140,140+Math.floor(i/3)*150,100,100,24,['#4ea8ff','#43b05c','#f2c14e','#e0533d','#8e6bd8','#111'][i]);}
   sx.font='900 80px P, sans-serif';sx.fillStyle='#e0332b';sx.fillText('☠',330,360);T('???',335,420,26,'#ffffff');}
 if(m==='pay'){sx.fillStyle='#fff3f3';sx.fillRect(0,90,480,810);for(let i=0;i<5;i++){rr(30,130+i*120,420,95,18,'#ffffff');T('결제 완료',54,175+i*120,28,'#e0332b',800);T('-'+(9900+i*7000).toLocaleString()+'원',260,200+i*120,30,'#1b1b1b',800);}}
 if(m==='files'){sx.fillStyle='#ffffff';sx.fillRect(0,90,480,810);T('다운로드',30,150,34,'#1b1b1b',800);['사진_001.jpg','문서.pdf','택배조회.apk','음악.mp3'].forEach((f,i)=>{rr(24,180+i*110,432,90,16,i===2?'#ffe1e1':'#f3f5f8');T(f,50,237+i*110,30,i===2?'#e0332b':'#1b1b1b',i===2?800:600);});}
 if(m==='call114'||m==='call182'||m==='callmom'){sx.fillStyle='#1d2a3a';sx.fillRect(0,0,480,900);const n=m==='call114'?'114':m==='call182'?'182':'진짜 엄마';T(n,240-sx.measureText(n).width/2-(m==='callmom'?60:30),330,m==='callmom'?60:96,'#ffffff',900);
   T(m==='call114'?'소액결제 차단':m==='call182'?'경찰청 사이버 신고':'통화 중...',m==='callmom'?160:110,420,30,'#9fd0ff',700);ball;rr(190,700,100,100,50,'#e0332b');}
 if(m==='cert'){sx.fillStyle='#ffffff';sx.fillRect(0,90,480,810);rr(60,220,360,260,24,'#f2c14e');T('인증서',160,320,44,'#1b1b1b',900);T('폐기 → 재발급',120,400,32,'#1b1b1b',700);}
 scrT.needsUpdate=true;}
const W=(t,c2,h)=>{const w=PL.word(t,c2,h);LV.add(w);return w;};
const wS=W('스미싱','#ff4d4d',.7);const qs=PL.sprite('?','#ffd166',.7);LV.add(qs);
const coins=[];for(let i=0;i<16;i++){const k=cyl(.18,.18,.05,M('#f2c14e',{metalness:.6,roughness:.3}),16);k.rotation.x=Math.PI/2;LV.add(k);coins.push(k);}
const bin=new THREE.Group();LV.add(bin);{const b=cyl(.5,.4,1.1,M('#8a9099'),16);b.position.y=.55;bin.add(b);}
const ALL=[mom,wS,qs,bin,...coins];
function base(){only(LV);setTime('day');indoor('#2a2620');bloom.strength=.12;ALL.forEach(o=>o.visible=false);me.visible=true;me.scale.setScalar(1.15);me.position.set(0,.55,-2.1);me.rotation.set(0,0,0);pose(me,{armR:1.4});
 big.visible=true;big.position.set(1.25,2.6,0);big.rotation.set(0,-.3,0);big.scale.setScalar(.62);}
const cam0=()=>camAt([.4,2.9,6.4],[.4,2.4,-.6],48);
return [
 // 1 엄마 문자의 링크를 누름: 큰 폰 화면에 '링크 열기'
 (t,d)=>{base();draw(t<d*.55?'msg':'tap');cam0();},
 // 2 스미싱: 나쁜 앱이 몰래 깔림
 (t,d)=>{base();draw('bug');wS.visible=true;wS.position.set(-.2,4.2,-1);pose(me,{shock:1,armR:1.4});cam0();},
 // 3 몰래 결제, 정보 빼 감: 폰에서 동전이 줄줄
 (t,d)=>{base();draw('pay');pose(me,{shock:1,armsUp:.6});coins.forEach((k,i)=>{k.visible=true;const q=(t*.7+i/16)%1;k.position.set(1.25+Math.sin(i*3)*.4+q*2.0,2.6+Math.sin(q*Math.PI)*1.2-q*1.5,.3);k.rotation.y=t*6+i;});
   camAt([.6,2.9,7.2],[.8,2.4,-.4],50);},
 // 4 다운로드 폴더에서 처음 보는 파일 삭제: 휴지통으로 쏙
 (t,d)=>{base();draw('files');bin.visible=true;bin.position.set(-1.4,0,.6);const k=ease(clamp((t-d*.4)/(d*.4)));big.position.y=2.75;cam0();
   if(k>0){big.rotation.z=0;}},
 // 5 통신사 114로 소액결제 막기
 (t,d)=>{base();draw('call114');big.position.set(.95,2.75,-1.5);big.scale.setScalar(.38);big.rotation.set(0,0,.15);pose(me,{armR:2.4});camAt([.4,2.8,5.4],[.4,2.3,-1],46);},
 // 6 경찰청 182 신고
 (t,d)=>{base();draw('call182');big.position.set(.95,2.75,-1.5);big.scale.setScalar(.38);big.rotation.set(0,0,.15);pose(me,{armR:2.4});camAt([-.2,2.8,5.4],[.4,2.3,-1],46);},
 // 7 인증서도 다시 받기
 (t,d)=>{base();draw('cert');pose(me,{armR:1.4});const e=ease(t/d);camAt([.6,lerp(3.0,2.8,e),lerp(6.6,5.4,e)],[.8,2.6,-.2],46);},
 // 8 진짜 엄마에게 전화: 엄마는 폰 바꾼 적 없음
 (t,d)=>{base();draw('callmom');big.position.set(-2.15,2.75,-1.5);big.scale.setScalar(.38);big.rotation.set(0,0,-.15);me.position.set(-1.2,.55,-2.1);pose(me,{armL:-2.4});
   mom.visible=t>d*.35;mom.scale.setScalar(1.15);mom.position.set(1.6,0,-.4);mom.rotation.set(0,-.6,0);pose(mom,{armR:2.4});qs.visible=t>d*.55;qs.position.set(1.6,3.6+Math.sin(t*5)*.08,-.2);
   camAt([.4,3.0,7.4],[.4,2.2,-.8],50);},
];}
