# Fabrique les voix du jeu, phrase par phrase, avec Pocket TTS (Kyutai, modèle français).
# Chaque phrase est réécoutée par une reconnaissance vocale (Whisper) et refaite si elle n'est pas intelligible.
#   pip install pocket-tts sherpa-onnx soundfile scipy ; télécharger sherpa-onnx-whisper-small à côté de ce fichier
#   python generer.py journal h1 papi f1 ...   puis   python paquet.py
import sys, json, hashlib, os, time, subprocess, torch, numpy as np, soundfile as sf
torch.set_num_threads(int(os.environ.get('FILS','2'))); from pocket_tts import TTSModel; from asr import listen; from lib import *
CAST={'h1':('giovanni',1,1),'h2':('paul',1.07,1.03),'f1':('fantine',1,1),'f2':('eponine',1.05,1),'papi':('javert',.98,.98),'mamie':('caro_davy',1.02,.94),'gar':('jane',1.3,1.06),'fil':('estelle',1.27,1),'forge':('charles',.98,1),'shop':('estelle',1.0,1.03)}
F=json.load(open('repliques.json')); m=TTSModel.load_model(language='french',temp=float(os.environ.get('TEMP_VOIX','.7'))); log=open(f'gen_{sys.argv[1]}.log','a')
def fx(x,p,s): # hauteur et timbre (p), puis vitesse finale (s)
    f=f"asetrate={int(24000*p)},aresample=24000,atempo={s/p:.4f}"; f="highpass=f=70,"+f+",silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse"
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f,'-f','f32le','-ac','1','-ar','24000','-'],input=x.astype('float32').tobytes(),capture_output=True).stdout; y=np.frombuffer(r,'float32').copy()
    a=np.abs(y); rms=np.sqrt((y[a>.02]**2).mean()) if (a>.02).any() else 1; y=np.tanh(y*(.13/rms)*1.02); return y/max(1,np.abs(y).max()/.97)
for v in sys.argv[2:]:
    sp,p,s=CAST[v]; st=m.get_state_for_audio_prompt(sp); T=[t for L in F[v].values() for t in L]+[t for d in F['duos'] for a,t in d if a==v]
    for t in dict.fromkeys(T):
        f=f'raw/{v}_{hashlib.md5(t.encode()).hexdigest()[:10]}.wav'
        if os.path.exists(f): continue
        best=None; lim=.12 if len(t)>40 else .22
        for k in range(4):
            x=m.generate_audio(st,t).numpy(); y=fx(x,p,s); d=len(y)/24000; h=listen(y,24000); e=wer(t,h); r=d/max(6,len(t))
            if r>.16 or r<.03: e+=.3   # trop long (bafouillage) ou coupé
            if best is None or e<best[0]: best=(e,y,h,d)
            if e<=lim: break
        sf.write(f,best[1],24000); log.write(json.dumps([v,t,best[2],round(best[0],3),round(best[3],2),k+1],ensure_ascii=False)+'\n'); log.flush()
if __name__=='__main__': print('FINI')
