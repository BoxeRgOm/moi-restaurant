import { graniteEvent } from '@apps-in-toss/web-framework';
import { useEffect, useRef } from 'react';

/**
 * 뒤로가기(안드로이드 시스템 버튼 등)를 가로챈다. handler가 없으면 구독하지 않아 기본 동작(앱 닫기 등)이 된다.
 * 구독하는 동안 기본 뒤로가기는 막힌다.
 */
export function useBackHandler(handler: (() => void) | null) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  const active = handler !== null;

  useEffect(() => {
    if (!active) return;
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = graniteEvent.addEventListener('backEvent', {
        onEvent: () => ref.current?.(),
        onError: () => {},
      });
    } catch {
      // 토스 앱 밖(일반 브라우저)에서는 지원되지 않는다
    }
    return () => unsubscribe?.();
  }, [active]);
}
