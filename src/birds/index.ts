import type { FoodType } from '../game/foods';
import { FOODS } from '../game/foods';
import rawBirds from './birds.json';

export type Bird = {
  id: string;
  name: string;
  foods: FoodType[];
  /** 번들된 이미지 URL */
  image: string;
};

type RawBird = { id: string; name: string; foods: string[]; image: string };

// images/ 폴더의 그림을 파일 이름으로 찾는다. 새 파일을 넣으면 자동으로 포함된다.
const imageUrls = import.meta.glob<string>('./images/*.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const foodByLabel = new Map(
  (Object.keys(FOODS) as FoodType[]).map((type) => [FOODS[type].label, type]),
);

function toBird(raw: RawBird): Bird {
  const image = imageUrls[`./images/${raw.image}`];
  if (!image) throw new Error(`birds.json: ${raw.name}의 이미지 파일 images/${raw.image}이 없어요`);
  const foods = raw.foods.map((label) => {
    const type = foodByLabel.get(label);
    if (!type) throw new Error(`birds.json: ${raw.name}의 먹이 "${label}"은 없는 먹이예요`);
    return type;
  });
  return { id: raw.id, name: raw.name, foods, image };
}

export const BIRDS: Bird[] = (rawBirds as RawBird[]).map(toBird);
