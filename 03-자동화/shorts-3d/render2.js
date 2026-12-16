const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [,,ep,mode,outdir]=process.argv;
 const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8765/'+(process.env.ENGINE||'engine.html')+'?ep='+ep);await p.waitForFunction('window.ready',null,{timeout:60000});
 const S=JSON.parse(fs.readFileSync(`eps/${ep}.timed.json`));fs.rmSync(outdir,{recursive:true,force:true});fs.mkdirSync(outdir,{recursive:true});
 let times=[];if(mode==='preview')S.scenes.forEach((s,i)=>times.push([i,s.start+s.dur*(+process.env.AT||0.55)]));
 else{const n=Math.round(S.total*30);for(let f=0;f<n;f++)times.push([f,f/30]);}
 for(const[k,t]of times){await p.evaluate(t=>window.renderAt(t),t);await p.screenshot({path:`${outdir}/${String(k).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}
 await b.close();})();
