// @ts-check
import tseslint from 'typescript-eslint';
import baseConfig from '@repo/linting-config/eslint';


export default [
  { ignores: ['types.ts'] },
  ...tseslint.configs.recommended,
  ...baseConfig,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': ['warn'],
      '@typescript-eslint/no-unsafe-function-type': ['off'],
      '@typescript-eslint/no-unused-vars': ['warn', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],
    },
  },
];
