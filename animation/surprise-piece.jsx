const C = {
  bg: '#f5ead8', surface: '#ebddc5', text: '#201e1d', accent: '#c67139', a2: '#7a8a5e',
  n100: '#f9f4ed', n300: '#dcd3c4', n400: '#c0b6a5', n700: '#645c50',
  a200: '#ffe1d0', a300: '#ffc6a5', a600: '#b2622d', a700: '#8c491a',
  s100: '#f0fae1', s200: '#e1eecc', s300: '#ccdbb2', s700: '#56633f',
};
const H = '"Caprasimo", system-ui, sans-serif';
const B = '"Figtree", system-ui, sans-serif';
const lerp = (a, b, p) => a + (b - a) * p;
const MOTION = {
  enter: (T, s, d = 0.7) => Easing.easeOutCubic(clamp((T - s) / d, 0, 1)),
  pop: (T, s, d = 0.6) => Easing.easeOutBack(clamp((T - s) / d, 0, 1)),
  draw: (T, s, d = 1) => Easing.easeInOutCubic(clamp((T - s) / d, 0, 1)),
};
const fadeUp = (p, dist = 36) => ({ opacity: clamp(p, 0, 1), transform: `translateY(${(1 - p) * dist}px)` });
const popIn = (p, origin = '50% 50%') => ({ opacity: clamp(p * 2, 0, 1), transform: `scale(${Math.max(p, 0)})`, transformOrigin: origin });
const ph = (p) => (window.SP_PHOTOS && window.SP_PHOTOS[p]) || p;
const abs = (left, top, extra) => ({ position: 'absolute', left, top, ...extra });

function Panel({ T, from, to, outLead = 0.35, children }) {
  const i = MOTION.enter(T, from - 0.2, 0.7);
  const o = to == null ? 0 : MOTION.enter(T, to - outLead, 0.6);
  const op = i * (1 - o);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op, visibility: op < 0.001 ? 'hidden' : 'visible',
      transform: `translateX(${(1 - i) * 80 - o * 80}px)` }}>{children}</div>
  );
}

const TONES = {
  accent: { background: C.accent, color: C.text },
  sage: { background: C.s200, color: C.s700 },
  neutral: { background: C.surface, color: C.text },
  dark: { background: C.text, color: C.bg },
};
function Tag({ tone = 'neutral', style, children }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 24px', borderRadius: 999,
      font: `700 24px ${B}`, letterSpacing: '0.06em', textTransform: 'none', whiteSpace: 'nowrap',
      ...TONES[tone], ...style }}>{children}</div>
  );
}

function Cabin({ x, base, w, h, body, roof, lit, windows = 2, style }) {
  const s = w * 0.74, rh = s / Math.SQRT2;
  const ws = w * (windows === 2 ? 0.18 : 0.14);
  const wx = windows === 2 ? [0.12, 0.70] : [0.06, 0.24, 0.62, 0.80];
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: base - h - rh, width: w, height: h + rh, ...style }}>
      <div style={{ position: 'absolute', left: w / 2 - s / 2, top: rh - s / 2, width: s, height: s,
        transform: 'rotate(45deg)', borderRadius: s * 0.14, background: roof }}></div>
      <div style={{ position: 'absolute', left: 0, top: rh, width: w, height: h, borderRadius: Math.min(22, w * 0.12), background: body }}></div>
      {wx.map((f, i) => (
        <div key={i} style={{ position: 'absolute', left: w * f, top: rh + h * 0.24, width: ws, height: ws,
          borderRadius: ws * 0.3, background: lit ? C.a300 : C.n100,
          boxShadow: lit ? `0 0 ${ws * 0.6}px ${C.a300}` : 'none' }}></div>
      ))}
      <div style={{ position: 'absolute', left: w * 0.39, top: rh + h * 0.46, width: w * 0.22, height: h * 0.54,
        borderRadius: `${w * 0.11}px ${w * 0.11}px 6px 6px`, background: roof }}></div>
    </div>
  );
}

function Car({ x, y, ang = 0, flip = false, style }) {
  const body = '#474238', glass = C.n300;
  return (
    <div style={{ position: 'absolute', left: x - 65, top: y - 34, width: 130, height: 62,
      transform: `rotate(${ang}deg) scaleX(${flip ? -1 : 1})`, transformOrigin: '65px 34px', ...style }}>
      <div style={{ position: 'absolute', left: 14, top: -3, width: 74, height: 5, borderRadius: 999, background: C.text }}></div>
      <div style={{ position: 'absolute', left: 6, top: 1, width: 96, height: 26, borderRadius: '10px 30px 4px 4px', background: body }}></div>
      <div style={{ position: 'absolute', left: 14, top: 7, width: 36, height: 13, borderRadius: 4, background: glass }}></div>
      <div style={{ position: 'absolute', left: 55, top: 7, width: 36, height: 13, borderRadius: '4px 18px 4px 4px', background: glass }}></div>
      <div style={{ position: 'absolute', left: 0, top: 20, width: 130, height: 26, borderRadius: '12px 16px 12px 12px', background: body }}></div>
      <div style={{ position: 'absolute', left: 120, top: 25, width: 9, height: 7, borderRadius: 999, background: C.a300 }}></div>
      <div style={{ position: 'absolute', left: 0, top: 26, width: 6, height: 7, borderRadius: 999, background: C.accent }}></div>
      <div style={{ position: 'absolute', left: 20, top: 36, width: 16, height: 16, borderRadius: 999, background: C.text, border: `5px solid ${C.n400}` }}></div>
      <div style={{ position: 'absolute', left: 92, top: 36, width: 16, height: 16, borderRadius: 999, background: C.text, border: `5px solid ${C.n400}` }}></div>
    </div>
  );
}

function Check({ p, size = 40, color = C.n100 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.75"
      strokeLinecap="round" strokeLinejoin="round" style={{ opacity: p > 0.01 ? 1 : 0 }}>
      <path d="M4 12l5 5L20 6" pathLength="1" strokeDasharray={`${p} 1`}></path>
    </svg>
  );
}

function Town({ T, start }) {
  const p = (i) => popIn(MOTION.pop(T, start + i * 0.12), '50% 100%');
  const win = (n, cols, w, h, ww) => Array.from({ length: n }, (_, i) => (
    <div key={i} style={abs(((i % cols) + 0.5) * (w / cols) - ww / 2, 18 + Math.floor(i / cols) * (ww + 14), { width: ww, height: ww, borderRadius: 5, background: C.n100 })}></div>
  ));
  return (
    <React.Fragment>
      <div style={abs(268, 556, { width: 76, height: 164, borderRadius: '38px 38px 14px 14px', background: '#7f8fa3', ...p(1) })}>
        {win(6, 2, 76, 164, 18).map((w) => w)}
      </div>
      <Cabin x={222} base={720} w={100} h={80} body={'#d9b98f'} roof={'#9a6f4e'} style={p(0)} />
      <div style={abs(352, 610, { width: 92, height: 110, borderRadius: 16, background: '#e8a98c', ...p(2) })}>
        <div style={abs(-6, 0, { width: 104, height: 22, borderRadius: 999, background: '#a8523a' })}></div>
        {win(4, 2, 92, 110, 18).map((w, i) => React.cloneElement(w, { style: { ...w.props.style, top: 36 + Math.floor(i / 2) * 32 } }))}
      </div>
      <Cabin x={478} base={720} w={84} h={70} body={'#b9c7a0'} roof={'#6f8a5a'} style={p(3)} />
    </React.Fragment>
  );
}

function Backdrop({ T, total }) {
  const ph = (2 * Math.PI * T) / total;
  return (
    <React.Fragment>
      <div style={abs(1180, -260, { width: 980, height: 980, borderRadius: 999, background: C.surface,
        transform: `translate(${Math.sin(ph) * 50}px, ${Math.cos(ph) * 30}px)` })}></div>
      <div style={abs(-180, 820, { width: 560, height: 560, borderRadius: 999, background: C.s200, opacity: 0.7,
        transform: `translate(${Math.cos(ph) * 40}px, ${Math.sin(ph) * 30}px)` })}></div>
    </React.Fragment>
  );
}

function HeaderTitle({ T, CUES, total, name }) {
  const inP = MOTION.enter(T, 2.5, 0.9);
  const shrink = MOTION.draw(T, CUES.MiaThinks - 0.6, 1.0);
  const out = MOTION.enter(T, total - 0.9, 0.7);
  const flood = MOTION.enter(T, CUES.Surprise - 0.15, 0.7) * (1 - MOTION.draw(T, CUES.Dec27 - 0.45, 0.7));
  return (
    <div style={{ position: 'absolute', left: lerp(160, 80, shrink), top: lerp(390, 50, shrink) + (1 - inP) * 40,
      transform: `scale(${lerp(1, 0.24, shrink)})`, transformOrigin: '0 0', opacity: inP * (1 - out),
      font: `400 150px/1.0 ${H}`, letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>
      <div style={{ color: flood > 0.4 ? C.text : C.accent }}>operation:</div>
      <div style={{ color: C.text }}>{name}’s birthday</div>
    </div>
  );
}

function IntroScene({ T, CUES }) {
  const tagIn = MOTION.pop(T, 0.2, 0.7), tagMove = MOTION.draw(T, 1.8, 0.9), sub = MOTION.enter(T, 3.2), circ = MOTION.pop(T, 3.4, 0.8), cab = MOTION.pop(T, 3.8, 0.7);
  const ts = lerp(3.5, 1, tagMove);
  const bob = Math.sin(T * 2.2) * 6;
  return (
    <Panel T={T} from={0.2} to={CUES.MiaThinks} outLead={0.5}>
      <div style={abs(160, 300, { opacity: clamp(tagIn * 2, 0, 1), transformOrigin: '0 0',
        transform: `translate(${lerp(470, 0, tagMove)}px, ${lerp(150, 0, tagMove)}px) scale(${ts * Math.max(tagIn, 0)})` })}><Tag tone="dark" style={{ textTransform: 'uppercase' }}>top secret</Tag></div>
      <div style={abs(1250, 330, { width: 480, height: 480, borderRadius: 999, background: C.s300, ...popIn(circ) })}></div>
      <div style={abs(1520, 455, { width: 150, height: 130, ...popIn(MOTION.pop(T, 4.0, 0.6)) })}>
        <div style={{ position: 'absolute', inset: 0, transform: 'rotate(18deg)', filter: 'drop-shadow(0 4px 8px rgba(46,43,37,.2))' }}>
          <div style={abs(14, 26, { width: 122, height: 118, boxSizing: 'border-box', borderRadius: 999, border: '15px solid #d4a849',
            boxShadow: 'inset 0 3px 4px rgba(255,240,190,.7), inset 0 -3px 5px rgba(120,80,20,.35), 0 -2px 3px rgba(255,240,190,.5), 0 3px 4px rgba(120,80,20,.3)' })}></div>
          <div style={abs(47, -24, { width: 56, height: 46, clipPath: 'polygon(22% 0, 78% 0, 100% 34%, 50% 100%, 0 34%)',
            background: 'linear-gradient(90deg, rgba(255,255,255,.0) 49%, rgba(255,255,255,.35) 50%, rgba(255,255,255,0) 51%), linear-gradient(180deg, #ffffff 0%, #ffffff 34%, #d6ebf4 35%, #9fc4d6 100%)' })}></div>
          <div style={abs(57, 12, { width: 36, height: 12, borderRadius: '6px 6px 10px 10px', background: 'linear-gradient(180deg, #f7e3a1 0%, #d4a849 55%, #b8862b 100%)' })}></div>
        </div>
      </div>
      <Cabin x={1490} base={700 + bob} w={250} h={160} body={C.accent} roof={C.a700} lit windows={4}
        style={popIn(cab, '50% 100%')} />
      <img src={ph("assets/blob-guy.png")} alt="" style={abs(1920 - 300, 1080 - 238, { width: 300, height: 'auto',
        transform: `translateX(${lerp(340, 0, MOTION.draw(T, 4.2, 1.2))}px)` })} />
    </Panel>
  );
}

const Q = (t, a, b, c) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
const dQ = (t, a, b, c) => 2 * (1 - t) * (b - a) + 2 * t * (c - b);
const P0 = [980, 760], P1 = [1010, 600], P2 = [1235, 580];
const GUESTS = [[180, -30], [245, -115], [175, -200], [-185, -45], [-220, -130], [290, -45], [320, -180], [-160, -215]];
const GUEST_COLORS = [C.a2, C.accent, C.s700, C.a700, C.n700, C.a600, C.s700, C.accent];

function MapScene({ T, CUES, name }) {
  const A = CUES.MiaThinks, R = CUES.Reality;
  const land = MOTION.enter(T, A + 2.0, 0.8);
  const chipIn = MOTION.pop(T, A + 0.1, 0.7), chipMove = MOTION.draw(T, A + 1.5, 0.9), headIn = MOTION.enter(T, A + 2.3);
  const sc = MOTION.pop(T, A + 2.4), road = MOTION.draw(T, A + 3.0, 1.2);
  const lbl = MOTION.enter(T, A + 3.6), carIn = MOTION.pop(T, A + 4.0, 0.5);
  const drive1 = MOTION.draw(T, A + 5.4, 2.4);
  const head1out = 1 - MOTION.enter(T, R - 0.2, 0.5);
  const head2 = MOTION.enter(T, R + 0.2), sub2 = MOTION.enter(T, R + 1.1);
  const wt = T - R - 0.3;
  const wiggle = wt > 0 && wt < 2 ? Math.sin(wt * 9) * 12 * Math.sin((Math.PI * wt) / 2) : 0;
  const bubble = MOTION.pop(T, R + 0.5, 0.5) * (1 - MOTION.enter(T, R + 2.4, 0.4));
  const big = MOTION.pop(T, R + 0.9, 0.7), bigLbl = MOTION.enter(T, R + 1.4);
  const detour = MOTION.draw(T, R + 1.7, 1.0);
  const drive2 = MOTION.draw(T, R + 2.7, 2.2);
  const dimHome = MOTION.enter(T, R + 2.8, 0.8);
  const arrive = MOTION.pop(T, R + 5.0);
  let cx, cy, ang = 0, flip = false;
  if (drive2 > 0) {
    cx = Q(drive2, P0[0], P1[0], P2[0]); cy = Q(drive2, P0[1], P1[1], P2[1]);
    const dx = dQ(drive2, P0[0], P1[0], P2[0]), th = (Math.atan2(dQ(drive2, P0[1], P1[1], P2[1]), dx) * 180) / Math.PI;
    flip = dx < 0; ang = flip ? th - 180 : th;
  } else { cx = lerp(420, 980, drive1) + wiggle; cy = 760; ang = wiggle * 0.5; }
  return (
    <Panel T={T} from={A} to={CUES.Dec26} outLead={0.5}>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.1)', transformOrigin: '960px 720px' }}>
      <div style={abs(160, 500, { width: 1640, height: 440, borderRadius: 220, background: C.s200, opacity: land * 0.8,
        transform: `scale(${lerp(0.94, 1, land)})` })}></div>
      </div>
      <div style={abs(160, 180, { opacity: head1out })}>
        <div style={{ opacity: clamp(chipIn * 2, 0, 1), transformOrigin: '0 0', width: 'max-content',
          transform: `translate(${lerp(400, 0, chipMove)}px, ${lerp(285, 0, chipMove)}px) scale(${lerp(3, 1, chipMove) * Math.max(chipIn, 0)})` }}>
          <Tag tone="sage">what {name} thinks</Tag>
        </div>
        <div style={{ ...fadeUp(headIn), font: `400 76px/1.08 ${H}`, marginTop: 22, maxWidth: 880, letterSpacing: '-0.015em' }}>
          romantic getaway for just us
        </div>
        <div style={{ ...fadeUp(headIn, 20), font: `400 28px/1.4 ${B}`, color: C.n700, marginTop: 20, maxWidth: 880 }}>
          i'll be giving her the ring before we all see each other :)
        </div>
      </div>
      <div style={abs(160, 180, fadeUp(head2))}>
        <Tag tone="accent">what’s really going down</Tag>
        <div style={{ font: `400 76px/1.08 ${H}`, marginTop: 22, maxWidth: 880, letterSpacing: '-0.015em' }}>
          we “get lost”… and oops, it’s all of you!
        </div>
        <div style={{ ...fadeUp(sub2, 20), font: `600 30px ${B}`, color: C.n700, marginTop: 20 }}>
          day 1 · dec 26
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.1)', transformOrigin: '960px 720px' }}>
      <svg width="1920" height="1080" style={abs(0, 0)}>
        <path d="M330 760 L1640 760" stroke={C.n300} strokeWidth="32" strokeLinecap="round" fill="none"
          pathLength="1" strokeDasharray={`${road} 1`} opacity={road > 0.01 ? 1 : 0}></path>
        <clipPath id="roadDashClip"><rect x="330" y="740" width={1310 * road} height="40"></rect></clipPath>
        <path d="M330 760 L1640 760" stroke={C.n100} strokeWidth="4" strokeDasharray="18 22" fill="none" clipPath="url(#roadDashClip)"></path>
        <path d={`M${P0} Q${P1} ${P2}`} stroke={C.a300} strokeWidth="32" strokeLinecap="round" fill="none"
          pathLength="1" strokeDasharray={`${detour} 1`} opacity={detour > 0.01 ? 1 : 0}></path>
      </svg>
      <div style={{ opacity: 1 - dimHome * 0.55 }}>
        <Cabin x={1640} base={720} w={170} h={120} body={C.a2} roof={C.s700} style={popIn(sc, '50% 100%')} />
        <div style={abs(1540, 805, { ...fadeUp(lbl, 16), display: 'flex', flexDirection: 'column', gap: 6 })}>
          <div style={{ font: `400 34px ${H}` }}>decoy cabin</div>
        </div>
      </div>
      <Town T={T} start={A + 2.7} />
      <div style={abs(305, 805, { ...fadeUp(lbl, 16), font: `400 34px ${H}` })}>helen</div>
      <Cabin x={1250} base={560} w={300} h={190} body={C.accent} roof={C.a700} lit windows={4} style={popIn(big, '50% 100%')} />
      {GUESTS.map(([dx, dy], i) => {
        const g = MOTION.pop(T, R + 1.2 + i * 0.12, 0.5);
        const hop = Math.abs(Math.sin(T * 3 + i)) * 6 * g;
        return <div key={i} style={abs(1250 + dx - 22, 560 + dy - 22 - hop, { width: 44, height: 44, borderRadius: 999,
          background: GUEST_COLORS[i], border: `5px solid ${C.n100}`, ...popIn(g) })}></div>;
      })}
      <div style={abs(1150, 120, fadeUp(bigLbl, 16))}><Tag tone="accent">party cabin · everyone</Tag></div>
      <Car x={cx} y={cy} ang={ang} flip={flip} style={popIn(carIn)} />
      <div style={abs(cx - 100, cy - 150, { width: 200, display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
        ...popIn(MOTION.pop(T, A + 4.4, 0.5), '50% 100%') })}>
          {(T >= R + 5.0 ? ['assets/face-5.png', 'assets/face-6.png'] : T >= R + 0.5 ? ['assets/face-3.png', 'assets/face-4.png'] : ['assets/face-1.png', 'assets/face-2.png']).map((src, i) => (
            <img key={i} src={ph(src)} alt="" style={{ height: 96, width: 'auto', display: 'block', marginLeft: i ? -18 : 0,
              position: 'relative', zIndex: 2 - i, filter: 'drop-shadow(0 3px 6px rgba(46,43,37,.18))' }} />
          ))}
      </div>
      <div style={abs(cx + 95, cy - 140, { ...popIn(bubble, '0% 50%') })}>
        <div style={{ padding: '14px 26px', borderRadius: 999, background: C.n100, font: `600 28px ${B}`, boxShadow: '0 3px 10px rgba(46,43,37,.16)', whiteSpace: 'nowrap' }}>
          “whoops… wrong turn?”
        </div>
      </div>
      <div style={abs(1150, 630, popIn(arrive, '0 0'))}><Tag tone="dark">ta-da!</Tag></div>
      </div>
    </Panel>
  );
}

const SNK_SH = 'drop-shadow(0 4px 8px rgba(46,43,37,.2))';
function Snack({ kind }) {
  const A = (l, t, x) => abs(l, t, x);
  if (kind === 'cookie') {
    const chips = [[40, 38], [92, 30], [118, 76], [58, 92], [100, 118], [30, 120], [74, 60]];
    return (
      <div style={{ position: 'relative', width: 160, height: 160, borderRadius: 999, background: '#d19a5b', filter: SNK_SH,
        boxShadow: 'inset -10px -12px 0 rgba(140,73,26,.25)' }}>
        {chips.map(([l, t], j) => <div key={j} style={A(l, t, { width: 20, height: 18, borderRadius: 999, background: '#4a2e1c', transform: `rotate(${j * 40}deg)` })}></div>)}
      </div>
    );
  }
  if (kind === 'donut') {
    const spr = [[38, 30, C.accent], [96, 24, C.a2], [120, 66, C.n100], [110, 108, C.accent], [60, 118, C.a2], [26, 84, C.n100], [72, 22, C.text], [124, 92, C.text]];
    return (
      <div style={{ position: 'relative', width: 150, height: 150, borderRadius: 999, background: '#d9a466', filter: SNK_SH }}>
        <div style={A(10, 8, { width: 130, height: 128, borderRadius: 999, background: C.a300 })}></div>
        {spr.map(([l, t, c], j) => <div key={j} style={A(l, t, { width: 16, height: 6, borderRadius: 999, background: c, transform: `rotate(${j * 55}deg)` })}></div>)}
        <div style={A(52, 52, { width: 46, height: 46, borderRadius: 999, background: C.bg, boxShadow: 'inset 0 4px 6px rgba(46,43,37,.2)' })}></div>
      </div>
    );
  }
  if (kind === 'ramen') {
    return (
      <div style={{ position: 'relative', width: 190, height: 150, filter: SNK_SH }}>
        <div style={A(120, -30, { width: 8, height: 120, borderRadius: 999, background: '#8a5a33', transform: 'rotate(24deg)' })}></div>
        <div style={A(144, -30, { width: 8, height: 120, borderRadius: 999, background: '#a06b3d', transform: 'rotate(30deg)' })}></div>
        <div style={A(0, 40, { width: 190, height: 36, borderRadius: '50%', background: C.n100 })}></div>
        <div style={A(8, 46, { width: 174, height: 26, borderRadius: '50%', background: '#d9a25a', overflow: 'hidden' })}>
          {[0, 1, 2, 3, 4].map((j) => <div key={j} style={A(10 + j * 32, 8, { width: 42, height: 8, borderRadius: 999, background: '#f2d58a', transform: `rotate(${j % 2 ? 14 : -12}deg)` })}></div>)}
        </div>
        <div style={A(40, 36, { width: 44, height: 30, borderRadius: '50%', background: '#fbf1d6' })}></div>
        <div style={A(52, 44, { width: 20, height: 16, borderRadius: '50%', background: '#e7a63a' })}></div>
        <div style={A(98, 40, { width: 40, height: 18, borderRadius: '50%', background: C.a2, transform: 'rotate(-10deg)' })}></div>
        <div style={A(146, 48, { width: 14, height: 14, borderRadius: 999, background: C.text })}></div>
        <div style={A(0, 56, { width: 190, height: 84, borderRadius: '0 0 95px 95px', background: C.accent, boxShadow: 'inset -12px -10px 0 rgba(0,0,0,.15)' })}></div>
        <div style={A(0, 56, { width: 190, height: 14, background: C.n100, borderRadius: 4 })}></div>
        <div style={A(28, 92, { width: 134, height: 10, borderRadius: 999, background: C.n100, opacity: .85 })}></div>
      </div>
    );
  }
  if (kind === 'popcorn') {
    const puffs = [[6, 34], [40, 14], [78, 4], [112, 18], [140, 36], [24, 54], [62, 40], [100, 44], [130, 60]];
    return (
      <div style={{ position: 'relative', width: 190, height: 230, filter: SNK_SH }}>
        {puffs.map(([l, t], j) => <div key={j} style={A(l, t, { width: 46, height: 44, borderRadius: 999, background: '#fbf1d6',
          boxShadow: 'inset -4px -5px 0 #ecd59a' })}></div>)}
        <div style={A(10, 78, { width: 170, height: 152, borderRadius: '0 0 26px 26px', clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)',
          background: `repeating-linear-gradient(90deg, ${C.accent} 0 24px, ${C.n100} 24px 48px)` })}></div>
      </div>
    );
  }
  if (kind === 'chips') {
    return (
      <div style={{ position: 'relative', width: 150, height: 200, filter: SNK_SH }}>
        <div style={A(0, 0, { width: 150, height: 16, background: C.s700, clipPath: 'polygon(0 100%, 0 30%, 8% 0, 16% 30%, 25% 0, 33% 30%, 42% 0, 50% 30%, 58% 0, 67% 30%, 75% 0, 83% 30%, 92% 0, 100% 30%, 100% 100%)' })}></div>
        <div style={A(0, 14, { width: 150, height: 186, borderRadius: '10px 10px 26px 26px', background: C.a2 })}></div>
        <div style={A(25, 60, { width: 100, height: 100, borderRadius: 999, background: C.bg })}></div>
        <div style={A(42, 88, { width: 66, height: 44, borderRadius: '50% 50% 45% 55%', background: '#e7b75a', transform: 'rotate(-14deg)',
          boxShadow: 'inset -5px -5px 0 #c9953a' })}></div>
      </div>
    );
  }
  return (
    <div style={{ position: 'relative', width: 96, height: 180, filter: SNK_SH }}>
      <div style={A(4, 8, { width: 88, height: 164, borderRadius: '10px 10px 14px 14px / 14px 14px 14px 14px', background: C.accent, overflow: 'hidden' })}>
        <div style={A(0, 58, { width: 88, height: 52, background: C.n100 })}></div>
        <div style={A(18, 66, { width: 52, height: 36, borderRadius: 999, background: C.accent })}></div>
        <div style={A(-10, 52, { width: 108, height: 14, borderRadius: 999, background: C.n100, transform: 'rotate(-6deg)' })}></div>
        <div style={A(12, 8, { width: 10, height: 148, borderRadius: 999, background: 'rgba(255,255,255,.3)' })}></div>
        <div style={A(0, 0, { width: 88, height: 164, boxShadow: 'inset -10px 0 0 rgba(0,0,0,.14)' })}></div>
      </div>
      <div style={A(8, 0, { width: 80, height: 20, borderRadius: '50%', background: C.n300 })}></div>
      <div style={A(16, 4, { width: 64, height: 12, borderRadius: '50%', background: C.n400 })}></div>
      <div style={A(36, 6, { width: 26, height: 8, borderRadius: 999, background: C.n100, border: `2px solid ${C.n400}`, boxSizing: 'border-box' })}></div>
      <div style={A(8, 160, { width: 80, height: 20, borderRadius: '0 0 50% 50% / 0 0 100% 100%', background: C.n300 })}></div>
    </div>
  );
}

function Dec26Scene({ T, CUES }) {
  const D = CUES.Dec26;
  const chipIn = MOTION.pop(T, D, 0.6), chipMove = MOTION.draw(T, D + 1.0, 0.7);
  const head = MOTION.enter(T, D + 1.6), sub = MOTION.enter(T, D + 2.0), card = MOTION.enter(T, D + 2.7, 0.8);
  const hero = Math.max(MOTION.pop(T, D + 3.0, 0.7), 0);
  return (
    <Panel T={T} from={D} to={CUES.Dec26Night} outLead={0.4}>
      <div style={abs(160, 220, { opacity: clamp(chipIn * 2, 0, 1), width: 'max-content',
        transform: `translate(${lerp(700, 0, chipMove)}px, ${lerp(297, 0, chipMove)}px) scale(${lerp(3, 1, chipMove) * Math.max(chipIn, 0)})` })}>
        <Tag tone="sage">sat · dec 26</Tag>
      </div>
      <div style={abs(160, 300, fadeUp(head))}>
        <div style={{ font: `400 150px/1 ${H}`, letterSpacing: '-0.02em' }}>it’s go<br />time</div>
      </div>
      <div style={abs(160, 620, { ...fadeUp(sub), font: `600 44px/1.3 ${B}`, color: C.a700 })}>
        doors open at 7!
      </div>
      <img src={ph("uploads/pasted-1795382952223-0.png")} alt="" style={abs(1440, 20, { width: 300, height: 275, objectFit: 'contain', opacity: clamp(hero * 2, 0, 1), transformOrigin: '50% 100%', transform: `translateY(${lerp(260, 0, hero)}px) rotate(${lerp(8, -4, hero)}deg)` })} />
      <div style={abs(1000, 300, { ...fadeUp(card, 40), width: 760, boxSizing: 'border-box', padding: '52px 56px',
        borderRadius: 36, background: C.s200, color: C.s700 })}>
        <div style={{ font: `400 60px/1.05 ${H}`, color: C.text }}>no need to chip in!</div>
        <div style={{ font: `400 34px/1.45 ${B}`, marginTop: 20, textWrap: 'pretty' }}>the airbnb is covered, and i’ll supply general snacks. bring whatever you’d like for yourself or to share!</div>
      </div>
      <div style={abs(160, 690, { width: 1600, height: 220, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' })}>
        {[
          { k: 'soda', r: -4 },
          { k: 'donut', r: 8 },
          { k: 'popcorn', r: -5 },
          { k: 'cookie', r: 6 },
          { k: 'chips', r: -6 },
          { k: 'ramen', r: 6 },
        ].map((c, i) => {
          const p = Math.max(MOTION.pop(T, D + 3.4 + i * 0.15, 0.6), 0);
          const bob = Math.sin(T * 2.6 + i * 1.4) * 6 * p;
          return (
            <div key={i} style={{ opacity: clamp(p * 2, 0, 1), transformOrigin: '50% 100%',
              transform: `translateY(${bob}px) rotate(${c.r * p}deg) scale(${p})` }}><Snack kind={c.k} /></div>
          );
        })}
      </div>
    </Panel>
  );
}

function Dec26NightScene({ T, CUES, name, org }) {
  const N = CUES.Dec26Night;
  const rows = [
    { t: '4:00 pm', title: `${org} checks in` },
    { t: '7:00 pm', title: 'friends arrive', d: 'kill time in the game room!', extras: ['pool table', 'arcade games', 'shuffleboard', 'tv'] },
    { t: '8:00 pm', title: 'everyone inside!', d: 'hard deadline. be there before 8! <3', key: true },
    { t: '8:30 pm', title: `${name} and i “get lost”` },
  ];
  const at = (i) => N + [2.0, 3.3, 6.2, 8.3][i];
  const head = MOTION.enter(T, N + 0.2), rail = MOTION.draw(T, N + 0.9, 1.2);
  const active = rows.reduce((a, _, i) => a + MOTION.draw(T, at(i) - 0.1, 0.6), 0);
  const COLW = 385, GAP = 20, X = (i) => 160 + i * (COLW + GAP);
  const dotX = X(0) + (COLW + GAP) * (Math.max(active, 1) - 1) + COLW / 2 - 16;
  return (
    <Panel T={T} from={N} to={CUES.Surprise} outLead={0.2}>
      <div style={abs(160, 210, { ...fadeUp(head), font: `400 88px/1.05 ${H}`, letterSpacing: '-0.015em' })}>how the night goes</div>
      <div style={abs(160, 416, { width: 1600 * rail, height: 8, borderRadius: 999, background: C.n300 })}></div>
      <div style={abs(dotX, 404, { width: 32, height: 32, borderRadius: 999, boxSizing: 'border-box',
        background: C.accent, border: `6px solid ${C.n100}`, ...popIn(MOTION.pop(T, at(0) - 0.2)) })}></div>
      {rows.map((r, i) => {
        const p = MOTION.enter(T, at(i), 0.7);
        return (
          <div key={i} style={abs(X(i), 480, { width: COLW, height: 470, boxSizing: 'border-box', padding: '36px 34px',
            borderRadius: 32, background: r.key ? C.a200 : C.n100, boxShadow: '0 3px 10px rgba(46,43,37,.12)',
            display: 'flex', flexDirection: 'column', gap: 18, opacity: p, transform: `translateY(${(1 - p) * 50}px)` })}>
            <div style={{ alignSelf: 'flex-start', padding: '12px 26px', borderRadius: 999,
              font: `400 34px ${H}`, background: r.key ? C.accent : C.surface, whiteSpace: 'nowrap' }}>{r.t}</div>
            <div style={{ font: `400 46px/1.08 ${H}`, textWrap: 'pretty' }}>{r.title}</div>
            {r.d && <div style={{ font: `400 28px/1.35 ${B}`, color: r.key ? C.a700 : C.n700, textWrap: 'pretty' }}>{r.d}</div>}
            {r.extras && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {r.extras.map((x, j) => (
                  <div key={j} style={{ padding: '8px 14px', borderRadius: 999, background: C.s200, color: C.s700, whiteSpace: 'nowrap',
                    font: `700 18px ${B}`, letterSpacing: '0.02em', textTransform: 'none',
                    opacity: MOTION.enter(T, at(i) + 0.4 + j * 0.15, 0.5) }}>{x}</div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </Panel>
  );
}

function rand(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const CONFETTI = Array.from({ length: 46 }, (_, i) => ({
  a: rand(i) * Math.PI * 2, d: 380 + rand(i + 50) * 620, s: 18 + rand(i + 90) * 30,
  c: [C.n100, C.text, C.a300, C.s300, C.a700][i % 5],
}));

function SurpriseFlood({ T, CUES }) {
  const S = CUES.Surprise;
  const grow = MOTION.enter(T, S - 0.15, 0.7), shrink = MOTION.draw(T, CUES.Dec27 - 0.45, 0.7);
  const k = grow * (1 - shrink);
  return <div style={abs(960 - 1300, 760 - 1300, { width: 2600, height: 2600, borderRadius: 999, background: C.accent,
    transform: `scale(${k})`, opacity: k > 0.001 ? 1 : 0 })}></div>;
}

function SurpriseScene({ T, CUES }) {
  const S = CUES.Surprise;
  const big = MOTION.pop(T, S + 0.35, 0.7), burst = MOTION.enter(T, S + 0.4, 1.6);
  const sub = MOTION.enter(T, S + 1.5);
  const pics = ['uploads/pasted-1795320964738-0.png', 'uploads/pasted-1795320982524-0.png', 'uploads/pasted-1795320997525-0.png', 'uploads/pasted-1795321013282-0.png', 'uploads/pasted-1795321035304-0.png', 'uploads/pasted-1795321084438-0.png'];
  const sides = ['uploads/0E2FA096-C518-4626-85EB-DEB45A44B734.jpeg', 'uploads/pasted-1795280052167-0.png', 'uploads/pasted-1795280076209-0.png'];
  return (
    <Panel T={T} from={S + 0.2} to={CUES.Dec27} outLead={0.4}>
      {CONFETTI.map((c, i) => {
        const x = 820 + Math.cos(c.a) * c.d * burst, y = 440 + Math.sin(c.a) * c.d * burst + 260 * burst * burst;
        return <div key={i} style={abs(x, y, { width: c.s, height: c.s, borderRadius: 999, background: c.c,
          opacity: burst > 0 ? 1 - MOTION.enter(T, S + 2.6, 1.2) : 0 })}></div>;
      })}
      <div style={abs(160, 250, { ...popIn(big, '0 60%'), font: `400 240px/1 ${H}`, color: C.text, letterSpacing: '-0.02em', textTransform: 'uppercase' })}>surprise!</div>
      <div style={abs(160, 560, { ...fadeUp(sub), font: `400 60px ${H}`, color: C.text })}>then we party — and count down to 12am!</div>
      <div style={abs(160, 700, { width: 1600, height: 260, display: 'flex', justifyContent: 'space-evenly', alignItems: 'flex-end' })}>
        {pics.map((src, i) => {
          const p = Math.max(MOTION.pop(T, S + 2.2 + i * 0.15, 0.6), 0);
          return <img key={i} src={ph(src)} alt="" style={{ height: 250, maxWidth: 220, objectFit: 'contain', opacity: clamp(p * 2, 0, 1), transform: `translateY(${(1 - p) * 40}px) rotate(${(i % 2 ? 4 : -4) * p}deg) scale(${p})` }} />;
        })}
      </div>
      <div style={abs(1560, 990, { width: 'max-content', opacity: clamp(Math.max(MOTION.pop(T, S + 3.7, 0.5), 0) * 2, 0, 1), transform: `scale(${Math.max(MOTION.pop(T, S + 3.7, 0.5), 0)})`, transformOrigin: '0 50%' })}><Tag tone="sage">(tag urself)</Tag></div>
      <div style={abs(1560, 40, { width: 220, height: 580, display: 'flex', flexDirection: 'column', gap: 20 })}>
        {sides.map((src, i) => {
          const p = Math.max(MOTION.pop(T, S + 2.6 + i * 0.15, 0.6), 0);
          return <img key={i} src={ph(src)} alt="" style={{ height: 180, width: 220, objectFit: 'contain', opacity: clamp(p * 2, 0, 1), transform: `scale(${p})` }} />;
        })}
      </div>
    </Panel>
  );
}

function Dec27Scene({ T, CUES }) {
  const D = CUES.Dec27;
  const chipIn = MOTION.pop(T, D, 0.5), chipMove = MOTION.draw(T, D + 0.8, 0.6);
  const head = MOTION.enter(T, D + 1.3), c1 = MOTION.enter(T, D + 1.9), c2 = MOTION.enter(T, D + 2.6), q = MOTION.pop(T, D + 3.3, 0.7);
  const card = { width: 780, height: 400, boxSizing: 'border-box', padding: '44px 50px', borderRadius: 28, display: 'flex', flexDirection: 'column', gap: 18 };
  return (
    <Panel T={T} from={D} to={CUES.Dec28}>
      <div style={abs(160, 200, { opacity: clamp(chipIn * 2, 0, 1), width: 'max-content',
        transform: `translate(${lerp(690, 0, chipMove)}px, ${lerp(317, 0, chipMove)}px) scale(${lerp(3, 1, chipMove) * Math.max(chipIn, 0)})` })}>
        <Tag tone="sage">sun · dec 27</Tag>
      </div>
      <div style={abs(160, 200, { ...fadeUp(head), paddingTop: 70 })}>
        <div style={{ font: `400 96px/1.05 ${H}`, letterSpacing: '-0.015em' }}>round two</div>
      </div>
      <div style={abs(160, 470, { ...card, background: C.s200, ...fadeUp(c1, 50) })}>
        <div style={{ font: `700 24px ${B}`, letterSpacing: '0.06em', textTransform: 'none', color: C.s700 }}>daytime</div>
        <div style={{ font: `400 64px/1.08 ${H}` }}>town adventures & tasty eats</div>
        <div style={{ font: `400 30px/1.4 ${B}`, color: C.s700 }}>walk around town, grab food, see what we find.</div>
      </div>
      <div style={abs(980, 470, { ...card, background: C.a200, ...fadeUp(c2, 50) })}>
        <div style={{ font: `700 24px ${B}`, letterSpacing: '0.06em', textTransform: 'none', color: C.a700 }}>tonight · 6 pm</div>
        <div style={{ font: `400 64px/1.08 ${H}`, color: C.a700 }}>dinner at campfire</div>
        <div style={{ font: `400 30px/1.4 ${B}`, color: C.a600 }}>8160 s main st, helen. menu’s on the website!</div>
      </div>
      <img src={ph("uploads/pasted-1795321445892-0.png")} alt="" style={abs(1420, 70, { width: 320, height: 360, objectFit: 'contain', pointerEvents: 'none',
        transformOrigin: '50% 100%', transform: `scale(${Math.max(q, 0)}) rotate(${Math.sin(T * 2) * 3}deg)` })} />
    </Panel>
  );
}

function Dec28Scene({ T, CUES }) {
  const D = CUES.Dec28;
  const head = MOTION.enter(T, D + 0.1), clock = MOTION.pop(T, D + 0.8, 0.7), sub = MOTION.enter(T, D + 1.8), note = MOTION.enter(T, D + 3.0);
  const tidy = MOTION.enter(T, D + 2.5, 0.7);
  return (
    <Panel T={T} from={D} to={CUES.Close}>
      <div style={abs(160, 200, fadeUp(head))}>
        <Tag tone="sage">mon · dec 28</Tag>
        <div style={{ font: `400 96px/1.05 ${H}`, marginTop: 24, letterSpacing: '-0.015em' }}>checkout<br />time</div>
      </div>
      <div style={abs(160, 560, { ...fadeUp(sub), font: `400 40px/1.4 ${B}`, color: C.n700, maxWidth: 700 })}>
        last morning! let’s leave it spotless!
      </div>
      <div style={abs(160, 660, { display: 'flex', flexDirection: 'column', gap: 22 })}>
        {['tidy rooms', 'trash out, yes all of it', 'wave goodbye to the cabin'].map((it, i) => {
          const st = D + 3.0 + i * 1.0, p = MOTION.enter(T, st - 0.5), tick = MOTION.draw(T, st + 0.3, 0.5), fill = MOTION.enter(T, st + 0.2, 0.3);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(p, 24) }}>
              <div style={{ width: 56, height: 56, borderRadius: 999, boxSizing: 'border-box', border: `5px solid ${C.a2}`,
                background: fill > 0.5 ? C.a2 : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check p={tick} size={32} />
              </div>
              <div style={{ font: `400 40px ${H}` }}>{it}</div>
            </div>
          );
        })}
      </div>
      <img src={ph("uploads/pasted-1795321550766-0.png")} alt="" style={abs(810, 540, { width: 430, zIndex: 2, opacity: tidy, transform: `translateY(${(1 - tidy) * 30}px) rotate(-5deg)` })} />
      <div style={abs(1180, 190, { width: 600, height: 600, borderRadius: 999, background: C.accent, display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...popIn(clock) })}>
        <div style={{ font: `700 30px ${B}`, letterSpacing: '0.08em', textTransform: 'none' }}>checkout</div>
        <div style={{ font: `400 140px/1 ${H}` }}>10 am</div>
      </div>
    </Panel>
  );
}

function CloseScene({ T, CUES, total, name, org }) {
  const D = CUES.Close;
  const b = MOTION.enter(T, D + 0.4), c = MOTION.enter(T, D + 1.4);
  return (
    <Panel T={T} from={D} to={total} outLead={0.9}>
      <div style={abs(160, 360, { ...fadeUp(b), font: `400 120px/1.05 ${H}`, whiteSpace: 'nowrap', color: C.text, display: 'flex', alignItems: 'center', gap: 22 })}>
        <span>thank you for coming!</span>
        <svg width="84" height="84" viewBox="0 0 24 24" fill={C.accent} stroke={C.accent} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round"
          style={{ ...popIn(MOTION.pop(T, D + 1.2, 0.6)), transform: `scale(${Math.max(MOTION.pop(T, D + 1.2, 0.6), 0) * (1 + 0.08 * Math.max(0, Math.sin((T - D) * 6)))})` }}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
        </svg>
      </div>
      <div style={abs(160, 600, { ...fadeUp(c), font: `400 36px ${B}`, color: C.n700 })}>questions? ask me or {org} (not {name} hehe) ;)</div>
      <img src={ph("uploads/pasted-1795379276352-0.png")} alt="" style={abs(1010, 620, { width: 290, borderRadius: 28, boxShadow: '0 12px 28px rgba(46,43,37,.25)', ...fadeUp(c), transform: `${fadeUp(c).transform || ''} rotate(-4deg)` })} />
      <img src={ph("uploads/pasted-1795380072368-0.png")} alt="" style={abs(150, 700, { height: 380, filter: 'drop-shadow(0 10px 18px rgba(46,43,37,.28))', ...fadeUp(c) })} />
      <img src={ph("uploads/pasted-1795380265993-0.png")} alt="" style={abs(480, 790, { width: 400, filter: 'drop-shadow(0 10px 18px rgba(46,43,37,.28))', ...fadeUp(c) })} />
      <img src={ph("uploads/pasted-1795381723309-0.png")} alt="" style={abs(1400, 580, { width: 460, filter: 'drop-shadow(0 10px 18px rgba(46,43,37,.28))', ...fadeUp(c) })} />
    </Panel>
  );
}

function DayRibbon({ T, CUES }) {
  const vis = MOTION.enter(T, CUES.Dec26 - 0.1) * (1 - MOTION.enter(T, CUES.Close - 0.5, 0.6));
  const idx = MOTION.draw(T, CUES.Dec27 - 0.3, 0.8) + MOTION.draw(T, CUES.Dec28 - 0.3, 0.8);
  const days = ['sat · dec 26', 'sun · dec 27', 'mon · dec 28'];
  const W = 250, G = 16;
  return (
    <div style={abs(160, 972, { width: 3 * W + 2 * G, height: 60, opacity: vis, ...fadeUp(vis, 30) })}>
      {days.map((d, i) => <div key={i} style={abs(i * (W + G), 0, { width: W, height: 60, borderRadius: 999, background: C.surface })}></div>)}
      <div style={abs(idx * (W + G), 0, { width: W, height: 60, borderRadius: 999, background: C.text })}></div>
      {days.map((d, i) => (
        <div key={i} style={abs(i * (W + G), 0, { width: W, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center',
          font: `700 24px ${B}`, color: Math.abs(idx - i) < 0.5 ? C.bg : C.text })}>{d}</div>
      ))}
    </div>
  );
}

function Piece({ name, org }) {
  const { T, CUES, authoredTotal } = useComposition();
  const total = authoredTotal;
  const p = { T, CUES, total, name, org };
  return (
    <div data-screen-label={`t=${Math.floor(T)}s`} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.bg, fontFamily: B, color: C.text }}>
      <Backdrop {...p} />
      <SurpriseFlood {...p} />
      <IntroScene {...p} />
      <MapScene {...p} />
      <Dec26Scene {...p} />
      <Dec26NightScene {...p} />
      <SurpriseScene {...p} />
      <Dec27Scene {...p} />
      <Dec28Scene {...p} />
      <CloseScene {...p} />
      <DayRibbon {...p} />
      <HeaderTitle {...p} />
    </div>
  );
}

function SurpriseApp() {
  const [t, setTweak] = useTweaks(window.TWEAK_DEFAULTS);
  return (
    <React.Fragment>
      <CompositionStage width={1920} height={1080} bg={C.bg} scenes={window.OM_SCENES} playback={window.OM_PLAYBACK}>
        <Piece name={t.name || 'mia'} org={t.organizer || 'rachel'} />
      </CompositionStage>
      <TweaksPanel>
        <TweakSection label="Names" />
        <TweakText label="Birthday girl" value={t.name} onChange={(v) => setTweak('name', v)} />
        <TweakText label="Setup lead" value={t.organizer} onChange={(v) => setTweak('organizer', v)} />
        <TweakSection label="Editor" />
        <TweakToggle label="Motion editor" value={t.motionEditor} onChange={(v) => setTweak('motionEditor', v)} />
      </TweaksPanel>
    </React.Fragment>
  );
}
window.SurpriseApp = SurpriseApp;
