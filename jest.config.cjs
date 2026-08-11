/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.vue$': ['@vue/vue3-jest', { babelConfig: true }],
    '^.+\\.[tj]s$': 'babel-jest'
  },
  moduleFileExtensions: ['vue', 'js', 'ts', 'json'],
  // Expõe os auto-imports do Vue que os componentes esperam do Nuxt.
  setupFiles: ['<rootDir>/test/setup.ts'],
  testMatch: ['<rootDir>/test/**/*.test.ts'],
  moduleNameMapper: {
    '^~/(.*)$': '<rootDir>/app/$1',
    '^@/(.*)$': '<rootDir>/app/$1'
  },
  globals: {
    'vue-jest': {
      tsConfig: 'tsconfig.json'
    }
  }
}
