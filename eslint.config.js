import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

const firebaseBan = {
  group: ['firebase', 'firebase/*'],
  message: 'UI 계층은 Firebase SDK를 직접 부르지 않습니다. container.js의 Facade/스토어를 사용하세요. (SOT 6장 규칙 1)',
};
const reactBan = {
  group: ['react', 'react-dom', 'react-dom/*', 'react-router-dom'],
  message: '도메인·패턴 계층은 React를 모릅니다. (SOT 6장 규칙 2)',
};

export default [
  { ignores: ['dist', 'coverage', 'docs/report/coverage', 'node_modules'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
    },
  },
  // 규칙 1: pages/, components/는 firebase/*를 import하지 않는다.
  {
    files: ['src/pages/**', 'src/components/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [firebaseBan] }] },
  },
  // 규칙 2: patterns/, domain/은 React와 Firebase를 모두 import하지 않는다.
  {
    files: ['src/patterns/**', 'src/domain/**'],
    ignores: ['src/patterns/singleton/**', 'src/patterns/adapter/*Converter.js', 'src/patterns/adapter/*Converter.test.js'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ ...firebaseBan, message: '도메인·패턴 계층은 Firebase를 모릅니다. (SOT 6장 규칙 2)' }, reactBan],
      }],
    },
  },
  {
    files: ['scripts/**', '*.config.js'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['**/*.test.{js,jsx}'],
    languageOptions: { globals: { ...globals.node } },
  },
];
