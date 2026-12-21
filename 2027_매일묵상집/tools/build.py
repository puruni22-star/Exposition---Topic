import json,re,sys
sys.path.insert(0,'/nonexistent')
R=json.load(open(sys.argv[1])); OUT=sys.argv[2]
BOOKS='창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야애가 예레미야 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록'.split()
ABBR='창 출 레 민 신 수 삿 룻 삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계'.split()
A2B={'창':'창세기','출':'출애굽기','레':'레위기','민':'민수기','신':'신명기','수':'여호수아','삿':'사사기','룻':'룻기','삼상':'사무엘상','삼하':'사무엘하','왕상':'열왕기상','왕하':'열왕기하','대상':'역대상','대하':'역대하','스':'에스라','느':'느헤미야','에':'에스더','욥':'욥기','시':'시편','잠':'잠언','전':'전도서','아':'아가','사':'이사야','렘':'예레미야','애':'예레미야애가','겔':'에스겔','단':'다니엘','호':'호세아','욜':'요엘','암':'아모스','옵':'오바댜','욘':'요나','미':'미가','나':'나훔','합':'하박국','습':'스바냐','학':'학개','슥':'스가랴','말':'말라기','마':'마태복음','막':'마가복음','눅':'누가복음','요':'요한복음','행':'사도행전','롬':'로마서','고전':'고린도전서','고후':'고린도후서','갈':'갈라디아서','엡':'에베소서','빌':'빌립보서','골':'골로새서','살전':'데살로니가전서','살후':'데살로니가후서','딤전':'디모데전서','딤후':'디모데후서','딛':'디도서','몬':'빌레몬서','히':'히브리서','약':'야고보서','벧전':'베드로전서','벧후':'베드로후서','요일':'요한일서','요이':'요한이서','요삼':'요한삼서','유':'유다서','계':'요한계시록'}
BK='(?:'+'|'.join(sorted(BOOKS,key=len,reverse=True))+')'
AB='(?:'+'|'.join(sorted(ABBR,key=len,reverse=True))+')'
REF=re.compile('('+BK+r')\s*(\d+)(?:\s*[:：장]\s*(\d+))?[^가-힣()]{0,40}?(?:편|절)?')
WD='월화수목금'
THEMES=[('선행 은총',r'선행\s*은총|선행은총|Prevenient'),('칭의',r'칭의|Justification'),('거듭남',r'거듭남|중생|New Birth'),('성화',r'(?<!사회적 )(?<!사회적)성화|Sanctification'),('완전한 사랑',r'완전한\s*사랑|온전한\s*사랑|그리스도인의\s*완전|Perfect')]
DEFTHEME=['선행 은총','칭의','거듭남','성화','완전한 사랑']
def clean(t): return re.sub(r'\s+',' ',t).strip()
def secs(d,k): return [p for kk,v in d['seq'] if kk==k for p in v]
out=[]
for d in R['days']:
    i=WD.index(d['wd'])
    head=secs(d,'head'); hs=' '.join(head+secs(d,'text')[:1])
    h2=d['h2']
    title=re.sub(r'^\s*(?:[월화수목금]요일\s*)?\(?\s*\d{1,2}월\s*\d{1,2}일[^)]*\)?\s*[-–—·:]?\s*','',h2)
    title=re.sub(r'^[월화수목금]요일\s*\([^)]*\)\s*[-–—·:]?\s*','',title)
    title=re.sub(r'^[·\-–—\s]+','',title).strip()
    # theme
    theme=None
    tm=re.search(r'테마\s*[:：]?\s*(.+?)\s*(?:\||본문|$)',hs)
    if tm:
        theme=re.sub(r'\([^)]*[A-Za-z][^)]*\)','',tm[1]).strip(' |·')
    if not theme:
        src=hs+' '+h2; best=None
        for name,rx in THEMES:
            mm=re.search(rx,src)
            if mm and (best is None or mm.start()<best[0]): best=(mm.start(),name)
        theme=best[1] if best else DEFTHEME[i]
    theme=re.sub(r'\s+',' ',theme)
    themeLike=bool(re.fullmatch(r'(선행\s*은총|칭의|거듭남|성화|완전한 사랑)[^가-힣]*(?:·\s*사회적 성화)?[^가-힣]*',title)) or not title
    # head lines w/o h2 (e.g. 03-08)
    if not title or themeLike:
        for l in head:
            if re.search(r'\d{1,2}월\s*\d{1,2}일|요일|Grace|Justification|Birth|Sanctification|Perfect|^\d+$|테마|본문',l): continue
            if REF.match(l): continue
            if 4<len(l)<40: title=l; themeLike=False; break
    # ref
    ref=None
    m=re.search(r'본문\s*[:：]?\s*((?:'+BK+'|'+AB+r')\s*\d.+?)(?:\s*\||$)',hs)
    if m: ref=m[1].strip()
    if not ref:
        for l in head+secs(d,'text')[:2]:
            l2=re.sub(r'^(오늘의 본문|본문)\s*','',l)
            if REF.match(l2): ref=l2; break
    if ref:
        ref=re.sub(r'\s*\((?:성령강림|오늘의 언어|지석교회)[^)]*\)\s*','',ref)
        ref=re.sub(r'\s*(웨슬리 신학.*|함께 읽는 본문\s*)','',ref) if '웨슬리 신학' in ref else ref
        ref=ref.replace('함께 읽는 본문','·').replace('참고 ','').strip(' ·|')
        ref=re.sub(r'\s*·\s*·\s*',' · ',ref)
        ref=re.sub(r'(?<![가-힣])('+AB+r')\s+(?=\d)',lambda m:A2B[m[1]]+' ',ref)
        ref=re.sub(r'\s*등$','',ref)
        ref=re.sub(r'\s*\([^)]*(?:주일|미리|연결|이어짐|계속|대지)[^)]*\)','',ref).strip(' ·')
    # hymns
    def hymn(k):
        v=secs(d,k)
        if not v: return None
        t=clean(' '.join(v))
        m=re.search(r'(\d{1,3})\s*장\s*[\"“「〈<]?\s*([^\"”」〉>·\d]+?)\s*[\"”」〉>]',t) or re.search(r'(\d{1,3})\s*장\s*[·\-]?\s*([가-힣 ,!]+)',t)
        if not m: return {'raw':t[:120]}
        name=m[2].strip(' ·‘’\'"')
        lyric=None
        q=re.findall(r'[\"“]([^\"”]{12,})[\"”]',t[m.end():])
        if q: lyric=q[0]
        return {'no':int(m[1]),'name':name,'lyric':lyric}
    hs1=hymn('hymn_start'); he=hymn('hymn_end')
    if hs1 and he and hs1.get('no') and he.get('no')==hs1['no'] and not he.get('lyric') and not secs(d,'hymn_end')[0].startswith(('마무리','후렴')):
        pass
    # questions
    qs=[]
    for q in secs(d,'questions'):
        q=clean(q)
        if len(q)<6: continue
        if re.fullmatch(r'\[[^\]]+\]',q):
            qs.append(q); continue
        qs.append(q)
    # merge "[label]" + next
    q2=[]
    for q in qs:
        if q2 and re.fullmatch(r'\[[^\]]+\]',q2[-1]): q2[-1]=q2[-1]+' '+q
        else: q2.append(q)
    # split inline multiple "[x] ... [y] ..."
    q3=[]
    for q in q2:
        parts=re.split(r'(?=\[[^\]]{2,10}\])',q)
        q3+= [p.strip() for p in parts if len(p.strip())>5]
    qs=[re.sub(r'^\d+[.)]\s*','',q) for q in q3]
    prayers=secs(d,'prayer')
    unity=secs(d,'unity')
    # split prayer sections: unity-like before questions
    pseq=[(k,v) for k,v in d['seq'] if k=='prayer']
    main_prayer=None
    if len(pseq)>1:
        for k,v in pseq:
            t=' '.join(v)
            if re.search(r'통일|휴전선|남과 북|북녘|갈라진 (민족|땅)',t) and main_prayer is None and v is not pseq[-1][1]:
                unity+=v
            else: main_prayer=(main_prayer+' ' if main_prayer else '')+t
    else:
        main_prayer=' '.join(prayers)
    main_prayer=clean(main_prayer or '')
    practice=clean(' '.join(secs(d,'practice')))
    # display sections
    S=[]
    names={'sunday':'주일 말씀 이어보기','text':'오늘의 본문','background':'배경 이해하기','original':'원문 들여다보기','meditation':'말씀 묵상','wesley':'웨슬리 신학 코너','unity':'평화통일 기도'}
    for k,v in d['seq']:
        if k not in names: continue
        v=[clean(x) for x in v if clean(x)]
        if k=='text' and ref and v and clean(v[0]) in (ref,): v=v[1:]
        if not v: continue
        if S and S[-1]['k']==k: S[-1]['p']+=v
        else: S.append({'k':k,'t':names[k],'p':v})
    # wesley title line
    for s in S:
        if s['k']=='wesley':
            p=s['p']
            if p and p[0].startswith('##'): p[0]=p[0][2:]
            p[:]=[x for x in p if x.strip()]
            if p and len(p[0])<60 and not re.match(r'^[\"“]',p[0]):
                s['sub']=re.sub(r'^[^\w가-힣]*(웨슬리 신학 코너|웨슬리와 함께)\s*[-–—:]?\s*','',p[0]).strip(); p.pop(0)
    # key verse
    kv=None
    for s in S:
        if s['k']=='text':
            for x in s['p']:
                mm=re.match(r'^[“"]([^”"]{8,})[”"]',x)
                if mm: kv={'text':mm[1].strip(),'ref':None}; break
            if kv: 
                # nearest ref line in text sec
                for x in s['p']:
                    if REF.match(x) and len(x)<40: kv['ref']=x; break
                break
    if not kv:
        alltxt0=' '.join(x for s in S if s['k'] in('background','meditation','sunday') for x in s['p'])
        mainbook=None
        if ref:
            mb=re.match(BK,ref); mainbook=mb[0] if mb else None
        cands=[]
        paras=[x for s_ in S if s_['k'] in('background','meditation','sunday') for x in s_['p']]
        pos=0
        found=[]
        for para in paras:
            for mm in re.finditer(r'“([^“”]{14,140})”\s*(?:\(([^)]{1,30})\))?',para): found.append((pos+mm.start(),mm[1],mm[2]))
            segs=para.split('"')
            off=0
            for j,sg in enumerate(segs):
                if j%2==1 and len(segs)%2==1 and 14<=len(sg)<=140:
                    after=segs[j+1] if j+1<len(segs) else ''
                    m2=re.match(r'\s*\(([^)]{1,30})\)',after)
                    found.append((pos+off,sg,m2[1] if m2 else None))
                off+=len(sg)+1
            pos+=len(para)+1
        for st,q,rr in found:
            q=q.strip()
            if re.match(r'^(고|라|며|는|을|를|이|가|로|으로|이라|라고|하고|와|과|에|의|실|은)\s',q) or re.search(r'\(\d',q): continue
            if not re.search(r'(니라|하라|리라|도다|이다|니다|노라|소서|느니라|시니라|지어다|리이다|나이다|이라|라|다)[.!?…]?$',q): continue
            if re.search(r'[A-Za-z]',q): continue
            ctx=' '.join(paras)[max(0,st-40):st]
            if re.search(r'(하면|갖추면|애쓰면),',q): continue
            if re.search(r'웨슬리|생각|착각|여깁니다|믿습니다|말하곤|합니다\.\s*$|천사가 나타나',ctx+q) and not rr: continue
            score=0; rref=None
            if rr:
                r2=re.sub(r'^('+AB+r')\s*(?=\d)',lambda m:A2B[m[1]]+' ',rr.strip())
                if re.match(BK+r'\s*\d+[:：]\d+',r2): score=3; rref=re.match(BK+r'\s*\d+[:：][\d\-–,]+',r2)[0]
                elif re.match(r'\d+[:：]\d+',r2) and mainbook: score=2; rref=mainbook+' '+re.match(r'\d+[:：][\d\-–,]+',r2)[0]
            mm=type('o',(),{})(); mm.start=lambda st=st: st
            if not score and len(q)>=18:
                score=1; rref=None
            if score: cands.append((score,-mm.start(),q,rref))
        if cands:
            cands.sort(reverse=True); kv={'text':cands[0][2],'ref':cands[0][3]}
            if cands[0][0]==1: kv['inText']=True
    if not kv:
        alltxt=' '.join(x for s in S if s['k'] in('background','meditation','text','sunday') for x in s['p'])
        for mm in re.finditer(r'[“"]([^”"]{12,110})[”"]\s*\(((?:'+BK+'|'+AB+r')\s*\d+[:：]\d+[^)]{0,12})\)',alltxt):
            kv={'text':mm[1],'ref':mm[2]}; break
    if kv and kv['ref']:
        kv['ref']=re.sub(r'^('+AB+r')\s*(?=\d)',lambda m:A2B[m[1]]+' ',kv['ref'].strip())
    if not kv:
        for w in R['weeks']:
            if w['start']==d['week'] and w.get('verse'): kv=dict(w['verse']); kv['week']=True
    if not kv: kv={'text':title,'ref':ref}
    if not kv.get('ref'): kv['ref']=ref
    if themeLike and kv: title=re.split(r'[,，.]',kv['text'])[0][:24]
    out.append({'date':d['date'],'wd':d['wd'],'week':d['week'],'title':title,'theme':theme,'ref':ref,'hymnStart':hs1,'hymnEnd':he,
                'key':kv,'sections':S,'questions':qs,'practice':practice,'prayer':main_prayer,'unity':clean(' '.join(unity)) if unity else ''})
weeks=[]
for w in R['weeks']:
    txt=' '.join([w['h1']]+w['cover'][:8]+[w['file']])
    SEAS=r'(신년\s*주간|주현절\s*후\s*제?\s*\d+\s*주|사순절\s*(?:제\s*)?(?:\d+|둘째|셋째|넷째|다섯째)\s*주|고난\s*주간|부활절\s*제?\s*\d+\s*주|성령강림\s*주일|성령강림\s*후\s*(?:제\s*\d+|마지막)\s*주|성삼위일체\s*주간|대림절\s*(?:후\s*)?제?\s*\d+\s*주|성탄절\s*후\s*제?\s*\d+\s*주)'
    mm=re.search(SEAS,w['h1']+' '+' '.join(w['cover'][:8])) or re.search(SEAS,w['file'])
    seasonName=None
    if mm:
        seasonName=re.sub(r'\s+','',mm[1])
        seasonName=re.sub(r'(주현절|성령강림|대림절|성탄절)(후)?','\\1 \\2 ',seasonName).replace('  ',' ')
        seasonName=re.sub(r'제?(\d+)주$',r'제\1주간',seasonName).replace('후 제',' 후 제').replace('  ',' ').strip()
        seasonName=re.sub(r'(사순절|부활절)제?(\d+)',r'\1 제\2',seasonName)
        seasonName=seasonName.replace('주일','주일 주간') if seasonName.endswith('주일') else seasonName
    motto=w['h1'] if not re.search(r'묵상집',w['h1']) else ''
    name=w['h1']
    m=re.search(r'([가-힣\s]*?(?:주현절|사순절|고난주간|부활절|성령강림|대림절|성탄절|신년|성삼위)[^\n]*?(?:주간|주일|주)(?:\s*매일\s*묵상집)?)',' '.join([w['h1']]+w['cover'][:6]))
    season=re.sub(r'\s*매일\s*묵상집.*','',m[1]).strip() if m else ''
    season=re.sub(r'^지석교회\s*','',season)
    nm=(seasonName or season or w['h1']).replace('  ',' ')
    for a,b in [('신년주간','신년 주간'),('사순절둘째주','사순절 제2주간'),('성삼위일체주간','성삼위일체 주간'),('마지막주','마지막 주간'),('고난주간','고난 주간')]: nm=nm.replace(a,b)
    weeks.append({'start':w['start'],'name':nm,'motto':motto,'h1':w['h1'],'verse':w.get('verse'),'file':w['file']})
LBL=re.compile(r'^(묵 오늘의 묵상|본문 관찰 · 흐름 따라가기)$')
for d in out:
    for x in d['sections']: x['p']=[q for q in x['p'] if not LBL.match(q.strip())]
    d['sections']=[x for x in d['sections'] if x['p']]
    d['questions']=[re.sub(r'^Q\s*\d*\s*[.:]\s*','',q) for q in d['questions']]
json.dump({'weeks':weeks,'days':out},open(OUT,'w'),ensure_ascii=False)
print(len(out))
