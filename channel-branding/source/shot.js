const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [f,w,h] of [['profile',800,800],['profile-icon',800,800],['banner',2560,1440]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 await p.goto('file:///tmp/brand/'+f+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await p.screenshot({path:'/tmp/brand/'+f+'.png'});}
await b.close();})();
