# Range les phrases enregistrées dans les fichiers lus par le jeu, et fabrique repliques.js et dialogues.js.
#   python paquet.py [phrases isolées (raw)] [répliques de conversation (jeu)]
import json, sys, os, re, glob, hashlib, base64, subprocess, wave
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); RAW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'raw'); JEU = sys.argv[2] if len(sys.argv) > 2 else os.path.join(D, 'jeu'); JS = os.path.join(D, '../../app/src/main/assets/js'); OUT = os.path.join(JS, 'voix'); os.makedirs(OUT, exist_ok=True)
F = json.load(open(os.path.join(D, 'repliques.json'))); C = json.load(open(os.path.join(D, 'dialogues.json'))); PK = 4; miss = [0, 0]
oe = lambda s: s.replace('œ', 'oe').replace('Œ', 'Oe'); CITE = re.compile('Aldebert|Perrin|Maïwenn|Isaure|Barnabé|Philomène|Tino|Lison|Colombine')
# Les sujets devenus des conversations n'ont plus de phrases isolées, sauf ceux qu'on lance en passant
TREE = {t['ctx'] for L in C.values() for t in L}; GARDE = {'saved', 'grudge', 'home'}
def clip(a):
    d0, v, t = a; f = os.path.join(d0, v + '_' + hashlib.md5(t.encode()).hexdigest()[:10] + '.wav')
    if not os.path.exists(f): return None
    with wave.open(f) as w: d = w.getnframes() / w.getframerate()
    # L'encodage est gardé à côté du son : seules les prises nouvelles ou refaites sont encodées
    c = f[:-4] + '.webm'
    if not os.path.exists(c) or os.path.getmtime(c) < os.path.getmtime(f):
        r = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-i', f, '-c:a', 'libopus', '-b:a', '16k', '-application', 'voip', '-ac', '1', '-map_metadata', '-1', '-f', 'webm', '-y', c + '.tmp'], capture_output=True); assert r.returncode == 0, r.stderr
        os.replace(c + '.tmp', c)
    return [round(d, 2), base64.b64encode(open(c, 'rb').read()).decode()]
def write(n, o): s = 'VOXD[' + json.dumps(n) + '] = ' + json.dumps(o, separators=(',', ':')) + ';\n'; open(os.path.join(OUT, n + '.js'), 'w').write(s); return len(s)
for f in glob.glob(os.path.join(OUT, '*.js')): os.remove(f)
S2 = {v: {k: l for k, l in c.items() if k not in TREE or k in GARDE} for v, c in F.items() if v != 'duos'}
with ThreadPoolExecutor(4) as P:
    for v in S2:
        o = {}; n = 0
        for k, L in S2[v].items(): r = list(P.map(clip, [(RAW, v, t) for t in L])); miss[0] += r.count(None); o[k] = [c or 0 for c in r]
        J = [(f'{i}:{j}', t) for i, S in enumerate(F['duos']) for j, (a, t) in enumerate(S) if a == v]; r = list(P.map(clip, [(RAW, v, t) for _, t in J])); miss[0] += r.count(None); o['duo'] = {k: c for (k, _), c in zip(J, r) if c}; n += write(v, o)
        for i in range(0, len(C[v]), PK):
            J = [(f'{i + j}.{k}', q['s']) for j, t in enumerate(C[v][i:i + PK]) for k, q in t['n'].items()]; r = list(P.map(clip, [(JEU, v, t) for _, t in J])); miss[1] += r.count(None); n += write(f'{v}-{i // PK}', {k: c for (k, _), c in zip(J, r) if c})
        print(v, round(n / 1e6, 2), 'Mo', flush=True)
o = ['// Ce que les habitants lancent en passant. Fichier fabriqué par tools/voix/paquet.py à partir de tools/voix/repliques.json.', 'const SAY = {']
for v, c in S2.items(): o.append(' %s: {' % v); o += ['  %s: %s,' % (k, json.dumps(l, ensure_ascii=False)) for k, l in c.items()]; o.append(' },')
o.append(' duos: ['); o += ['  %s,' % json.dumps(x, ensure_ascii=False) for x in F['duos']]; o += [' ],', '};']
open(os.path.join(JS, 'repliques.js'), 'w').write(oe('\n'.join(o)) + '\n')
o = ['// Les conversations à choix. Fichier fabriqué par tools/voix/paquet.py à partir de tools/voix/dialogues.json.', 'const DIA = {']
for v, L in C.items():
    o.append(' %s: [' % v)
    for t in L:
        n = {}
        for k, q in t['n'].items():
            a = [q['s'], q['e'], q.get('r') or 0, {'gemmes': 'gem', 'coeur': 'coeur'}.get(q.get('don'), 0), q.get('note') or 0]
            while a and not a[-1]: a.pop()
            n[k] = a
        x = {'c': t['ctx'], **({'si': t['si']} if t.get('si') else {}), **({'sauf': t['sauf']} if t.get('sauf') else {}), 'n': n}; J = json.dumps(n, ensure_ascii=False)
        if CITE.search(J): x['v'] = 1
        if v == 'forge' and 'Gaspard' in J: x['g'] = 1
        o.append('  ' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) + ',')
    o.append(' ],')
open(os.path.join(JS, 'dialogues.js'), 'w').write(oe('\n'.join(o + ['};'])) + '\n'); print('sans son : phrases', miss[0], ', répliques', miss[1])
