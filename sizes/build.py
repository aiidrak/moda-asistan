"""Merge the brand size-chart research files and inline them into index.html.

Usage: python3 -I sizes/build.py [research_dir ...]
- With research dirs: merges every *.json there (later dirs win per gender+category) into sizes/brands.json (brands without charts are skipped).
- Always: writes a compact copy of sizes/brands.json between the BRANDS markers in index.html.
"""
import json, glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DB = os.path.join(HERE, 'brands.json')
CATS = ('tops', 'bottoms', 'jeans', 'dresses', 'all')

RANK = {'low': 0, 'medium': 1, 'high': 2}

def merge(srcs):
    """Later folders win: a chart for the same gender and category replaces an earlier one unless the earlier one is more trusted."""
    out = {}
    files = [f for s in srcs for f in sorted(glob.glob(os.path.join(s, '*.json')))]
    for f in files:
        for b in json.load(open(f)):
            if not b.get('charts'):
                continue
            for c in b['charts']:
                assert c['gender'] in ('women', 'men') and c['cat'] in CATS, (b['id'], c)
            prev = out.get(b['id'])
            if prev:
                for c in b['charts']:
                    same = [i for i, o in enumerate(prev['charts']) if o['gender'] == c['gender'] and o['cat'] == c['cat']]
                    if not same:
                        prev['charts'].append(c)
                    elif RANK[c['confidence']] >= RANK[prev['charts'][same[0]]['confidence']]:
                        prev['charts'][same[0]] = c
                if prev.get('runs', 'true') == 'true' and b.get('runs', 'true') != 'true':
                    prev.update(runs=b['runs'], fit_de=b.get('fit_de', ''), fit_en=b.get('fit_en', ''))
            else:
                out[b['id']] = b
    brands = sorted(out.values(), key=lambda b: b['brand'].lower())
    with open(DB, 'w') as fh:
        json.dump({'updated': '2026-12', 'brands': brands}, fh, ensure_ascii=False, indent=1)
    return brands

def compact(brands):
    def r(v):
        return v if v is None else [x if x is None or x != int(x) else int(x) for x in v]
    res = []
    for b in brands:
        res.append({'id': b['id'], 'n': b['brand'], 'r': b.get('runs', 'true'), 'f': [b.get('fit_de', ''), b.get('fit_en', '')],
                    'c': [{'g': c['gender'][0], 'k': c['cat'], 'q': c['confidence'][0], 's': c.get('source', ''), **({'d': c['derived']['fit']} if c.get('derived') else {}),
                           'rows': [[x['label'], x.get('eu'), r(x.get('chest')), r(x.get('waist')), r(x.get('hip')), r(x.get('inseam'))] for x in c['rows']]}
                          for c in b['charts']]})
    return json.dumps(res, ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    brands = merge(sys.argv[1:]) if len(sys.argv) > 1 else json.load(open(DB))['brands']
    page = os.path.join(ROOT, 'index.html')
    html = open(page, encoding='utf-8').read()
    data = compact(brands).replace('</', '<\\/')
    new, n = re.subn(r'/\*BRANDS\*/.*?/\*/BRANDS\*/', lambda m: '/*BRANDS*/' + data + '/*/BRANDS*/', html, flags=re.S)
    if n != 1:
        sys.exit('BRANDS marker not found exactly once in index.html')
    open(page, 'w', encoding='utf-8').write(new)
    print(len(brands), 'brands,', sum(len(b['charts']) for b in brands), 'charts inlined')
