"""Turn brands' published GARMENT measurements into the body measurements they fit.

Pattern makers draft garment = body + ease (Bewegungszugabe / bolluk payı), so body = garment − ease.
Ease per garment type and fit comes from sizes/ease.json (pattern-cutting literature, sources inside).
Half widths measured flat are doubled first. A garment value G with ease [min, typ, max] fits bodies from G − max to G − min.
Inseam takes no ease.

Usage: python3 -I sizes/derive.py <garment_dir> <out.json>
"""
import json, glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
EASE = json.load(open(os.path.join(HERE, 'ease.json')))
RANK = {'low': 0, 'medium': 1, 'high': 2}
ALIAS = {'altinyildiz': 'altinyildizclassics'}
# left out: Sarar (the published table looks like body values under collar sizes) and Hatemoğlu (its pages show conflicting tables)
SKIP = {'sarar', 'hatemoglu'}
FIT_PREF = {'regular': 0, 'slim': 1, 'loose': 2, 'oversize': 3}

def ease(gender, garment, fit, m):
    for g in (gender, 'women'):
        cell = EASE.get(g, {}).get(garment, {})
        if isinstance(cell, dict) and isinstance(cell.get(fit), dict) and cell[fit].get(m):
            return cell[fit][m]
    return None

def conv(c):
    rows = []
    for r in c['rows']:
        out = {'label': r['label'], 'eu': r.get('eu')}
        for m in ('chest', 'waist', 'hip'):
            v = r.get(m)
            e = ease(c['gender'], c['garment'], c['fit'], m)
            if not v or not e:
                out[m] = None
                continue
            k = 2 if c['flat'] else 1
            lo, hi = (x * k if x is not None else None for x in v)
            g = hi if hi is not None else lo
            g0 = lo if lo is not None else hi
            out[m] = [round((g0 - e[2]) * 2) / 2, round((g - e[0]) * 2) / 2]
        out['inseam'] = r.get('inseam')
        rows.append(out)
    return rows

def main(src, dst):
    brands = {}
    for f in sorted(glob.glob(os.path.join(src, '*.json'))):
        for b in json.load(open(f)):
            bid = re.sub(r'[^a-z0-9]', '', b['id'].lower())
            bid = ALIAS.get(bid, bid)
            if bid in SKIP:
                continue
            for c in b.get('garment_charts', []):
                if len(c['rows']) < 3:
                    continue
                key = (c['gender'], c['cat'])
                cur = brands.setdefault(bid, {'id': bid, 'brand': 'Altınyıldız Classics' if bid == 'altinyildizclassics' else b['brand'], 'origin': b.get('origin', ''), 'shops': b.get('shops', []),
                                              'runs': 'true', 'fit_de': '', 'fit_en': '', 'best': {}})
                score = (RANK[c['confidence']], -FIT_PREF.get(c['fit'], 9), len(c['rows']))
                if key not in cur['best'] or score > cur['best'][key][0]:
                    cur['best'][key] = (score, c)
    out = []
    for b in brands.values():
        charts = []
        for (g, cat), (_, c) in sorted(b.pop('best').items()):
            rows = conv(c)
            if not any(r[m] for r in rows for m in ('chest', 'waist', 'hip')):
                continue
            charts.append({'gender': g, 'cat': cat, 'rows': rows, 'source': c['source'],
                           'confidence': 'medium' if c['confidence'] == 'high' else 'low',
                           'derived': {'garment': c['garment'], 'fit': c['fit']}})
        if charts:
            b['charts'] = charts
            out.append(b)
    json.dump(out, open(dst, 'w'), ensure_ascii=False, indent=1)
    print(len(out), 'brands,', sum(len(b['charts']) for b in out), 'derived charts')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
