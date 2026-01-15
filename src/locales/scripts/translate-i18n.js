const fs = require("fs-extra");
const glob = require("glob");
const path = require("path");
const axios = require("axios");
const CryptoJS = require("crypto-js");

// 配置项（重点：输出目录和插件扫描目录一致）
const CONFIG = {
  sourceLangPath: "../lang/zh-CN/**/*.json", // 源汉字语言包
  targetLangs: [
    { code: "en-US", apiCode: "en" }
    // { code: "vi-VN", apiCode: "vie" },
    // { code: "es-MX", apiCode: "spa" },
    // { code: "zh-TW", apiCode: "cht" },
    // { code: "ja-JP", apiCode: "jp" },
    // { code: "ko-KR", apiCode: "kor" }
  ],
  outputBaseDir: "../lang", // 输出到插件扫描的 lang 目录
  // 百度翻译API配置（替换为你的密钥）
  translateApi: {
    appId: "20260113002538817",
    secretKey: "iIU7XzqsRr2t2_eGKhZm",
    apiUrl: "https://fanyi-api.baidu.com/api/trans/vip/translate"
  },
  translateCacheFile: "./src/locales/scripts/translate-cache.json", // 翻译缓存文件
  forceReTranslate: false // 是否强制重译（调试用）
};

// ===================== 缓存管理工具函数 =====================
// 加载持久化缓存
function loadTranslateCache() {
  if (fs.existsSync(CONFIG.translateCacheFile)) {
    try {
      return fs.readJSONSync(CONFIG.translateCacheFile);
    } catch (err) {
      console.warn(`⚠️ 读取缓存失败，重新创建：${err.message}`);
      return {};
    }
  }
  return {};
}

// 保存持久化缓存
function saveTranslateCache(cache) {
  fs.ensureDirSync(path.dirname(CONFIG.translateCacheFile));
  fs.writeJSONSync(CONFIG.translateCacheFile, cache, { spaces: 2 });
  console.log(`✅ 翻译缓存已保存：${CONFIG.translateCacheFile}`);
}

// ===================== 翻译函数（带缓存） =====================
const translateCache = loadTranslateCache();
async function translateText(text, to) {
  const cacheKey = `${text}_${to}`;
  // 强制重译/无缓存时调用API，否则复用缓存
  if (!CONFIG.forceReTranslate && translateCache[cacheKey]) {
    console.log(`📌 复用缓存：${text} → ${translateCache[cacheKey]}（${to}）`);
    return translateCache[cacheKey];
  }

  // 调用百度翻译API
  const salt = Date.now().toString();
  const sign = CryptoJS.MD5(
    CONFIG.translateApi.appId + text + salt + CONFIG.translateApi.secretKey
  ).toString();
  try {
    const res = await axios.get(CONFIG.translateApi.apiUrl, {
      params: {
        q: text,
        from: "zh",
        to,
        appid: CONFIG.translateApi.appId,
        salt,
        sign
      }
    });
    const result = res.data.trans_result?.[0]?.dst || text;
    translateCache[cacheKey] = result;
    console.log(`🌐 翻译成功：${text} → ${result}（${to}）`);
    return result;
  } catch (err) {
    console.error(`❌ 翻译失败：${text}（${to}）→ ${err.message}`);
    translateCache[cacheKey] = text; // 失败时缓存原文
    return text;
  }
}

// 核心：读取汉字包，翻译生成目标语言包
async function generateTargetLocales() {
  // 1. 读取汉字源语言包
  const sourceFiles = glob.sync(CONFIG.sourceLangPath);
  const sourceData = {};
  sourceFiles.forEach(file => {
    const bizName = path.basename(file, ".json");
    sourceData[bizName] = fs.readJSONSync(file);
  });
  console.log(
    `✅ 读取到 ${Object.keys(sourceData).length} 个业务域的汉字语言包`
  );

  // 2. 遍历每个目标语言（en-US/ja-JP）
  for (const target of CONFIG.targetLangs) {
    const targetLangDir = path.join(CONFIG.outputBaseDir, target.code);
    fs.ensureDirSync(targetLangDir); // 确保目标目录存在

    // 3. 遍历每个业务域（common/demo/order）
    for (const [bizName, sourceContent] of Object.entries(sourceData)) {
      const targetFile = path.join(targetLangDir, `${bizName}.json`);
      let finalContent = {};

      // 4. 核心：检查目标语言包是否存在
      if (fs.existsSync(targetFile)) {
        // 4.1 存在：读取现有内容，筛选新增Key
        finalContent = fs.readJSONSync(targetFile); // 保留原有翻译
        const existingKeys = Object.keys(finalContent);
        const sourceKeys = Object.keys(sourceContent);

        // 筛选出「源有但目标没有」的新增Key
        const newKeys = sourceKeys.filter(key => !existingKeys.includes(key));
        if (newKeys.length === 0) {
          console.log(`📌 无新增Key：${target.code}/${bizName}.json（跳过）`);
          continue; // 无新增Key，直接跳过
        }
        console.log(
          `🔍 发现新增Key（${target.code}/${bizName}.json）：${newKeys.join(
            ", "
          )}`
        );

        // 4.2 仅翻译新增Key，追加到现有内容
        for (const key of newKeys) {
          const value = sourceContent[key];
          finalContent[key] = await translateText(value, target.apiCode);
        }
      } else {
        // 4.3 不存在：全量翻译，生成新文件
        console.log(
          `📄 目标文件不存在，全量生成：${target.code}/${bizName}.json`
        );
        for (const [key, value] of Object.entries(sourceContent)) {
          finalContent[key] = await translateText(value, target.apiCode);
        }
      }

      // 5. 写入文件（仅追加新增Key，保留原有内容）
      fs.writeJSONSync(targetFile, finalContent, { spaces: 2 });
      console.log(`✅ 增量追加完成：${target.code}/${bizName}.json`);
    }
  }
}

// 执行脚本
generateTargetLocales()
  .then(() => console.log("\n🎉 增量翻译完成！仅追加新增Key，保留原有翻译"))
  .catch(err => {
    console.error("\n❌ 脚本执行失败：", err);
    saveTranslateCache(translateCache); // 报错也保存缓存
    process.exit(1);
  });
