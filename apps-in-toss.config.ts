import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'moi-restaurant',
  permissions: [],
  webBundleDir: 'dist',
  // 게임 앱은 내비게이션 바 배경을 투명하게 (공식 문서 권장). 화면은 --safe-top 아래부터 배치한다.
  navigationBar: {
    transparentBackground: true,
  },
});
