// @ts-check
import tseslint from 'typescript-eslint';
import unusedImports from 'eslint-plugin-unused-imports';

export default tseslint.config(
  // Fern output is generated; scripts/fern-parity.mjs gates it.
  { ignores: ['.fern-out/', 'dist/', 'src/fern/'] },
  {
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { sourceType: 'module' },
    },
    files: ['**/*.ts', '**/*.mts', '**/*.cts', '**/*.js', '**/*.mjs', '**/*.cjs'],
    ignores: ['dist/'],
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      'unused-imports': unusedImports,
    },
    rules: {
      'no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@lorikeetai/node-sdk(/.*)?',
              message: 'Use a relative import, not a package import.',
            },
          ],
        },
      ],
    },
  },
  {
    // cli-npm/ (lorikeet pull and push) depends on the published SDK.
    files: ['tests/**', 'examples/**', 'cli-npm/**'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
);
