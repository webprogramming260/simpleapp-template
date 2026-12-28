import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

export default [
  { ignores: ['dist/', 'test-results/', 'playwright-report/', 'supabase/.temp/'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.browser, __BUILD__: 'readonly' },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // The security tests cover the database, not HTML injected into the page.
      'no-restricted-syntax': ['error', {
        selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
        message: 'Render text, not HTML: content from users or other sites can carry scripts (XSS).',
      }],
    },
  },
  { files: ['*.js', 'scripts/**', 'tests/**'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ['supabase/functions/**/*.js'], languageOptions: { globals: { ...globals.browser, Deno: 'readonly' } } },
]
