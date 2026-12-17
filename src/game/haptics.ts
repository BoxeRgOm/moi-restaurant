import { Device, type HapticFeedbackType } from '@apps-in-toss/web-framework';

/** 토스 앱의 햅틱을 울린다. 토스 앱 밖(일반 브라우저)에서는 조용히 넘어간다. */
function vibrate(type: HapticFeedbackType) {
  try {
    void Device.triggerHaptic({ type }).catch(() => {});
  } catch {
    // 지원하지 않는 환경
  }
}

/** 스테이지 성공: 가볍게 '톡톡' 하는 성공 패턴 */
export const vibrateSuccess = () => vibrate('success');

/** 실패: 묵직하게 '드르륵' 하는 에러 패턴 */
export const vibrateFail = () => vibrate('error');
