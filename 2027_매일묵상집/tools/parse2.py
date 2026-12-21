import re,glob,json,datetime,os,sys
from bs4 import BeautifulSoup, NavigableString, Tag
SRC=sys.argv[1]; OUT=sys.argv[2]
BLOCK={'p','li','h1','h2','h3','h4','h5','h6','blockquote','td','th','dt','dd','div','section','article','header','footer','ul','ol','table','tr','figure','figcaption','aside','main','pre'}
LEAFY={'p','li','h1','h2','h3','h4','h5','h6','blockquote','td','th','dt','dd','figcaption','pre'}
SKIP={'script','style','nav','svg','button'}
def norm(s): return re.sub(r'\s+',' ',s.replace('\xa0',' ')).strip()
BOXMAP=[('hymn','hymn'),('wesley','wesley'),('question','questions'),('action','practice'),('practice','practice'),('prayer','prayer'),
        ('scripture','text'),('reading-box','text'),('day-scripture','text'),('word','original'),('orig','original'),('term','original')]
def boxkey(node,root,lastlabel=None):
    n=node
    while n is not None and n is not root:
        if isinstance(n,Tag):
            cls=' '.join(n.get('class') or []).lower()
            for a,k in BOXMAP:
                if re.search(r'(^|\s|-)'+a,cls) and not re.search(r'banner|nav|toc',cls):
                    if lastlabel is not None and lastlabel is not n and n in list(lastlabel.parents):
                        return None
                    return k
        n=n.parent
    return None
def blocks(node):
    out=[]
    def walk(n):
        if isinstance(n,NavigableString):
            t=norm(str(n))
            if t: out.append(('txt',t,n.parent))
            return
        if not isinstance(n,Tag) or n.name in SKIP: return
        if n.name in LEAFY or not any(isinstance(c,Tag) and c.name in BLOCK for c in n.descendants):
            t=norm(n.get_text(' '))
            if t: out.append((n.name,t,n))
            return
        buf=[]
        def flush():
            t=norm(' '.join(buf))
            if t: out.append(('txt',t,n))
            buf.clear()
        for c in n.children:
            if isinstance(c,Tag) and (c.name in BLOCK or any(isinstance(d,Tag) and d.name in BLOCK for d in c.descendants)):
                flush(); walk(c)
            elif isinstance(c,Tag):
                if c.name in SKIP: continue
                buf.append(c.get_text(' '))
            else: buf.append(str(c))
        flush()
    walk(node)
    return out
BOOKS='창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야애가 예레미야 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록'.split()
ABBR='창 출 레 민 신 수 삿 룻 삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계'.split()
BOOKRE='(?:'+'|'.join(sorted(BOOKS,key=len,reverse=True))+')'
REFLINE=re.compile(r'^(?:본문\s*[:：]?\s*|오늘의 본문\s*)?((?:'+BOOKRE+r')\s*\d+(?:[:：]\d+)?[\d\-–—~,;·:：\s]*(?:편|절)?(?:\s*[,·;]\s*(?:'+BOOKRE+r')?\s*\d+(?:[:：]\d+)?[\d\-–—~,;·:：\s]*(?:편|절)?)*)')
HEBGRK=re.compile(r'[\u0590-\u05FF\u0370-\u03FF\u1F00-\u1FFF]')
# heading / prefix labels
PFX=[('hymn_start',r'(?:시작|여는)\s*(?:찬송|송|찬양)\s*[:：]?'),('hymn_end',r'(?:마무리|마침|닫는|파송)\s*(?:찬송|송|찬양)\s*[:：]?'),('hymn',r'오늘의\s*찬송\s*[:：]?'),
 ('background',r'배경(?:\s*이해하기|\s*읽기)?\s*[:：]?'),('original',r'(?:원문\s*들여다보기|원문\s*묵상|원문|히브리어\s*묵상|헬라어\s*묵상|오늘의\s*단어|단어\s*묵상)\s*[:：—-]?'),
 ('meditation',r'(?:말씀\s*묵상|오늘의\s*묵상|묵상)\s*[:：—-]?'),
 ('unity',r'평화\s*통일\s*(?:기도|을 위한 기도)[^가-힣]*(?:교동에서 드리는 기도)?'),('wesley',r'(?:웨슬리\s*신학\s*코너|웨슬리와\s*함께|웨슬리\s*신학|웨슬리의\s*목소리|JOHN WESLEY)'),
 ('questions',r'(?:소그룹\s*)?(?:나눔\s*질문|나누기\s*질문|함께\s*나눌\s*질문|나눔|질문|속회\s*나눔)\s*[:：]?'),
 ('practice',r'(?:오늘의\s*)?실천(?:\s*과제|\s*챌린지)?\s*[:：—-]?'),('prayer',r'(?:오늘의\s*기도|마무리\s*기도|함께\s*드리는\s*기도|기도)\s*[:：—-]?'),
 ('text',r'(?:오늘의\s*본문|오늘의\s*말씀|본문\s*읽기|말씀\s*읽기|성경\s*본문)\s*[:：]?'),('sunday',r'(?:지난\s*주일\s*말씀|어제\s*본문|주일\s*말씀)\s*이어보기\s*[:：]?')]
def prefix_label(t,tag,inbox):
    s=re.sub(r'^[^\w가-힣\[“"]+','',t)
    for k,r in PFX:
        m=re.match(r,s)
        if m:
            rest=s[m.end():].strip(' :：—-–·|')
            # pure label (heading-like)
            if not rest: return k,''
            # label followed by content: accept only for strong labels
            strong=k in ('unity','hymn_start','hymn_end','hymn','original','wesley','practice','sunday','text','background') or (k in('meditation','prayer','questions') and re.match(r'(말씀\s*묵상|오늘의\s*묵상|오늘의\s*기도|소그룹|나눔\s*질문|함께\s*나눌)',s))
            if strong and (tag in ('h2','h3','h4','strong','b') or len(s)>len(rest)):
                if k=='wesley':
                    return k, rest
                return k,rest
    return None
WD='월화수목금'
THEMES=[('선행 은총',r'선행\s*은총|Prevenient'),('칭의',r'칭의|Justification'),('거듭남',r'거듭남|중생|New Birth'),('성화',r'성화|Sanctification'),('완전한 사랑',r'완전한\s*사랑|온전한\s*사랑|그리스도인의\s*완전|Perfect')]
DEFTHEME=['선행 은총','칭의','거듭남','성화','완전한 사랑']
def week_start(fn):
    m=re.match(r'(\d{2})(\d{2})(\d{2})',os.path.basename(fn))
    d=datetime.date(2000+int(m[1]),int(m[2]),int(m[3]))
    if d.weekday()==6: d+=datetime.timedelta(1)
    return d
files=[f for f in sorted(glob.glob(SRC+'/*/*.html')) if '묵상' in f]
by={}
for f in files:
    ws=week_start(f)
    if ws not in by or os.path.getsize(f)>os.path.getsize(by[ws]): by[ws]=f
days=[]; weeks=[]
for ws,f in sorted(by.items()):
    soup=BeautifulSoup(open(f,encoding='utf-8').read(),'lxml')
    for s in soup(['script','style']): s.decompose()
    h1=soup.find('h1')
    cont=[t for t in soup.find_all(id=True) if re.fullmatch(r'day[1-5]|day-(mon|tue|wed|thu|fri)|mon|tue|wed|thu|fri',t['id'])]
    cover=soup.find(id='cover') or soup.find(class_=re.compile('cover'))
    cb=[b[1] for b in blocks(cover)] if cover else []
    wk={'start':ws.isoformat(),'file':os.path.relpath(f,SRC),'h1':norm(h1.get_text(' ')) if h1 else '','cover':cb[:20]}
    # cover verse
    cv=None
    for i,t in enumerate(cb):
        m=re.search(r'[“"]([^”"]{10,200})[”"]\s*\(?((?:'+BOOKRE+r')\s*\d+[:：]\d+[^)]*)\)?',t)
        if m: cv={'text':m[1],'ref':m[2].strip(' )')}; break
        if re.match(r'^[“"]',t) and i+1<len(cb) and re.match(r'^\(?(?:'+BOOKRE+r')\s*\d+',cb[i+1]):
            cv={'text':t.strip('“”" '),'ref':cb[i+1].strip('() ')}; break
    wk['verse']=cv
    weeks.append(wk)
    assert len(cont)==5,(f,len(cont))
    for i,c in enumerate(cont):
        date=ws+datetime.timedelta(i)
        others=[o for o in cont if o is not c]
        def owner(n):
            while n is not None:
                if n is c: return True
                if any(n is o for o in others): return False
                n=n.parent
            return False
        B=[b for b in blocks(c) if owner(b[2])]
        h2=next((h for h in c.find_all('h2') if owner(h)),None)
        title=norm(h2.get_text(' ')) if h2 else ''
        d={'date':date.isoformat(),'wd':WD[i],'week':ws.isoformat(),'h2':title,'seq':[]}
        cur='head'; origcount=0; lastlabel=None
        for tag,t,node in B:
            if re.match(r'^(Day\s*\d|Back Page|이 한 주를 마치며|마침\s*$|한 주를 마치며)',t): break
            bk=boxkey(node,c,lastlabel); rawbk=boxkey(node,c)
            pl=prefix_label(t,tag,bk)
            key=None; text=t
            if pl:
                key,text=pl
                lastlabel=node if isinstance(node,Tag) else None
                if key=='hymn' : key='hymn_start' if not any(s[0]=='hymn_start' for s in d['seq']) else 'hymn_end'
            elif bk:
                key=bk
                if key=='hymn':
                    key='hymn_end' if any(s[0]=='hymn_start' for s in d['seq']) and cur!='hymn_start' else 'hymn_start'
                    if cur in('hymn_start','hymn_end'): key=cur
            if key is None:
                # heuristics
                if re.match(r'^Q\d?\s*[.:]',t): key='questions'; text=re.sub(r'^Q\d?\s*[.:]\s*','',t)
                elif HEBGRK.search(t[:12]) and len(t)<60: key='original'; origcount=0
                elif t.rstrip().endswith('아멘.') and len(t)>40 and cur not in ('prayer','hymn_end','hymn_start'): key='prayer'
                elif cur=='original' and origcount>=3 and rawbk!='original': key='meditation'
                elif cur=='text' and rawbk!='text' and not re.match(r'^[“"『「(]',t) and len(t)>80 and not REFLINE.match(t): key='meditation'
                elif cur in('hymn_start','hymn_end') and len(t)>60 and not re.match(r'^[“"]',t) and not re.search(r'\d+장',t): key='meditation' if cur=='hymn_start' and not any(s[0] in('meditation',) for s in d['seq']) else cur
                else: key=cur
            if key!=cur:
                cur=key; origcount=0
                d['seq'].append([key,[]])
            elif not d['seq']: d['seq'].append([key,[]])
            if key=='original': origcount+=1
            if text: d['seq'][-1][1].append(text)
        days.append(d)
json.dump({'weeks':weeks,'days':days},open(OUT,'w'),ensure_ascii=False,indent=1)
print(len(weeks),len(days))
