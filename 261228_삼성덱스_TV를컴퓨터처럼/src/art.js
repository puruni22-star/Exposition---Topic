// 삽화(SVG). HTML에 직접 넣고, Word에는 그림으로 저장해 쓴다.
const INK = '#151a33', BLUE = '#2f4bdb', SKY = '#cdd8ff', SUN = '#ffce54', W = '#fff', G = '#d9deee';
const r = (x, y, w, h, f, rx = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const t = (x, y, s, n, f = INK, o = '') => `<text x="${x}" y="${y}" font-size="${n}" fill="${f}" font-weight="700" ${o}>${s}</text>`;
const win = (x, y, w, h, name, body, c = BLUE) => `<g>${r(x + 5, y + 7, w, h, '#0b1230', 8, 'opacity=".22"')}${r(x, y, w, h, W, 8)}<path d="M${x} ${y + 38}V${y + 8}a8 8 0 0 1 8-8h${w - 16}a8 8 0 0 1 8 8v30z" fill="${c}"/>${t(x + 14, y + 27, name, 20, W)}<g transform="translate(${x + w - 24} ${y + 19})" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M-5-5L5 5M5-5L-5 5"/></g>${body}</g>`;
const lines = (x, y, ws, gap = 20, h = 8) => ws.map((w, i) => r(x, y + i * gap, w, h, G, 4)).join('');
const desk = (x, y) => `<g transform="translate(${x} ${y})">${r(0, 0, 660, 372, SKY)}<path d="M0 372V250C140 180 260 330 420 250S600 170 660 200V372z" fill="#a9baff"/>
${win(26, 24, 296, 214, '인터넷', r(42, 76, 264, 26, '#eef1fa', 13) + `<circle cx="58" cy="89" r="6" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M62 94l5 5" stroke="${INK}" stroke-width="2.5"/>` + r(42, 116, 82, 62, SUN, 5) + lines(138, 120, [160, 168, 120]) + lines(42, 194, [250, 180]))}
${win(346, 44, 288, 252, '문서', lines(366, 100, [180], 0, 12) + lines(366, 128, [248, 240, 248, 210, 244, 120]) + r(490, 226, 3, 18, BLUE))}
${win(150, 172, 242, 162, '유튜브', r(150, 210, 242, 124, INK) + `<path d="M256 246v50l42-25z" fill="${W}"/>`, '#c9302f')}
${r(0, 342, 660, 30, INK)}${[0, 1, 2, 3, 4].map(i => r(258 + i * 30, 348, 18, 18, [BLUE, SUN, '#c9302f', W, '#53c29a'][i], 5)).join('')}${r(14, 350, 14, 14, W, 3)}
<path d="M446 262l0 34 9-8 7 15 8-4-7-14 12-1z" fill="${INK}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></g>`;
const tv = inner => `${r(20, 16, 696, 408, INK, 16)}${inner}<path d="M230 424l-22 34M506 424l22 34" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
const svg = (w, h, b, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${b}</svg>`;
exports.scene = svg(800, 500, `${tv(desk(38, 34))}
<g>${r(618, 218, 156, 274, W, 26)}${r(624, 224, 144, 262, INK, 21)}${r(632, 250, 128, 210, '#2a3157', 10)}<circle cx="696" cy="237" r="4" fill="#5a6390"/>${t(696, 440, '터치패드', 19, W, 'text-anchor="middle"')}<circle cx="700" cy="346" r="27" fill="${SUN}" opacity=".35"/><circle cx="700" cy="346" r="15" fill="${SUN}"/><path d="M652 392c4-26 14-40 32-45" stroke="${SUN}" stroke-width="4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/></g>`, 'TV에 인터넷, 문서, 유튜브 창이 떠 있고 휴대전화를 터치패드로 쓰는 모습');
const phone = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${r(0, 0, 150, 300, W, 18)}${r(12, 26, 126, 60, SKY, 8)}${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => r(16 + (i % 3) * 43, 104 + Math.floor(i / 3) * 48, 32, 32, [BLUE, SUN, '#53c29a', '#c9302f', G, BLUE, SUN, G, '#53c29a'][i], 9)).join('')}${r(45, 276, 60, 6, G, 3)}</g>`;
exports.mirror = svg(736, 470, tv(r(38, 34, 660, 372, '#05070f') + phone(276, 42, 1.19)), '미러링: 휴대전화 화면이 TV에 그대로 보이는 모습');
exports.dex = svg(736, 470, tv(desk(38, 34)), '덱스: TV에 바탕 화면과 여러 창이 나타난 모습');
const Q = [
  ['와이파이', '<path d="M-14-3a20 20 0 0 1 28 0M-8 4a11 11 0 0 1 16 0"/><circle cy="10" r="2"/>', 1], ['소리', '<path d="M-12-4h6l8-7V11l-8-7h-6zM8-6a9 9 0 0 1 0 12"/>', 1], ['블루투스', '<path d="M-8-7L8 7 0 14V-14L8-7-8 7"/>', 0],
  ['회전', '<path d="M12-3A12 12 0 1 0 11 6M12-11v8H4"/>', 0], ['비행기', '<path d="M0-14v28M-14 3L0-4 14 3M-6 13L0 9l6 4"/>', 0], ['DeX', '<rect x="-14" y="-11" width="28" height="18" rx="2"/><path d="M-6 13H6"/>', 2]];
exports.quick = svg(640, 350, `${r(130, 6, 380, 338, INK, 34)}${r(142, 18, 356, 314, '#f4f6fd', 24)}${t(166, 58, '빠른 설정창', 22)}
${Q.map(([n, i, on], k) => { const x = 206 + (k % 3) * 114, y = 112 + Math.floor(k / 3) * 130; return `${on === 2 ? `<circle cx="${x}" cy="${y}" r="42" fill="none" stroke="${SUN}" stroke-width="8"/>` : ''}<circle cx="${x}" cy="${y}" r="31" fill="${on ? BLUE : '#c6cce0'}"/><g transform="translate(${x} ${y})" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${i}</g>${t(x, y + 62, n, 20, on === 2 ? BLUE : INK, 'text-anchor="middle"')}`; }).join('')}`, '빠른 설정창에서 DeX 버튼의 위치 예시');
