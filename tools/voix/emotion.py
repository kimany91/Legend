# L'émotion dans la voix : mélodie, rythme et force de la phrase redessinés (PSOLA de Praat), selon ce qui est dit
import numpy as np, parselmouth, subprocess
from parselmouth.praat import call
# étendue de la mélodie, hauteur, débit, pente finale (demi-tons), force, brillance dB, tremblement (demi-tons), formants
E={'neutre':(1.15,0,1,0,1,0,0,1),'joie':(1.75,2.2,1.07,1.5,1.12,3,0,1.03),'tendre':(1.05,-.4,.92,-.8,.82,-2,0,1),'triste':(.72,-1.9,.83,-3.2,.75,-4,.25,.985),'colere':(1.45,1.0,1.1,-2.5,1.35,5,0,.98),'peur':(1.25,2.6,1.13,1.6,.95,2,.55,1.02),'surprise':(2.0,2.4,1.03,3.6,1.12,3,0,1.02),'fier':(1.4,-.3,.95,-1.6,1.15,2,0,.985),'complot':(.8,-1.6,.93,-1.0,.62,-1,0,1),'malice':(1.6,.7,.97,2.0,1,1,0,1.01)}
def st(a): return 12*np.log2(a)
def lis(x,k):
    k=np.ones(k)/k; return np.convolve(np.pad(x,len(k)//2,mode='edge'),k,'valid')[:len(x)]
def jouer(x,sr,e,force=1.0,seed=0):
    R,H,V,F,G,B,T,FO=E[e]; R=1+(R-1)*force; H*=force; V=1+(V-1)*force; F*=force; G=1+(G-1)*force; B*=force; T*=force; FO=1+(FO-1)*force
    s=parselmouth.Sound(np.asarray(x,float),sr); p0=s.to_pitch(.01,50,520); f=p0.selected_array['frequency']; v=f[f>0]
    if len(v)<8: return np.asarray(x,'float32')
    med=float(np.median(v)); lo,hi=max(46,med*.55),min(650,med*2.1)
    if FO!=1: s=call(s,'Change gender',lo,hi,FO,0,1,1)
    m=call(s,'To Manipulation',.01,lo,hi); pt=call(m,'Extract pitch tier'); n=call(pt,'Get number of points')
    if n>3:
        t=np.array([call(pt,'Get time from index',i+1) for i in range(n)]); y=st(np.array([call(pt,'Get value at index',i+1) for i in range(n)])/med)
        y=np.clip(y,-9,11); L=lis(y,5); D=s.duration; u=np.clip((t-(D-.55))/.55,0,1); rng=np.random.RandomState(seed); ph=rng.rand()*6
        L=L*R+H+F*u**1.5+T*np.sin(2*np.pi*6.2*t+ph)
        if e in('joie','malice'): L+=.9*force*np.sin(2*np.pi*1.25*t+ph)          # mélodie chantante
        if e=='colere': L+=1.6*force*np.exp(-((t%.62)/.09))                        # attaques
        L=np.clip(L,-9,14); call(pt,'Remove points between',0,D)
        for a,b in zip(t,L): call(pt,'Add point',float(a),float(med*2**(b/12)))
        call([pt,m],'Replace pitch tier')
    d=call('Create DurationTier','d',0,s.duration); D=s.duration; q=1/V
    if e in('triste','tendre','complot'): pts=[(0,q*.97),(D*.6,q),(max(D*.6,D-.35)+.01,q*1.18),(D,q*1.25)]
    elif e in('surprise','malice'): pts=[(0,q*.95),(D*.6,q),(D,q*1.22)]
    else: pts=[(0,q),(D,q)]
    for a,b in pts: call(d,'Add point',a,b)
    call([d,m],'Replace duration tier'); y=call(m,'Get resynthesis (overlap-add)').values[0]
    af=f'equalizer=f=2800:t=q:w=.8:g={B:.2f},equalizer=f=250:t=q:w=.9:g={-B*.35:.2f}'
    if e=='complot': af+=',highpass=f=180'
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',af,'-f','f32le','-'],input=y.astype('float32').tobytes(),capture_output=True).stdout; y=np.frombuffer(r,'float32').copy()
    if e=='complot': # du souffle dans la voix, sans perdre les mots
        env=lis(np.abs(y),241); nz=np.random.RandomState(seed).randn(len(y)); nz=np.diff(nz,prepend=0); y=y*.86+nz*env*.32
    return (y*G).astype('float32')
def mesure(x,sr):
    s=parselmouth.Sound(np.asarray(x,float),sr); f=s.to_pitch(.01,50,520).selected_array['frequency']; v=f[f>0]; m=np.median(v) if len(v) else 0
    return round(float(m)),round(float(np.std(st(v/m))),2) if len(v)>5 else 0
