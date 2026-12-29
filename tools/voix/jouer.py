# Enregistre les dialogues à choix, chaque réplique avec son émotion. Reprend où il s'était arrêté.
#   python jouer.py journal 0/4 &   (de même 1/4, 2/4, 3/4)   puis   python paquet.py
# La phrase est dite par Pocket TTS, redessinée selon l'émotion (emotion.py), puis réécoutée par Whisper.
import sys, os; os.environ['FILS'] = '1'; os.environ['TEMP_VOIX'] = '.6'; part = sys.argv.pop(); K, N = map(int, part.split('/')); sys.argv = [sys.argv[0], sys.argv[1] + str(K)]
from generer import *; from emotion import jouer
import num2words, re
def chiffres(h): return re.sub(r'\d+', lambda q: num2words.num2words(int(q[0]), lang='fr'), h)
torch.set_num_threads(1); FORCE = {'gar': .8, 'fil': .8, 'mamie': .85}
D = json.load(open('dialogues.json')); os.makedirs('jeu', exist_ok=True); T = []; seen = set()
for i in range(max(map(len, D.values()))):
    for v in D:
        if i < len(D[v]):
            for q in D[v][i]['n'].values():
                k = (v, q['s'])
                if k not in seen: seen.add(k); T.append((v, q['s'], q['e']))
ST = {}
for v, t, e in T[K::N]:
    f = f'jeu/{v}_{hashlib.md5(t.encode()).hexdigest()[:10]}.wav'
    if os.path.exists(f): continue
    sp, p, s = CAST[v]
    if sp not in ST: ST[sp] = m.get_state_for_audio_prompt(sp)
    best = None; lim = .14 if len(t) > 40 else .22
    for k in range(5):
        x = m.generate_audio(ST[sp], t).numpy(); y = fx(jouer(x, 24000, e, FORCE.get(v, 1) * (1 if k < 3 else .6), k), p, s); d = len(y) / 24000; h = chiffres(listen(y, 24000)); w = wer(t, h); r = d / max(6, len(t))
        if w > lim and p > 1.1: h2 = chiffres(listen(jouer(x, 24000, e, .8, k), 24000)); w = min(w, wer(t, h2) + .03)   # voix d'enfant : l'oreille automatique comprend mal l'aigu
        if r > .19 or r < .03: w += .3
        if best is None or w < best[0]: best = (w, y, h, d)
        if w <= lim: break
    g = {'complot': .8, 'triste': .88, 'tendre': .92, 'colere': 1.08}.get(e, 1); sf.write(f, np.clip(best[1] * g, -.98, .98), 24000)
    log.write(json.dumps([v, t, best[2], round(best[0], 3), round(best[3], 2), k + 1, e], ensure_ascii=False) + '\n'); log.flush()
print('FINI')
