# 주간 묵상집(content.py 형식)을 앱 data.json에 합칩니다.
# 사용: python3 add_week.py <주간 모듈 폴더> <data.json> [모듈명, 기본 w0118]
import sys, json, re, importlib
sys.path.insert(0, sys.argv[1])
W = importlib.import_module(sys.argv[3] if len(sys.argv) > 3 else 'w0118')
M = W.META
P = sys.argv[2]
D = json.load(open(P, encoding='utf-8'))
strip = lambda s: re.sub(r'<[^>]+>', '', s)
WD = {'월요일':'월','화요일':'화','수요일':'수','목요일':'목','금요일':'금'}
start = M['start']
D['weeks'] = [w for w in D['weeks'] if w['start'] != start]
D['weeks'].append({'start': start, 'name': M['name'], 'motto': M['motto'],
  'h1': M['name'] + ' 매일 묵상집', 'verse': M['app_verse'], 'file': M['file']})
D['weeks'].sort(key=lambda w: w['start'])
new = []
for d in W.DAYS:
    m, dd = re.findall(r'\d+', d['date'])
    date = '2027-%02d-%02d' % (int(m), int(dd))
    no, name, ly = d['hymn_s']; no2, name2 = d['hymn_e']
    new.append({'date': date, 'wd': WD[d['wd']], 'week': start, 'title': d['title'], 'theme': d['theme'],
      'ref': ', '.join(d['refs']),
      'hymnStart': {'no': int(no), 'name': name, 'lyric': ly}, 'hymnEnd': {'no': int(no2), 'name': name2, 'lyric': ''},
      'key': {'text': d['key'][0], 'ref': d['key'][1]},
      'sections': [
        {'k': 'background', 't': '배경 이해하기', 'p': d['bg']},
        {'k': 'original', 't': '원문 들여다보기', 'p': [strip(d['orig'])]},
        {'k': 'meditation', 't': '말씀 묵상', 'p': d['med']},
        {'k': 'wesley', 't': '웨슬리 신학 코너', 'sub': d['wes_title'], 'p': [d['wes_en'], d['wes_ko'], d['wes']]}],
      'questions': ['[%s] %s' % q for q in d['qs']], 'practice': d['action'], 'prayer': d['prayer'], 'unity': ''})
dates = {x['date'] for x in new}
D['days'] = sorted([x for x in D['days'] if x['date'] not in dates] + new, key=lambda x: x['date'])
json.dump(D, open(P, 'w', encoding='utf-8'), ensure_ascii=False)
print('days', len(D['days']), 'weeks', len(D['weeks']))
