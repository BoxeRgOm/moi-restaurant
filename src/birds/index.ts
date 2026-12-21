import type { FoodType } from '../game/foods';
import { FOODS } from '../game/foods';
import rawBirds from './birds.json';

/** 표정을 그리기 위한 얼굴 정보. 좌표는 그림 폭·높이에 대한 %다. */
export type BirdFace = {
  /** 그림의 원래 크기(px) */
  size: [number, number];
  /** 눈 중심 x%, y%, 반지름(폭 대비 %) */
  eye: [number, number, number];
  /** 부리가 향한 쪽 */
  facing: 'left' | 'right';
  /** 눈 주변 깃털 색(웃는 눈을 그릴 때 원래 눈을 덮는다) */
  skin: string;
  /** 머리 원: 중심 x%, y%, 반지름(폭 대비 %). 목 방향과 새애니 크기 기준, 표정 배지 위치에 쓴다. */
  head: [number, number, number];
  /** 목 회전축 x%, y% */
  pivot: [number, number];
  /** 새애니에서 목이 휘는 구간: 회전축 아래, 위 길이(머리 반지름 대비 %). 없으면 [45, 12] */
  bend?: [number, number];
};

/** 인트로 카드: 포스터에서 새를 지운 바탕 위에 새를 따로 올린다 */
export type BirdCard = {
  /** 바탕 이미지 URL */
  image: string;
  size: [number, number];
  /** 포스터 안 새 그림 위치 x%, y%, 폭%, 높이% */
  box: [number, number, number, number];
};

export type Bird = {
  id: string;
  name: string;
  /** 영문 이름 */
  en: string;
  /** 여름철새·겨울철새·텃새·나그네새 */
  season: string;
  /** 몸길이 */
  length: string;
  habitat?: string;
  foods: FoodType[];
  /** 번들된 이미지 URL */
  image: string;
  /** 새애니 몸 그림 URL(머리와 목 윗부분을 뺀 그림) */
  bodyImage: string;
  /** 새애니 머리 그림 URL(머리와 목 윗부분만 남긴 그림) */
  headImage: string;
  card: BirdCard;
  /** 일러스트 포스터의 바탕색. 그 새가 나오는 화면의 배경색으로 쓴다. */
  color: string;
  face: BirdFace;
};

type RawBird = Omit<Bird, 'foods' | 'image' | 'bodyImage' | 'headImage' | 'card'> & {
  foods: string[];
  image: string;
  card: Omit<BirdCard, 'image'>;
};

// images/ 폴더의 그림을 파일 이름으로 찾는다. 새 파일을 넣으면 자동으로 포함된다.
const imageUrls = import.meta.glob<string>('./images/*.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const foodByLabel = new Map(
  (Object.keys(FOODS) as FoodType[]).map((type) => [FOODS[type].label, type]),
);

function imageUrl(name: string, file: string) {
  const url = imageUrls[`./images/${file}`];
  if (!url) throw new Error(`birds.json: ${name}의 이미지 파일 images/${file}이 없어요`);
  return url;
}

function toBird(raw: RawBird): Bird {
  const image = imageUrl(raw.name, raw.image);
  // 새애니 몸·머리 그림과 카드 바탕은 같은 이름에 -body, -head, -card를 붙인 파일이다
  const base = raw.image.replace(/\.[^.]+$/, '');
  const ext = raw.image.slice(base.length);
  const bodyImage = imageUrl(raw.name, `${base}-body${ext}`);
  const headImage = imageUrl(raw.name, `${base}-head${ext}`);
  const card = { ...raw.card, image: imageUrl(raw.name, `${base}-card${ext}`) };
  const foods = raw.foods.map((label) => {
    const type = foodByLabel.get(label);
    if (!type) throw new Error(`birds.json: ${raw.name}의 먹이 "${label}"은 없는 먹이예요`);
    return type;
  });
  return { ...raw, foods, image, bodyImage, headImage, card };
}

export const BIRDS: Bird[] = (rawBirds as RawBird[]).map(toBird);

export function randomBird(exceptId?: string): Bird {
  const pool = BIRDS.length > 1 ? BIRDS.filter((b) => b.id !== exceptId) : BIRDS;
  return pool[Math.floor(Math.random() * pool.length)];
}
