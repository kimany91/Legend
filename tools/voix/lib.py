import re, unicodedata, numpy as np
def norm(s):
    s=s.lower().replace('œ','oe').replace('’',"'"); s=''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn'); return re.findall(r"[a-z0-9]+",s)
def wer(a,b):
    a=''.join(norm(a)); b=''.join(norm(b)); d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[0]; d[0]=i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/max(1,len(a))
def f0(x,sr):
    x=np.asarray(x,float); n=int(sr*.04); r=[]
    for i in range(0,len(x)-n,n):
        w=x[i:i+n]; 
        if np.sqrt((w**2).mean())<.03: continue
        w=w-w.mean(); c=np.correlate(w,w,'full')[n-1:]; lo,hi=int(sr/450),int(sr/70); k=lo+np.argmax(c[lo:hi]); 
        if c[k]>.45*c[0]: r.append(sr/k)
    return float(np.median(r)) if r else 0
