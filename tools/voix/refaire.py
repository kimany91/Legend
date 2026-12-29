# Refait les phrases dont la réécoute s'éloigne trop du texte. python refaire.py journal journal_A [journal_B ...] [k/n]
# L'écoute se fait aussi avant l'effet de hauteur : la reconnaissance vocale comprend mal les voix d'enfant aiguës.
import sys, json, hashlib, re, num2words
part = sys.argv.pop() if '/' in sys.argv[-1] else '0/1'; K, N = map(int, part.split('/')); logs = sys.argv[2:]; sys.argv = [sys.argv[0], sys.argv[1]]
from generer import *
def chiffres(h): return re.sub(r'\d+', lambda m: num2words.num2words(int(m[0]), lang='fr'), h)
last = {}
for l in logs:
    for r in map(json.loads, open(l)): last[(r[0], r[1])] = r
T = sorted(k for k, r in last.items() if r[3] > (.12 if len(k[1]) > 40 else .17)); print(len(T), 'phrases à refaire', flush=True)
for v, t in T[K::N]:
    sp, p, s = CAST[v]; st = m.get_state_for_audio_prompt(sp); best = (last[(v, t)][3], None, last[(v, t)][2], 0)
    for k in range(10):
        x = m.generate_audio(st, t).numpy(); y = fx(x, p, s); d = len(y) / 24000; e, h = min((wer(t, chiffres(h)), h) for h in (listen(y, 24000), listen(x, 24000))); r = d / max(6, len(t))
        if r > .16 or r < .03: e += .3
        if e < best[0]: best = (e, y, h, d)
        if best[0] <= .06: break
    if best[1] is not None: sf.write(f'raw/{v}_{hashlib.md5(t.encode()).hexdigest()[:10]}.wav', best[1], 24000)
    log.write(json.dumps([v, t, best[2], round(best[0], 3), round(best[3], 2), k + 1], ensure_ascii=False) + '\n'); log.flush()
print('FINI')
