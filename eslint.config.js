import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  stylistic.configs.customize({ semi: true, arrowParens: true, braceStyle: '1tbs' }),
  { files: ['build.js'], languageOptions: { globals: globals.node } },
  { files: ['public/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['public/theme.js'], languageOptions: { sourceType: 'script' } },
]);
