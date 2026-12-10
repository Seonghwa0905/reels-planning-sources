import json,subprocess,sys
ep,outp=sys.argv[1],sys.argv[2]
S=json.load(open(f'eps/{ep}.timed.json'));T=S['total']
cuts=[s['start'] for s in S['scenes'][1:]]
pad=f"sine=f=261.6:d={T},volume=0.05[a];sine=f=329.6:d={T},volume=0.04[b];sine=f=392:d={T},volume=0.04[c];sine=f=130.8:d={T},volume=0.05[e];[a][b][c][e]amix=4,tremolo=f=2:d=0.25,afade=t=out:st={T-1}:d=1[pad]"
fx=[f"anoisesrc=d=0.3:c=pink:a=0.22,highpass=f=700,lowpass=f=4000,afade=t=in:d=0.12,afade=t=out:st=0.12:d=0.18,adelay={int(c*1000)}:all=1[w{i}]" for i,c in enumerate(cuts)]
names="".join(f"[w{i}]" for i in range(len(cuts)))
fc=pad+";"+";".join(fx)+f";[pad]{names}amix={len(cuts)+1}:normalize=0,apad,atrim=0:{T},loudnorm=I=-16:TP=-1.5[out]"
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','30','-i',f'out_{ep}_full/%05d.jpg','-filter_complex',fc,'-map','0:v','-map','[out]','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-b:a','160k','-shortest',outp],check=True)
