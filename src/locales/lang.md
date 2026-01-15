# 多语言方案

## 一、概述

### 1.1 目标
- 支持中文（zh-CN）、英文（en-US）两种基础语言，预留语言扩展接口；
- 多语言文件结构与业务代码对齐，降低维护成本；
- 平衡「实时响应语言切换」与「性能开销」，避免全量响应式带来的性能问题；
- 提供清晰的使用规范，保障团队协作效率。

### 1.2 技术选型
核心依赖：** vue-i18n@9+ **（Vue 官方推荐国际化库，适配 Vue3 组合式 API，生态成熟、文档完善）
辅助能力：Vue3 组合式 API（computed、watch、reactive）、localStorage（语言状态持久化）、Vue Router（路由重载方案适配）

## 二、核心设计

### 2.1 目录结构设计 (按语言+业务模块拆分)
采用「语言分文件夹 + 业务模块绑定」的目录结构，使多语言文件与 views 业务文件一一对应，便于维护。目录结构如下：
```
src/
├── locales/          # 多语言根目录 （统一管理语言包、核心逻辑）
│   ├── zh-CN/        # 语言文件夹（按语言拆分）
│   │   ├── views/    # 对应 views 目录的页面级文案
│   │   │   ├── about.json  # About 页面专属文案
│   │   │   └── demo.json   # Demo 页面专属文案
│   │   └── common.json     # 全局通用文案（按钮、提示、导航等）
│   ├── en-US/        # 英文语言文件夹（结构与 zh-CN 一致）
│   │   ├── views/
│   │   │   ├── about.json
│   │   │   └── demo.json
│   │   └── common.json
│   └── index.js      # 多语言核心封装（初始化、切换语言、响应式工具等）
|   |__ locales.js    # 自动合并所有语言包，导出供 i18n 初始化使用 * 注意重复声明的key合并时会被覆盖
├── views/            # 业务页面目录（与多语言 views 文件夹一一对应）
│   ├── About.vue
│   └── Demo.vue
└── main.js           # 项目入口，注册 i18n 实例
```

### 2.2 响应式方案设计（平衡体验与性能）
放弃「全量实时响应式」，采用「核心区域响应式 + 非核心区域路由重载」的折中方案，既保证关键交互体验，又控制性能开销：
1. 核心区域（Tabbar、导航栏、按钮组）：通过 vue-i18n 的 useI18n 结合 Vue3 computed 实现实时响应式更新；
2. 非核心区域（页面详情文案、异步提示、配置项）：语言切换时通过「路由重载」重新初始化文案，避免持续响应式追踪；
3. 语言状态持久化：通过 cookie/localStorage 存储当前语言，页面刷新/重新进入时自动加载。

### 2.3 语言切换交互设计
* 切换语言后自动重载当前路由 - 无感知更新

### 2.4 默认语言展示方案
按「优先级递减」逻辑获取默认语言，兼顾登录/未登录场景：
1. 登录后：优先使用后端接口返回的「用户指定语言」（最高优先级，匹配用户个性化设置）；
2. 未登录/登录前：① 优先从 Cookie 中读取已存储的语言；
                ② 其次获取浏览器默认语言（navigator.language）；
                ③ 最后 fallback 到默认语言（en）。

## 三、实现步骤
### 3.1 依赖安装
```bash
npm install vue-i18n@9 --save
```
### 3.2 语言包编写规范
#### 3.2.1. 文案 Key 命名规范：
- 全局通用文案（common.json）：使用简洁英文/拼音 Key（如 切换语言: "切换语言"）；
- 页面专属文案（views/xxx.json）：Key 与页面功能语义对齐（如 首页标题: "首页标题"）；
- 使用汉字 Key（增加代码可读性）。

#### 3.2.2 示例
```json
// src/locales/lang/zh-CN/demo.json
{
  "首页": "首页",
  "工具": "工具",
  "关于": "关于"
}
// src/locales/lang/en/demo.json
{
  "首页": "Home",
  "工具": "Tools",
  "关于": "About"
}
```

### 3.3 核心封装（src/locales/index.ts）
```
import { createI18n } from "vue-i18n";
import type { TranslateOptions } from "vue-i18n";
import messages from "./locales";
import { getCookie, setCookie } from "@/utils/auth";
import router from "@/router";

const defaultLanguage = "en";

const i18n = createI18n({
  legacy: false,
  locale: getDefaultLanguage(),
  fallbackLocale: defaultLanguage, // 当前语言翻译缺失时显示的语言
  messages
});

export const $t = i18n.global.t as T;
export const $locale = i18n.global.locale;

function getDefaultLanguage(): I18nType.LangType {
  const locales = Object.keys(messages);
  // 1. 优先从 cookies 中取得语言
  const chosenLanguage = getCookie("lang") as I18nType.LangType | undefined;
  if (chosenLanguage && locales.includes(chosenLanguage)) return chosenLanguage;

  // 2. 其次从浏览器中取得默认语言
  const browserLanguage = navigator.language.toLowerCase() as I18nType.LangType;
  if (locales.includes(browserLanguage)) return browserLanguage;

  // 3. 最后默认语言
  return defaultLanguage;
}

export function setLocale(locale: I18nType.LangType) {
  i18n.global.locale.value = locale;
  setCookie("lang", locale);
  router.go(0); // 刷新当前页面
}

export default i18n;

```

### 3.4 入口注册 (main.js)
```
import { createApp } from 'vue';
import App from './App.vue';
import i18n from '@/utils/i18n';
import router from '@/router';

const app = createApp(App);
app.use(i18n); // 注册多语言插件
app.use(router);
app.mount('#app');
```
## 四、使用规范
### 4.1 模版中使用
```vue
<p class="my-[14px] leading-[24px]">🌱 {{ $t("首页") }}</p>
```
### 4.2 js中使用
```javascript
import { $t } from "@/locales";
$t("首页")
```

## 自动化方案

为避免手动维护语言包的遗漏问题，建议引入以下自动化能力：
1. 未注册文案检查：通过 ESLint 插件（如 eslint-plugin-vue-i18n）扫描代码中使用的 $t  Key，检查是否在所有语言包中注册，避免缺失翻译；

2. 批量翻译工具：接入翻译 API（如百度翻译），实现新增汉字 Key 后自动批量生成多语言文案，减少手动翻译成本；

3. 语言包同步：开发脚本监听语言包文件变化，自动同步所有语言包的 Key 结构（如新增 Key 时，其他语言包自动添加对应空值占位符）。

优势：降低人工维护成本，减少翻译遗漏、Key 不统一等问题，提升多语言方案的可维护性。

## 优势
- 可读性高：采用汉字 Key，脚本/模板中文案语义直观，降低理解成本；
- 性能可控：通过「页面刷新」替代全量响应式，避免响应式追踪带来的性能损耗，开发成本低；
- 场景适配全：兼顾登录/未登录、手动切换/自动识别等多种场景，符合业务需求；
- 可维护性强：目录结构清晰，配合自动化方案，减少人工维护遗漏问题。

## 额外脚本开发
* `npm run i18n:translate`: 自动识别未翻译的语言填充到语言包(以中文包为准)
* `npm run i18n:check`: 自动化检查在其他语言包中未翻译的语言(以中文包为准)