import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
  js.configs.recommended,
  stylistic.configs.customize({ semi: true, arrowParens: true, braceStyle: '1tbs' }),
  { files: ['ask.js', 'theme.js'], languageOptions: { globals: globals.browser } },
  { files: ['theme.js'], languageOptions: { sourceType: 'script' } },
]);
