// @ts-check
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import astro from 'eslint-plugin-astro'
import globals from 'globals'

export default [
  {
    ignores: [
      'dist/',
      'node_modules/',
      '.astro/',
      'public/',
      'specs/',
      '.specify/',
      '.claude/',
      'pnpm-lock.yaml',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    // Triple-slash references are the canonical pattern in Astro's env.d.ts.
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/triple-slash-reference': 'off',
    },
  },
  {
    files: ['**/*.{js,cjs,mjs,jsx,ts,tsx,astro}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    // jsx-a11y only on React JSX/TSX files — eslint-plugin-astro covers
    // Astro file a11y separately and jsx-a11y crashes on Astro's class:list.
    files: ['**/*.{jsx,tsx}'],
    plugins: { 'jsx-a11y': jsxA11y },
    rules: {
      ...jsxA11y.configs.recommended.rules,
    },
  },
  {
    // Constitution Principle V — raw color literals in JSX/TSX style attrs forbidden.
    files: ['**/*.{jsx,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/(#[0-9a-fA-F]{3,8}|rgb\\(|rgba\\(|hsl\\(|hsla\\()/]",
          message:
            'Raw color literals are forbidden. Use a Tailwind token (see tailwind.config.mjs) per constitution Principle V.',
        },
      ],
    },
  },
]
