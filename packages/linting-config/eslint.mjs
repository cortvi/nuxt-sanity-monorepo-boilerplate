// @ts-check
import stylistic from '@stylistic/eslint-plugin';


export default [
  stylistic.configs.customize({
    indent: 2,
    quotes: 'single',
    jsx: false,
    quoteProps: 'as-needed',
  }),
  {
    rules: {
      '@stylistic/indent': ['warn', 2, {
        flatTernaryExpressions: true,
        SwitchCase: 1,
      }],
      '@stylistic/no-multiple-empty-lines': ['error', {
        max: 2,
        maxBOF: 1,
        maxEOF: 1,
      }],
      '@stylistic/member-delimiter-style': ['error', {
        multiline: {
          delimiter: 'none',
          requireLast: false,
        },
        singleline: {
          delimiter: 'comma',
          requireLast: false,
        },
      }],
      '@stylistic/max-len': ['warn', {
        code: 95,
        ignoreUrls: true,
        ignoreStrings: true,
      }],
      '@stylistic/semi': ['error', 'always', {
        omitLastInOneLineBlock: true,
        omitLastInOneLineClassBody: true,
      }],
      '@stylistic/comma-dangle': ['error', {
        arrays: 'always-multiline',
        objects: 'always-multiline',
        imports: 'always-multiline',
        exports: 'never',
        functions: 'never',
        importAttributes: 'never',
        dynamicImports: 'never',
        enums: 'always-multiline',
        generics: 'always-multiline',
        tuples: 'always-multiline',
      }],
      '@stylistic/brace-style': ['off'],
      // New in v6's preset: forces one item per line and a closing bracket glued to the last
      // one. The codebase keeps `)` on its own line and short lists on one line:
      '@stylistic/list-style': ['off'],
      '@stylistic/max-statements-per-line': ['off'],
      '@stylistic/operator-linebreak': ['error', 'after'],
      '@stylistic/arrow-parens': ['error', 'as-needed'],
      '@stylistic/no-floating-decimal': ['off'],

      'no-async-promise-executor': ['off'],
    },
  },
  {
    // Only the web app registers the Vue plugin, so these rules are scoped to `.vue` files.
    // Styles live in `assets/scss` and a component imports them, so the only style block
    // allowed is a plain `<style>` that binds CSS variables with `v-bind()`. The two rules
    // forbid `<style lang="scss">` (any `lang`) and `scoped`/`module`, but nothing can check
    // that the block holds only `v-bind()` rules, so review that by hand:
    files: ['**/*.vue'],
    rules: {
      'vue/block-lang': ['error', { style: { allowNoLang: true } }],
      'vue/enforce-style-attribute': ['error', { allow: ['plain'] }],
    },
  },
];
