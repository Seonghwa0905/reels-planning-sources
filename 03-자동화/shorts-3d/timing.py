import json,sys
ep=sys.argv[1];d=json.load(open(f'eps/{ep}.json'));t=0;out=[]
for n,k,l in d['scenes']:
    assert not k or k in n,(k,n)
    c=len(n.replace(' ',''));du=round(max(2.4,c/7+0.6),2)
    out.append(dict(narration=n,keyword=k,label=l,start=round(t,2),dur=du));t+=du
d['scenes']=out;d['total']=round(t,2);json.dump(d,open(f'eps/{ep}.timed.json','w'),ensure_ascii=False,indent=1);print(ep,round(t,1),len(out))
