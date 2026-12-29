# Donne une émotion aux phrases lancées en passant et aux conversations entre voisins (repliques.json).
#   python passant.py [prises neutres (raw)] [sortie (raw_emo)] 0/2     puis   python paquet.py raw_emo jeu
# La prise neutre est redessinée par emotion.py puis réécoutée. Si elle devient moins claire, on réduit l'effet.
import sys, os; os.environ.setdefault('FILS', '1')
import json, hashlib, re, numpy as np, num2words, soundfile as sf
from lib import *; from asr import listen; from emotion import jouer
SRC, OUT = sys.argv[1], sys.argv[2]; K, N = map(int, sys.argv[3].split('/')); os.makedirs(OUT, exist_ok=True); F = json.load(open('repliques.json'))
CTX = {'hit': 'colere', 'smash': 'colere', 'arson': 'peur', 'foe': 'peur', 'bomb': 'surprise', 'hen': 'peur', 'chicken': 'surprise', 'caught': 'colere', 'wake': 'surprise', 'spam': 'malice', 'glider': 'surprise', 'saved': 'joie', 'grudge': 'colere', 'home': 'tendre', 'offer': 'fier', 'fix': 'fier', 'up': 'fier', 'ok': 'joie', 'max': 'fier', 'poor': 'triste', 'bye': 'tendre', 'buy': 'joie', 'look': 'malice', 'full': 'surprise'}
def humeur(t, k):
    if k in CTX: return CTX[k]
    return 'surprise' if '?!' in t or t.count('?') and '!' in t else 'joie' if '!' in t else 'complot' if t.startswith(('Chut', 'Psst')) else 'malice' if '…' in t or '...' in t else 'surprise' if t.endswith('?') else 'neutre'
J = {}
for v, c in F.items():
    if v == 'duos':
        for S in c:
            for a, t in S: J.setdefault((a, t), humeur(t, 'duo'))
    else:
        for k, L in c.items():
            for t in L: J.setdefault((v, t), humeur(t, k))
FORCE = {'gar': .75, 'fil': .75, 'mamie': .8}; n = bas = 0; ch = lambda h: re.sub(r'\d+', lambda q: num2words.num2words(int(q[0]), lang='fr'), h)
for (v, t), e in list(J.items())[K::N]:
    b = v + '_' + hashlib.md5(t.encode()).hexdigest()[:10] + '.wav'; f, o = os.path.join(SRC, b), os.path.join(OUT, b)
    if not os.path.exists(f) or os.path.exists(o): continue
    x, sr = sf.read(f); x = x.astype('float32'); r0 = np.sqrt((x ** 2).mean()); w0 = wer(t, ch(listen(x, sr))); y = x
    for q in (.9, .6, .35):
        z = jouer(x, sr, e, FORCE.get(v, 1) * q, 1); z = z * (r0 / (np.sqrt((z ** 2).mean()) + 1e-9)); z *= min(1, .97 / (np.abs(z).max() + 1e-9))
        if wer(t, ch(listen(z, sr))) <= max(w0 + .06, .12): y = z; break
    else: bas += 1
    sf.write(o + '.tmp', y, sr, format='WAV'); os.replace(o + '.tmp', o); n += 1
    if n % 25 == 0: print(n, 'phrases,', bas, 'laissées neutres', flush=True)
print('FINI', n, bas)
