import { Storage } from '@apps-in-toss/web-framework';

/**
 * 기기에 남기는 기록. 앱을 껐다 켜도 유지되도록 앱인토스 SDK의 Storage(네이티브 저장소)를 쓴다.
 * SDK를 쓸 수 없는 환경(일반 브라우저 등)에서는 localStorage로 대신한다.
 */
const BEST_KEY = 'moi:best-stage';
const TUTORIAL_KEY = 'moi:tutorial-done';

async function read(key: string): Promise<string | null> {
  try {
    return await Storage.getItem(key);
  } catch {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
}

async function write(key: string, value: string) {
  try {
    await Storage.setItem(key, value);
  } catch {
    try {
      localStorage.setItem(key, value);
    } catch {
      // 저장하지 못해도 게임은 계속한다
    }
  }
}

export type Records = {
  /** 나의 최고 스테이지. 아직 게임을 하지 않았으면 0 */
  bestStage: number;
  /** 튜토리얼을 마쳤거나 건너뛰었는지 */
  tutorialDone: boolean;
};

export async function loadRecords(): Promise<Records> {
  const [best, tutorial] = await Promise.all([read(BEST_KEY), read(TUTORIAL_KEY)]);
  const bestStage = Number.parseInt(best ?? '', 10);
  return { bestStage: Number.isFinite(bestStage) && bestStage > 0 ? bestStage : 0, tutorialDone: tutorial === '1' };
}

export function saveBestStage(stage: number) {
  void write(BEST_KEY, String(stage));
}

export function saveTutorialDone() {
  void write(TUTORIAL_KEY, '1');
}
