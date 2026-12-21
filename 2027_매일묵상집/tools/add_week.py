# 주간 묵상집(content.py 형식)을 앱 data.json에 합칩니다.
# 사용: python3 add_week.py <content 폴더> <data.json>
import sys, json, re
sys.path.insert(0, sys.argv[1])
import extra, content
P = sys.argv[2]
D = json.load(open(P, encoding='utf-8'))
strip = lambda s: re.sub(r'<[^>]+>', '', s)
WD = {'월요일':'월','화요일':'화','수요일':'수','목요일':'목','금요일':'금'}
start = '2027-01-18'
D['weeks'] = [w for w in D['weeks'] if w['start'] != start]
D['weeks'].append({'start': start, 'name': '주현절 후 제2주간', 'motto': '와서 보라, 하늘이 열리는 은혜',
  'h1': '주현절 후 제2주간 매일 묵상집',
  'verse': {'text': '하늘이 열리고 하나님의 사자들이 인자 위에 오르락내리락 하는 것을 보리라', 'ref': '요한복음 1:51'},
  'file': '2027_주간묵상집/270118_지석교회_주현절후제2주간_매일묵상집.html'})
D['weeks'].sort(key=lambda w: w['start'])
new = []
for d in content.DAYS:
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
