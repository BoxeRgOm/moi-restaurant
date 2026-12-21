import { useId } from 'react';
import type { Bird } from '../birds';

export type Mood = 'normal' | 'angry' | 'happy';

/** 색이 어두우면 true (표정 선 색을 고를 때 쓴다) */
function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

/** 새애니 목 띠 수와 띠 겹침(px, 긴 변 720 기준). scratchpad anim.py와 같아야 한다 */
const NECK_STRIPS = 4;
const NECK_OVERLAP = 10;

const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 그림 좌표(px)로 바꾼 얼굴 정보 */
function faceGeometry(bird: Bird) {
  const { face } = bird;
  const [w, h] = face.size;
  const ex = (face.eye[0] / 100) * w;
  const ey = (face.eye[1] / 100) * h;
  const r = (face.eye[2] / 100) * w;
  // 작게 그려도 보이도록 표정 크기에 하한을 둔다(그림 긴 변의 2.1%)
  const s = Math.max(r * 1.2, Math.max(w, h) * 0.021);
  const dir = face.facing === 'right' ? 1 : -1; // 부리 쪽
  return { w, h, ex, ey, r, s, dir };
}

/**
 * 표정 배지(💢/🎵) 위치. 머리 원 바깥, 부리 반대쪽 위에 띄운다.
 * 위쪽 대각선부터 각도를 내려가며 상자 안에 들어가면서 머리와 겹치지 않는 첫 자리를 고른다.
 * 정사각 상자 안 위치(%)라 CSS로 그림 크기를 바꿔도 따라간다.
 */
function badgePosition(bird: Bird): [number, number] {
  const { w, h, dir } = faceGeometry(bird);
  const [hx, hy, hr] = bird.face.head;
  const m = Math.max(w, h);
  const cx = (m - w) / 2 + (hx / 100) * w;
  const cy = (m - h) / 2 + (hy / 100) * h;
  const R = (hr / 100) * w;
  const br = m * 0.12; // 배지 반지름(작은 화면 기준) + 여유
  const lo = m * 0.06;
  const hi = m * 0.94;
  let best: [number, number, number] | null = null;
  for (let deg = 60; deg >= -45; deg -= 5) {
    const a = (deg * Math.PI) / 180;
    const bx = Math.min(hi, Math.max(lo, cx - dir * Math.cos(a) * (R + br)));
    const by = Math.min(hi, Math.max(lo, cy - Math.sin(a) * (R + br)));
    const clear = Math.hypot(bx - cx, by - cy) - R - br;
    if (!best || clear > best[2]) best = [bx, by, clear];
    if (clear >= -0.5) break;
  }
  return [(best![0] / m) * 100, (best![1] / m) * 100];
}

/** 눈 위에 덧그리는 표정 */
function FaceMarks({ bird, mood }: { bird: Bird; mood: Mood }) {
  if (mood === 'normal') return null;
  const { ex, ey, r, s, dir } = faceGeometry(bird);
  const dark = isDark(bird.face.skin);
  const line = dark ? '#ffffff' : '#1d1b2c';
  if (mood === 'angry') {
    // 부리 쪽으로 내려가는 눈썹
    return (
      <path
        d={`M ${ex - dir * s * 1.5} ${ey - s * 2.3} L ${ex + dir * s * 1.4} ${ey - s * 1.1}`}
        stroke={dark ? '#ff5a4a' : line}
        strokeWidth={s * 0.75}
        strokeLinecap="round"
      />
    );
  }
  return (
    <g>
      <circle cx={ex} cy={ey} r={r * 1.18 + 1} fill={bird.face.skin} />
      {/* 감은 눈 ∩ */}
      <path
        d={`M ${ex - s * 1.15} ${ey + s * 0.35} Q ${ex} ${ey - s * 1.4} ${ex + s * 1.15} ${ey + s * 0.35}`}
        fill="none"
        stroke={line}
        strokeWidth={s * 0.55}
        strokeLinecap="round"
      />
      {!dark && <ellipse cx={ex - dir * s * 0.3} cy={ey + s * 1.7} rx={s * 1.1} ry={s * 0.6} fill="#ff6f8e" opacity={0.55} />}
    </g>
  );
}

/**
 * 새 그림 레이어(SVG 안에 넣는 g). 그림 원래 크기(face.size) 좌표계를 쓴다.
 * animate면 머리를 몸에서 떼어 목을 축으로 천천히 갸웃거린다.
 */
export function BirdLayers({ bird, mood = 'normal', animate = false }: { bird: Bird; mood?: Mood; animate?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { w, h, dir } = faceGeometry(bird);
  if (!animate || reduceMotion) {
    return (
      <g>
        <image href={bird.image} width={w} height={h} />
        <FaceMarks bird={bird} mood={mood} />
      </g>
    );
  }

  const { head, pivot } = bird.face;
  const R = (head[2] / 100) * w;
  const px = (pivot[0] / 100) * w;
  const py = (pivot[1] / 100) * h;
  // 목 방향(회전축 → 머리 중심) 단위 벡터와 그에 수직인 벡터
  const hx = (head[0] / 100) * w - px;
  const hy = (head[1] / 100) * h - py;
  const len = Math.hypot(hx, hy) || 1;
  const ux = hx / len;
  const uy = hy / len;
  const L = Math.max(w, h) * 3;
  /** 목 방향 좌표(side)가 lo 이상 hi 미만인 띠 */
  const band = (lo: number, hi: number) =>
    [
      [px + ux * lo - uy * L, py + uy * lo + ux * L],
      [px + ux * hi - uy * L, py + uy * hi + ux * L],
      [px + ux * hi + uy * L, py + uy * hi - ux * L],
      [px + ux * lo + uy * L, py + uy * lo - ux * L],
    ]
      .map((p) => p.join(','))
      .join(' ');
  // 목이 휘는 구간: 회전축 아래 B, 위 B0. 이 구간을 NECK_STRIPS개 띠로 나눠 위로 갈수록 더 돌린다
  const [bendBelow, bendAbove] = bird.face.bend ?? [45, 12];
  const B = (bendBelow / 100) * R;
  const B0 = (bendAbove / 100) * R;
  const overlap = (NECK_OVERLAP / 720) * Math.max(w, h);
  const t = Array.from({ length: NECK_STRIPS + 1 }, (_, k) => -B + (k * (B + B0)) / NECK_STRIPS);
  // 부리 쪽으로 갸웃 → 잠깐 멈춤 → 반대로 살짝 → 제자리에서 쉼
  const values = (f: number) => [0, 4, 4, -2.5, 0, 0].map((deg) => `${deg * dir * f} ${px} ${py}`).join('; ');

  return (
    <g>
      <defs>
        {t.slice(1).map((_, i) => (
          <clipPath key={i} id={`neck-${id}-${i}`}>
            <polygon points={band(t[i], i === NECK_STRIPS - 1 ? L : t[i + 1] + overlap)} />
          </clipPath>
        ))}
      </defs>
      {/* 몸: 머리와 목 윗부분을 뺀 그림 */}
      <image href={bird.bodyImage} width={w} height={h} />
      {t.slice(1).map((_, i) => (
        <g key={i}>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values={values((i + 1) / NECK_STRIPS)}
            keyTimes="0; 0.18; 0.4; 0.62; 0.8; 1"
            calcMode="spline"
            keySplines="0.45 0 0.55 1; 0 0 1 1; 0.45 0 0.55 1; 0.45 0 0.55 1; 0 0 1 1"
            dur="6s"
            repeatCount="indefinite"
          />
          <image href={bird.headImage} width={w} height={h} clipPath={`url(#neck-${id}-${i})`} />
          {i === NECK_STRIPS - 1 && <FaceMarks bird={bird} mood={mood} />}
        </g>
      ))}
    </g>
  );
}

/**
 * 새 일러스트. 그림 파일은 src/birds/images/에 있다.
 * mood가 angry면 눈 위에 찌푸린 눈썹을, happy면 눈을 감고 웃는 눈(^)을 덧그린다.
 */
export function BirdIllustration({ bird, size = 140, mood = 'normal' }: { bird: Bird; size?: number; mood?: Mood }) {
  const [w, h] = bird.face.size;
  const [badgeX, badgeY] = badgePosition(bird);

  return (
    <div className={`bird-figure mood-${mood}`} style={{ width: size, height: size }}>
      <svg className="bird-svg" viewBox={`0 0 ${w} ${h}`} width={size} height={size} aria-hidden="true">
        <BirdLayers bird={bird} mood={mood} />
      </svg>
      {mood !== 'normal' && (
        <span key={mood} className="bird-badge tf" style={{ left: `${badgeX}%`, top: `${badgeY}%` }} aria-hidden="true">
          {mood === 'angry' ? '💢' : '🎵'}
        </span>
      )}
    </div>
  );
}

/** 인트로 카드: 원본 포스터(새를 지운 바탕) 위에 머리가 움직이는 새를 올린다 */
export function BirdCard({ bird }: { bird: Bird }) {
  const { card } = bird;
  const [cw, ch] = card.size;
  const [bx, by, bw] = card.box;
  const scale = ((bw / 100) * cw) / bird.face.size[0];
  return (
    <svg className="bird-card-svg" viewBox={`0 0 ${cw} ${ch}`} role="img" aria-label={`${bird.name} 일러스트`}>
      <image href={card.image} width={cw} height={ch} />
      <g transform={`translate(${(bx / 100) * cw} ${(by / 100) * ch}) scale(${scale})`}>
        <BirdLayers bird={bird} animate />
      </g>
    </svg>
  );
}
