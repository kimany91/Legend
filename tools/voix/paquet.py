# Range les phrases enregistrées (raw/*.wav) dans les fichiers lus par le jeu, et fabrique repliques.js.
#   python paquet.py [dossier des wav] [voix ...]   (sans voix : toutes)
import json, sys, os, hashlib, base64, subprocess, wave, tempfile
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); RAW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'raw'); JS = os.path.join(D, '../../app/src/main/assets/js'); OUT = os.path.join(JS, 'voix'); os.makedirs(OUT, exist_ok=True)
F = json.load(open(os.path.join(D, 'repliques.json'))); miss = 0
def clip(a):
    v, t = a; f = os.path.join(RAW, v + '_' + hashlib.md5(t.encode()).hexdigest()[:10] + '.wav')
    if not os.path.exists(f): return None
    with wave.open(f) as w: d = w.getnframes() / w.getframerate()
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-c:a', 'libopus', '-b:a', '16k', '-application', 'voip', '-ac', '1', '-map_metadata', '-1', '-f', 'webm', '-'], capture_output=True); assert r.returncode == 0, r.stderr
    return [round(d, 2), base64.b64encode(r.stdout).decode()]
with ThreadPoolExecutor(3) as P:
    for v in sys.argv[2:] or [k for k in F if k != 'duos']:
        o = {}
        for k, L in F[v].items():
            o[k] = list(P.map(clip, [(v, t) for t in L])); miss += o[k].count(None); o[k] = [c or 0 for c in o[k]]
        J = [(f'{i}:{j}', t) for i, S in enumerate(F['duos']) for j, (a, t) in enumerate(S) if a == v]; C = list(P.map(clip, [(v, t) for _, t in J])); miss += C.count(None); o['duo'] = {k: c for (k, _), c in zip(J, C) if c}
        s = 'VOXD.' + v + ' = ' + json.dumps(o, separators=(',', ':')) + ';\n'; open(os.path.join(OUT, v + '.js'), 'w').write(s); print(v, round(len(s) / 1e6, 2), 'Mo', flush=True)
o = ['// Ce que disent les habitants. Fichier fabriqué par tools/voix/paquet.py à partir de tools/voix/repliques.json.', 'const SAY = {']
for v, c in F.items():
    if v != 'duos': o.append(' %s: {' % v); o += ['  %s: %s,' % (k, json.dumps(l, ensure_ascii=False)) for k, l in c.items()]; o.append(' },')
o.append(' duos: ['); o += ['  %s,' % json.dumps(x, ensure_ascii=False) for x in F['duos']]; o += [' ],', '};']
open(os.path.join(JS, 'repliques.js'), 'w').write('\n'.join(o).replace('œ', 'oe').replace('Œ', 'Oe') + '\n'); print('phrases sans son :', miss)
