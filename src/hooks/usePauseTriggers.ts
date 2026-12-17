import { graniteEvent } from '@apps-in-toss/web-framework';
import { useEffect, useRef } from 'react';

type Handlers = {
  /** 게임을 멈춰야 할 때 */
  onPause: () => void;
  /** 뒤로가기(안드로이드 시스템 버튼 등)를 눌렀을 때 */
  onBack: () => void;
};

/**
 * 게임을 일시정지해야 하는 순간을 감지한다.
 * - 앱이 백그라운드로 감 (visibilitychange)
 * - 창이 포커스를 잃음 (blur), 페이지가 가려지거나 멈춤 (pagehide, freeze):
 *   토스 앱의 더보기(⋯)·닫기(X) 버튼을 알려 주는 공식 이벤트가 SDK에 없어서(2026-12 문서·커뮤니티 확인),
 *   그 버튼이 띄우는 창 때문에 웹뷰가 포커스를 잃거나 가려지는 경우를 대신 잡는다. 기기마다 발생 여부가 다를 수 있다.
 * - 뒤로가기 버튼 (graniteEvent backEvent): 구독하는 동안 기본 뒤로가기는 막힌다.
 */
export function usePauseTriggers({ onPause, onBack }: Handlers) {
  const handlers = useRef({ onPause, onBack });
  useEffect(() => {
    handlers.current = { onPause, onBack };
  });

  useEffect(() => {
    const pause = () => handlers.current.onPause();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pause();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', pause);
    window.addEventListener('pagehide', pause);
    document.addEventListener('freeze', pause);

    let unsubscribeBack: (() => void) | undefined;
    try {
      unsubscribeBack = graniteEvent.addEventListener('backEvent', {
        onEvent: () => handlers.current.onBack(),
        onError: () => {},
      });
    } catch {
      // 토스 앱 밖(일반 브라우저)에서는 지원되지 않는다
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', pause);
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('freeze', pause);
      unsubscribeBack?.();
    };
  }, []);
}
