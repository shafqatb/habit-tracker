// ESLint "flat config" (the current format; replaces the old .eslintrc files).
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  // Must come last: turns off ESLint rules that would fight Prettier over formatting.
  prettierConfig,
  globalIgnores(['dist/*', 'coverage/*', '.expo/*']),
]);
