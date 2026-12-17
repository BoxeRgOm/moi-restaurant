import { SafeArea } from '@apps-in-toss/web-framework';
import { useEffect } from 'react';

type Insets = { top: number; right: number; bottom: number; left: number };

function apply(insets: Insets) {
  const root = document.documentElement.style;
  root.setProperty('--safe-top', `${insets.top}px`);
  root.setProperty('--safe-right', `${insets.right}px`);
  root.setProperty('--safe-bottom', `${insets.bottom}px`);
}

/**
 * 앱인토스 Safe Area 값을 CSS 변수(--safe-top/right/bottom)로 내려 준다.
 * 게임 앱은 우측 상단에 닫기(X) 버튼이 떠 있으니(top + 5~10px) 상단 UI는 이 값을 기준으로 배치한다.
 * 토스 앱 밖(일반 브라우저)에서는 SDK 호출이 실패할 수 있어 0으로 둔다.
 */
export function useSafeAreaVars() {
  useEffect(() => {
    try {
      apply(SafeArea.get());
      return SafeArea.subscribe({ onEvent: apply });
    } catch {
      apply({ top: 0, right: 0, bottom: 0, left: 0 });
      return undefined;
    }
  }, []);
}
