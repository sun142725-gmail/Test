import enDemoLocale from "./lang/en-US/demo.json";
import enToolsLocale from "./lang/en-US/tools.json";

import zhCNDemoLocale from "./lang/zh-CN/demo.json";
import zhCNToolsLocale from "./lang/zh-CN/tools.json";

const locales = {
  zh: {
    ...zhCNDemoLocale,
    ...zhCNToolsLocale
  },
  en: {
    ...enDemoLocale,
    ...enToolsLocale
  }
};

export default locales;


/**
 * 
 * npm install @intlify/unplugin-vue-i18n --save-dev
 * 
 * import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    VueI18nPlugin({
      include: path.resolve(__dirname, './src/locales/lang/**'), // 匹配语言包目录
    })
  ]
})

import { createI18nMessageLoader } from '@intlify/unplugin-vue-i18n'

// 自动加载 src/locales/lang 下所有语言包
const messages = createI18nMessageLoader({
  dir: './lang', // 相对当前文件的语言包目录
  include: ['zh-CN', 'en'], // 支持的语言
  extensions: ['.json'] // 语言包文件后缀
})

export default messages
 */
