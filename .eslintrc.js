/* eslint-env node */
require("@rushstack/eslint-patch/modern-module-resolution");

module.exports = {
  root: true,
  env: {
    node: true
  },
  extends: [
    "plugin:vue/vue3-essential",
    "eslint:recommended",
    "@vue/eslint-config-typescript",
    "@vue/eslint-config-prettier"
  ],
  parserOptions: {
    ecmaVersion: "latest",
    parser: "@typescript-eslint/parser",
    sourceType: "module",
    jsxPragma: "React",
    ecmaFeatures: {
      jsx: true
    }
  },
  parser: "vue-eslint-parser",
  plugins: ["vue-i18n"],
  rules: {
    "vue/multi-word-component-names": [
      "error",
      {
        ignores: ["index"] // 需要忽略的组件名
      }
    ],
    // 仅启用 0.3.0 支持的核心规则（避免报错）
    "vue-i18n/no-raw-text": [
      "error",
      {
        // 允许数字、符号、单个字符不翻译（避免过度校验）
        ignorePattern: "^[0-9]+$|^[-+=*/()<>%@#&.,;:!?]+$|^[a-zA-Z]$"
      }
    ],
    // 关闭 0.3.0 不支持的规则
    "vue-i18n/no-missing-keys": "off",
    "vue-i18n/no-unused-keys": "off"
  },
  overrides: [
    {
      files: ["*.html"],
      processor: "vue/.vue"
    }
  ],
  settings: {
    // 指定语言包目录（插件扫描用）
    "vue-i18n": {
      localeDir: "./src/locales/lang/**/*.json"
    }
  }
};
