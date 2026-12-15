import { defineConfig } from 'vitest/config';

// 보안 규칙 테스트 전용. Firestore 에뮬레이터 안에서 실행한다: npm run test:rules
export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.rules.test.js'], testTimeout: 15000, hookTimeout: 30000 },
});
