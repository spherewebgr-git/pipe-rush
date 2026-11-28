#!/usr/bin/env python3
"""Έλεγχος του levels/levels.txt: διαστάσεις, σύμβολα, πλήθος σωλήνων,
προσβασιμότητα κλειδιού / εξόδου / όλων των σωλήνων (8 κατευθύνσεις, οι τοίχοι εμποδίζουν).
Η πλημμύρα δεν προσομοιώνεται ακόμα: οι διαδρομές ελέγχου (win/sweep) θα την καλύψουν."""
import sys, collections
C, R = 7, 8
HIDDEN = set('KLAGCB'); PIPES = HIDDEN | {'P'}; OK = PIPES | set('.#SH')

def parse(path):
    levels, cur, ingrid = [], None, False
    for raw in open(path, encoding='utf8'):
        line = raw.rstrip('\n')
        if line.startswith('#') and not ingrid: continue
        if line.startswith('== '):
            cur = {'id': line[3:].strip(), 'grid': []}; levels.append(cur); ingrid = False; continue
        if cur is None: continue
        if ingrid:
            if line.strip() == '': ingrid = False; continue
            if line.startswith('#') and len(cur['grid']) >= R: ingrid = False; continue
            cur['grid'].append(line.strip()); continue
        if line.startswith('#') or not line.strip(): continue
        k, _, v = line.partition(':')
        if k.strip() == 'grid': ingrid = True
        else: cur[k.strip()] = v.strip()
    return levels

def bfs(g, start):
    seen = {start}; q = collections.deque([start])
    while q:
        x, y = q.popleft()
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                nx, ny = x + dx, y + dy
                if (dx or dy) and 0 <= nx < C and 0 <= ny < R and (nx, ny) not in seen and g[ny][nx] != '#':
                    seen.add((nx, ny)); q.append((nx, ny))
    return seen

def check(lv):
    out, g = [], lv['grid']
    if len(g) != R or any(len(r) != C for r in g):
        return [f"πλέγμα {len(g)} γραμμές / μήκη {[len(r) for r in g]}, αναμένεται {C}x{R}"]
    bad = {ch for r in g for ch in r} - OK
    if bad: out.append(f"άγνωστα σύμβολα: {''.join(sorted(bad))}")
    find = lambda ch: [(x, y) for y in range(R) for x in range(C) if g[y][x] == ch]
    S, H = find('S'), find('H')
    if len(S) != 1 or S[0][1] != 0: out.append("χρειάζεται ακριβώς ένα S στη γραμμή 0")
    if len(H) != 1 or H[0][1] != 0: out.append("χρειάζεται ακριβώς ένα H στη γραμμή 0")
    if any(ch in PIPES for ch in g[0]): out.append("η γραμμή 0 (επιφάνεια) δεν έχει σωλήνες")
    if len(find('K')) != 1: out.append(f"κλειδιά: {len(find('K'))}, αναμένεται 1")
    if len(find('A')) != 1: out.append(f"αμμωνίτες: {len(find('A'))}, αναμένεται 1")
    n = sum(ch in PIPES for r in g for ch in r)
    exp = int(lv['pipes']) if lv.get('pipes', '').isdigit() else None
    if exp is not None and n != exp: out.append(f"σωλήνες: {n}, ο κατάλογος λέει {exp}")
    if n > 36: out.append(f"σωλήνες: {n}, πάνω από το όριο 36")
    if S and H:
        reach = bfs(g, S[0])
        for ch, name in (('K', 'κλειδί'), ('H', 'έξοδος')):
            for p in find(ch):
                if p not in reach: out.append(f"{name} στο {p} δεν είναι προσβάσιμο")
        miss = [(x, y) for y in range(R) for x in range(C) if g[y][x] in PIPES and (x, y) not in reach]
        if miss: out.append(f"Full Sweep αδύνατο: απρόσιτοι σωλήνες {miss}")
    leaks = len(find('L'))
    info = f"σωλήνες {n}, διαρροές {leaks}" + (" (πλημμύρα δυνατή)" if leaks >= 3 else "")
    return out, info

if __name__ == '__main__':
    path = sys.argv[1] if len(sys.argv) > 1 else 'levels/levels.txt'
    fails = 0
    for lv in parse(path):
        res = check(lv)
        errs, info = (res, '') if isinstance(res, list) else res
        print(f"{lv['id']} {lv.get('name','')}: {info}")
        for e in errs: print('   ✗', e)
        fails += bool(errs)
    sys.exit(1 if fails else 0)
