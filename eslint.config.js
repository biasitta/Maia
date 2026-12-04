export default [
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module' },
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-unused-vars': 'error',
      'max-params': ['warn', 3],
      'max-depth': ['warn', 2],
      'max-lines-per-function': ['warn', 30],
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error'
    }
  },
  { ignores: ['node_modules/', 'public/js/'] }
];
