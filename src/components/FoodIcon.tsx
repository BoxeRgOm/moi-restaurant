import type { JSX } from 'react';
import type { FoodType } from '../game/foods';

/**
 * 먹이 아이콘 6종. 새 일러스트(장회영 작가 포스터)처럼 윤곽선 없는 납작한 색면으로 그렸다.
 * viewBox 0 0 100 100, 크기는 부모가 정한다(width·height 100%).
 */
const INK = '#1d1b2c';

function Worm() {
  return (
    <g>
      {/* 몸통 마디: 꼬리 → 머리 */}
      <circle cx="20" cy="68" r="11" fill="#5e9e3c" />
      <circle cx="33" cy="63" r="12.5" fill="#79b84a" />
      <circle cx="47" cy="62" r="13" fill="#5e9e3c" />
      <circle cx="60" cy="56" r="13.5" fill="#79b84a" />
      {/* 배 쪽 다리 */}
      <circle cx="31" cy="76" r="3" fill="#3f7a2a" />
      <circle cx="46" cy="75.5" r="3" fill="#3f7a2a" />
      <circle cx="60" cy="70" r="3" fill="#3f7a2a" />
      {/* 등 무늬 */}
      <circle cx="33" cy="58" r="3" fill="#c7e07a" />
      <circle cx="60" cy="50" r="3.2" fill="#c7e07a" />
      {/* 머리 */}
      <circle cx="74" cy="42" r="15" fill="#9fd05b" />
      <path d="M68 29 Q64 18 58 16" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M77 28 Q79 17 86 14" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="58" cy="16" r="3" fill={INK} />
      <circle cx="86" cy="14" r="3" fill={INK} />
      <circle cx="79" cy="40" r="3.6" fill={INK} />
      <circle cx="80.3" cy="38.8" r="1.2" fill="#ffffff" />
      <ellipse cx="72" cy="49" rx="3.5" ry="2" fill="#f29a8c" opacity="0.8" />
    </g>
  );
}

function Grain() {
  const kernels = [
    [50, 20, 0],
    [41, 32, -32],
    [59, 32, 32],
    [41, 45, -32],
    [59, 45, 32],
    [41, 58, -32],
    [59, 58, 32],
  ] as const;
  return (
    <g>
      <path d="M50 94 Q51 70 50 28" stroke="#b8862a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M50 78 Q64 74 72 66" stroke="#b8862a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="76" cy="62" rx="8" ry="4" transform="rotate(-35 76 62)" fill="#8fb04a" />
      {/* 까끄라기 */}
      {kernels.map(([x, y, r], i) => (
        <line
          key={`a${i}`}
          x1={x}
          y1={y}
          x2={x + Math.sin((r * Math.PI) / 180) * 20}
          y2={y - Math.cos((r * Math.PI) / 180) * 20}
          stroke="#d9a33a"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ))}
      {kernels.map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="6.5" ry="10" fill={i % 2 ? '#f2b632' : '#f6c94e'} />
          <ellipse cx={x - 1.8} cy={y - 2} rx="1.8" ry="4.5" fill="#fde49a" />
        </g>
      ))}
    </g>
  );
}

function Fish() {
  return (
    <g>
      {/* 꼬리 */}
      <path d="M72 50 L92 32 Q86 50 92 68 Z" fill="#45679e" />
      {/* 등지느러미·배지느러미 */}
      <path d="M38 33 Q50 20 62 34 Z" fill="#45679e" />
      <path d="M48 66 Q54 76 62 66 Z" fill="#45679e" />
      {/* 몸 */}
      <path d="M10 52 Q26 28 52 30 Q70 32 78 50 Q70 68 52 70 Q26 72 10 52 Z" fill="#6f93c9" />
      {/* 배 */}
      <path d="M14 55 Q30 68 52 68 Q68 66 76 54 Q56 60 14 55 Z" fill="#c9d8ee" />
      {/* 아가미·무늬 */}
      <path d="M32 38 Q38 50 32 62" stroke="#45679e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="44" r="2.2" fill="#45679e" />
      <circle cx="58" cy="47" r="2.2" fill="#45679e" />
      <circle cx="50" cy="52" r="2.2" fill="#45679e" />
      {/* 눈 */}
      <circle cx="22" cy="47" r="5" fill="#ffffff" />
      <circle cx="21" cy="47" r="2.8" fill={INK} />
    </g>
  );
}

function Rodent() {
  return (
    <g>
      {/* 꼬리 */}
      <path d="M78 70 Q96 70 92 52 Q89 42 80 44" stroke="#e8a0a6" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      {/* 몸 */}
      <path d="M14 62 Q22 40 50 38 Q80 38 84 66 Q84 76 70 76 L30 76 Q16 74 14 62 Z" fill="#9b98a6" />
      <path d="M30 76 Q50 66 76 74 Q72 77 70 76 Z" fill="#b9b6c2" />
      {/* 귀 */}
      <circle cx="42" cy="36" r="12" fill="#9b98a6" />
      <circle cx="42" cy="36" r="7" fill="#f4b6bb" />
      {/* 발 */}
      <ellipse cx="34" cy="78" rx="6" ry="3.2" fill="#e8a0a6" />
      <ellipse cx="62" cy="78" rx="6" ry="3.2" fill="#e8a0a6" />
      {/* 얼굴 */}
      <circle cx="28" cy="54" r="3.4" fill={INK} />
      <circle cx="29" cy="53" r="1.1" fill="#ffffff" />
      <circle cx="13.5" cy="62" r="3.6" fill="#e8838d" />
      <path d="M18 64 L6 60 M18 66 L7 68" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

function Fruit() {
  return (
    <g>
      {/* 꼭지 */}
      <path d="M36 58 Q40 34 56 20" stroke="#6b4a2b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M66 62 Q64 38 56 20" stroke="#6b4a2b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      {/* 잎 */}
      <path d="M56 20 Q70 6 86 14 Q74 28 56 20 Z" fill="#5aa647" />
      <path d="M58 20 Q72 14 82 15" stroke="#3f7a2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* 열매 */}
      <circle cx="34" cy="68" r="17" fill="#d8402f" />
      <circle cx="67" cy="71" r="16" fill="#e8553f" />
      <path d="M22 76 Q34 88 48 74 Q38 82 22 76 Z" fill="#b5321f" />
      <path d="M56 79 Q67 90 80 77 Q70 85 56 79 Z" fill="#c43e26" />
      <ellipse cx="28" cy="61" rx="4" ry="5.5" transform="rotate(30 28 61)" fill="#ffffff" opacity="0.7" />
      <ellipse cx="61" cy="64" rx="3.6" ry="5" transform="rotate(30 61 64)" fill="#ffffff" opacity="0.7" />
    </g>
  );
}

function Crab() {
  const leg = '#c9561f';
  return (
    <g>
      {/* 다리: 양쪽 세 개씩 */}
      <path d="M30 64 L16 70 L12 80 M30 58 L13 58 L7 66 M33 70 L22 80 L20 89" stroke={leg} strokeWidth="4.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M70 64 L84 70 L88 80 M70 58 L87 58 L93 66 M67 70 L78 80 L80 89" stroke={leg} strokeWidth="4.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* 집게 팔 */}
      <path d="M36 52 L24 40 M64 52 L76 40" stroke={leg} strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* 집게 */}
      <path d="M24 42 Q10 38 12 24 Q14 14 24 16 L22 26 L30 24 Q34 36 24 42 Z" fill="#e8743a" />
      <path d="M76 42 Q90 38 88 24 Q86 14 76 16 L78 26 L70 24 Q66 36 76 42 Z" fill="#e8743a" />
      {/* 등딱지 */}
      <ellipse cx="50" cy="62" rx="24" ry="17" fill="#e8743a" />
      <path d="M28 66 Q50 84 72 66 Q66 78 50 79 Q34 78 28 66 Z" fill="#c9561f" />
      <ellipse cx="42" cy="56" rx="7" ry="3.4" transform="rotate(-15 42 56)" fill="#ffffff" opacity="0.45" />
      {/* 눈자루와 눈 */}
      <path d="M43 47 L41 38 M57 47 L59 38" stroke={leg} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="41" cy="36" r="4.4" fill={INK} />
      <circle cx="59" cy="36" r="4.4" fill={INK} />
      <circle cx="42.2" cy="34.8" r="1.4" fill="#ffffff" />
      <circle cx="60.2" cy="34.8" r="1.4" fill="#ffffff" />
    </g>
  );
}

const ICONS: Record<FoodType, () => JSX.Element> = {
  worm: Worm,
  grain: Grain,
  fish: Fish,
  rodent: Rodent,
  fruit: Fruit,
  crustacean: Crab,
};

export function FoodIcon({ food, className }: { food: FoodType; className?: string }) {
  const Icon = ICONS[food];
  return (
    <svg className={className ?? 'food-icon'} viewBox="0 0 100 100" aria-hidden="true">
      <Icon />
    </svg>
  );
}
