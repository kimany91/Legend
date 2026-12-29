# Enregistre toutes les répliques du jeu, chacune avec son émotion. Reprend où il s'était arrêté.
#   pip install supertonic sherpa-onnx soundfile scipy praat-parselmouth num2words ; télécharger sherpa-onnx-whisper-small à côté de ce fichier
#   python jouer.py 0/4 &   (de même 1/4, 2/4, 3/4)   puis   python paquet.py jeu jeu
# La phrase est dite par Supertonic 3, redessinée selon l'émotion (emotion.py), puis réécoutée par Whisper : si elle n'est pas claire, on la refait.
import os, sys, json, hashlib, re, subprocess; os.environ['FILS'] = '1'; K, N = map(int, sys.argv[1].split('/'))
import numpy as np, soundfile as sf, scipy.signal as ss, num2words
from supertonic import TTS
from lib import *; from asr import listen; from emotion import jouer
# voix, hauteur et timbre, débit, dosage de l'émotion
CAST = {'h1': ('M1', 1, 1.05, .8), 'h2': ('M4', 1.03, 1.07, .8), 'f1': ('F1', 1, 1.05, .8), 'f2': ('F4', 1, 1.05, .8), 'papi': ('M5', 1.02, .9, .75), 'mamie': ('F5', 1, .9, .7), 'gar': ('F4', 1.14, 1.03, .5), 'fil': ('F2', 1.09, 1.0, .5), 'forge': ('M2', .98, 1.03, .8), 'shop': ('F3', 1.02, 1.08, .8)}
CTX = {'hit': 'colere', 'smash': 'colere', 'arson': 'peur', 'foe': 'peur', 'bomb': 'surprise', 'hen': 'peur', 'chicken': 'surprise', 'caught': 'colere', 'wake': 'surprise', 'spam': 'malice', 'glider': 'surprise', 'saved': 'joie', 'grudge': 'colere', 'home': 'tendre', 'offer': 'fier', 'fix': 'fier', 'up': 'fier', 'ok': 'joie', 'max': 'fier', 'poor': 'triste', 'bye': 'tendre', 'buy': 'joie', 'look': 'malice', 'full': 'surprise', 'eteint': 'joie', 'feu_merci': 'joie', 'feu_toi': 'colere', 'feu_ordre': 'colere', 'feu_jet': 'colere'}
def humeur(t, k):
    if k in CTX: return CTX[k]
    if k.startswith('feu'): return 'peur'
    return 'surprise' if '?!' in t or '?' in t and '!' in t else 'joie' if '!' in t else 'complot' if t.startswith(('Chut', 'Psst')) else 'malice' if '…' in t or '...' in t else 'surprise' if t.endswith('?') else 'neutre'
F = json.load(open('repliques.json')); D = json.load(open('dialogues.json')); TREE = {t['ctx'] for L in D.values() for t in L}; J = {}
for v, c in F.items():
    if v == 'duos':
        for S in c:
            for a, t in S: J.setdefault((a, t), humeur(t, 'duo'))
    else:
        for k, L in c.items():
            if k not in TREE or k in ('saved', 'grudge', 'home'):
                for t in L: J.setdefault((v, t), humeur(t, k))
for i in range(max(map(len, D.values()))):
    for v in D:
        if i < len(D[v]):
            for q in D[v][i]['n'].values(): J.setdefault((v, q['s']), q['e'])
def fx(x, p):   # hauteur et timbre, silences coupés, niveau égal
    f = f'highpass=f=70,asetrate={int(24000 * p)},aresample=24000,atempo={1 / p:.4f},silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', f, '-f', 'f32le', '-ac', '1', '-ar', '24000', '-'], input=x.astype('float32').tobytes(), capture_output=True).stdout; y = np.frombuffer(r, 'float32').copy()
    a = np.abs(y); rms = np.sqrt((y[a > .02] ** 2).mean()) if (a > .02).any() else 1; y = np.tanh(y * (.13 / rms) * 1.02); return y / max(1, np.abs(y).max() / .97)
ch = lambda h: re.sub(r'\d+', lambda q: num2words.num2words(int(q[0]), lang='fr'), h); net = lambda t: re.sub(r'\s+', ' ', t.replace('…', '...').replace('«', '').replace('»', '').replace('’', "'")).strip()
T = TTS(intra_op_num_threads=1, inter_op_num_threads=1); ST = {}; os.makedirs('jeu', exist_ok=True); log = open(f'journal_{K}.log', 'a')
def prise(v, t, e, k):   # une prise complète, et ce que l'oreille doit en juger
    nom, p, s, q = CAST[v]; st = ST.get(nom) or ST.setdefault(nom, T.get_voice_style(voice_name=nom))
    x = np.asarray(T.synthesize(net(t), voice_style=st, lang='fr', total_steps=8 if k < 2 else 12, speed=s)[0]).squeeze(); x = ss.resample_poly(x, 80, 147).astype('float32'); y0 = jouer(x, 24000, e, q * (1 if k < 3 else .5), k); y = fx(y0, p); return y, y0, len(y) / 24000
lim = lambda t: .14 if len(t) > 40 else .22
debit = lambda d, t: .3 if not .03 <= d / max(6, len(t)) <= .19 else 0
def garde(v, t, e, y, w, k):
    f = f'jeu/{v}_{hashlib.md5(t.encode()).hexdigest()[:10]}.wav'; g = {'complot': .8, 'triste': .88, 'tendre': .92, 'colere': 1.08}.get(e, 1); sf.write(f + '.tmp', np.clip(y * g, -.98, .98), 24000, format='WAV'); os.replace(f + '.tmp', f)
    log.write(json.dumps([v, t, round(w, 3), round(len(y) / 24000, 2), k, e], ensure_ascii=False) + '\n'); log.flush()
def dedans(r, h):   # part de la phrase r mal retrouvée dans ce qui a été entendu
    r, h = [''.join(norm(z)).replace(' ', '') for z in (r, h)]; D = [0] * (len(h) + 1)
    for i, c in enumerate(r, 1):
        E = [i]
        for j, d in enumerate(h, 1): E.append(min(D[j - 1] + (c != d), D[j] + 1, E[j - 1] + 1))
        D = E
    return min(D) / max(1, len(r))
def seule(v, t, e, k0=0):
    best = None
    for k in range(k0, 5):
        y, y0, d = prise(v, t, e, k); w = wer(t, ch(listen(y, 24000)))
        if w > lim(t) and CAST[v][1] > 1.1: w = min(w, wer(t, ch(listen(y0, 24000))) + .03)   # l'oreille automatique comprend mal les voix d'enfant
        w += debit(d, t)
        if best is None or w < best[0]: best = (w, y)
        if w <= lim(t): break
    garde(v, t, e, best[1], best[0], k + 1)
# Les premières prises sont réécoutées par petits groupes (l'écoute coûte autant pour 4 s que pour 28) ; au moindre doute, la phrase est refaite seule
G = []; sil = np.zeros(int(24000 * .8), 'float32')
def groupe():
    if not G: return
    h = ch(listen(np.concatenate([z for g in G for z in (g[3], sil)]), 24000)); n = lambda z: len(''.join(norm(z)).replace(' ', '')); net_ = n(h) <= 1.06 * sum(n(g[1]) for g in G) + 4
    for v, t, e, y in G:
        w = dedans(t, h)
        if net_ and w <= lim(t) * .7 and not debit(len(y) / 24000, t): garde(v, t, e, y, w, 1)
        else: seule(v, t, e)
    G.clear()
for (v, t), e in (list(J.items())[K::N] if len(sys.argv) < 3 else list(J.items())[::-1]):   # un troisième argument quelconque : part de la fin
    if os.path.exists(f'jeu/{v}_{hashlib.md5(t.encode()).hexdigest()[:10]}.wav'): continue
    y = prise(v, t, e, 0)[0]
    if sum(len(g[3]) + len(sil) for g in G) + len(y) > 24000 * 27: groupe()
    G.append((v, t, e, y))
groupe(); print('FINI')
