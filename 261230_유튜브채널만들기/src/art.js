// 두 문서가 함께 쓰는 그림: 표지의 거리, 계정 비교 도식, 단순화한 화면 그림
const C = require('./content');
const INK = '#17233f', BRICK = '#c93f28', SUN = '#ffd25e', SKY = '#dceaf6', WHITE = '#fff', FOG = '#aebccd';
const play = (x, y, s, f) => `<path d="M${x - s * .4} ${y - s * .5}L${x + s * .55} ${y}L${x - s * .4} ${y + s * .5}Z" fill="${f}" stroke="${f}" stroke-width="${s * .16}" stroke-linejoin="round"/>`;
function house(x, base, w, h, roof, wall, top, door) {
  const y = base - h, cx = x + w / 2, ww = w * .56, wh = ww * .66, wy = y + h * .16;
  return `<g><path d="M${x} ${y}h${w}v${h}h${-w}z" fill="${wall}"/><path d="M${x - w * .09} ${y + 1}L${cx} ${y - roof}L${x + w * 1.09} ${y + 1}z" fill="${top}"/>
  <rect x="${cx - ww / 2}" y="${wy}" width="${ww}" height="${wh}" rx="${w * .07}" fill="${SUN}"/>${play(cx, wy + wh / 2, wh * .5, INK)}
  <path d="M${cx - w * .13} ${base}v${-h * .27}a${w * .13} ${w * .13} 0 0 1 ${w * .26} 0v${h * .27}z" fill="${door}"/></g>`;
}
const tree = (x, base, s) => `<path d="M${x} ${base}v${-s}" stroke="${INK}" stroke-width="${s * .07}"/><ellipse cx="${x}" cy="${base - s * .95}" rx="${s * .34}" ry="${s * .5}" fill="#7fa6c9"/>`;
exports.street = () => { const b = 380; return `<svg viewBox="0 0 1200 400" aria-hidden="true">${tree(48, b, 120)}${tree(515, b, 150)}${tree(1010, b, 110)}
  ${house(100, b, 150, 190, 72, WHITE, INK, BRICK)}${house(300, b, 172, 236, 84, INK, BRICK, WHITE)}${house(570, b, 140, 166, 70, WHITE, BRICK, INK)}${house(765, b, 186, 262, 92, BRICK, INK, WHITE)}${house(1052, b, 118, 150, 58, WHITE, INK, BRICK)}
  <path d="M-3000 ${b + 10}H4200" stroke="${INK}" stroke-width="20"/></svg>`; };
const room = (x, y, n, st) => `<rect x="${x}" y="${y}" width="104" height="70" rx="8" fill="${st === 'bad' ? BRICK : st === 'dim' ? '#6f7f98' : SUN}"/><text x="${x + 52}" y="${y + 43}" text-anchor="middle" font-size="21" font-weight="700" fill="${st === 'ok' ? INK : WHITE}">채널 ${n}</text>`;
exports.houses = () => { const H = C.houses;
  const one = `<svg viewBox="0 0 330 300" aria-hidden="true"><path d="M45 100h240v190h-240z" fill="${INK}"/><path d="M20 102L165 18L310 102z" fill="${INK}"/><text x="165" y="84" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">구글 계정 A</text>${room(57, 116, 1, 'bad')}${room(169, 116, 2, 'dim')}${room(57, 200, 3, 'dim')}${room(169, 200, 4, 'dim')}<path d="M0 290h330" stroke="${INK}" stroke-width="5"/></svg>`;
  const sm = (x, y, n, l, bad) => `<path d="M${x} ${y}h124v76h-124z" fill="${bad ? '#fff' : INK}" stroke="${INK}" stroke-width="3"/><path d="M${x - 12} ${y + 1}L${x + 62} ${y - 48}L${x + 136} ${y + 1}z" fill="${INK}"/><text x="${x + 62}" y="${y - 9}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">계정 ${l}</text><rect x="${x + 12}" y="${y + 13}" width="100" height="50" rx="8" fill="${bad ? BRICK : SUN}"/><text x="${x + 62}" y="${y + 45}" text-anchor="middle" font-size="20" font-weight="700" fill="${bad ? '#fff' : INK}">채널 ${n}</text>`;
  const many = `<svg viewBox="0 0 330 300" aria-hidden="true">${sm(24, 62, 1, 'A', 1)}${sm(182, 62, 2, 'B')}${sm(24, 212, 3, 'C')}${sm(182, 212, 4, 'D')}<path d="M0 139h330M0 290h330" stroke="${INK}" stroke-width="5"/></svg>`;
  return `<figure class="houses" id="houses"><div class="pair">${[[one, H.one], [many, H.many]].map(([s, t]) => `<div>${s}<b>${t.t}</b><p>${t.d}</p></div>`).join('')}</div><figcaption>${H.cap}</figcaption></figure>`; };
const n = i => `<i class="pin">${i}</i>`;
const win = (body, o = '') => `<div class="win ${o}"><div class="bar"><s></s><s></s><s></s></div>${body}</div>`;
const field = (l, v, p = '', c = '') => `<div class="fld ${c}"><span>${l}</span><em>${v}</em>${p}</div>`;
const M = {
  chrome: () => win(`<div class="addr"><u>google.com</u><b class="dots hot">⋮${n(2)}</b></div><div class="body right"><div class="menu"><p>새 탭</p><p>새 창</p><p class="hot">새 시크릿 창${n(3)}</p><p>방문 기록</p><p>다운로드</p></div></div>`),
  create: () => win(`<div class="body mid"><div class="dlg"><h5>내 프로필</h5><div class="ava"></div>${field('이름', '우리동네 이야기', n(3))}${field('핸들', '@ourtown_story', n(3))}<div class="end"><span>취소</span><b class="btn hot">채널 만들기${n(4)}</b></div></div></div>`, 'dim'),
  setting: () => win(`<div class="body two"><div class="side"><p class="on">계정</p><p>알림</p><p>재생 및 실적</p><p>개인 정보 보호</p></div><div class="main"><h5>내 YouTube 채널</h5><div class="who"><div class="ava"></div><div><b>우리동네 이야기</b><p class="lk hot">채널 추가 또는 관리${n('가')}</p><p class="lk hot">고급 설정 보기${n('나')}</p></div></div><div class="keys"><p>${n('가')}새 채널을 만들 때</p><p>${n('나')}브랜드 채널인지 확인할 때</p></div></div></div>`),
  profile: () => win(`<div class="body"><div class="ttl"><h5>채널 맞춤설정</h5><b class="btn hot">게시${n(5)}</b></div><div class="g">${field('이름', '우리동네 이야기', n(3))}${field('핸들', '@ourtown_story', n(3))}</div>${field('설명', '귀촌 생활과 텃밭 가꾸기, 제철 밥상 이야기를 매주 전합니다.', n(4), 'tall')}</div>`),
  studio: () => win(`<div class="body mid"><div class="dlg wide"><h5>설정</h5><div class="two"><div class="side"><p>일반</p><p class="on">채널${n(2)}</p><p>업로드 기본 설정</p><p>권한</p></div><div class="main"><div class="tabs2"><b>기본 정보</b><span class="hot">고급 설정${n(4)}</span></div>${field('거주 국가', '대한민국', n(2))}${field('키워드', '귀촌 생활, 텃밭 가꾸기', n(3))}</div></div><div class="end"><span>닫기</span><b class="btn hot">저장${n(5)}</b></div></div></div>`, 'dim'),
};
exports.shot = k => `<figure class="shot" id="shot-${k}"><div role="img" aria-label="${C.shots[k].alt}">${M[k]()}</div><figcaption>${C.shots[k].cap}</figcaption></figure>`;
