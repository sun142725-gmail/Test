const fs = require("fs-extra");
const path = require("path");

const localesRoot = path.resolve(__dirname, "../lang");
const sourceLocale = "zh-CN";
const targetLocales = ["en-US", "ja-JP"];

// 读取源语言所有Key
function getSourceKeys() {
  const sourceDir = path.join(localesRoot, sourceLocale);
  const sourceKeys = {};
  fs.readdirSync(sourceDir).forEach(file => {
    if (path.extname(file) !== ".json") return;
    const bizName = path.basename(file, ".json");
    const content = fs.readJSONSync(path.join(sourceDir, file));
    sourceKeys[bizName] = Object.keys(content);
  });
  return sourceKeys;
}

// 校验目标语言Key完整性
function checkKeys() {
  const sourceKeys = getSourceKeys();
  let hasError = false;

  targetLocales.forEach(locale => {
    const targetDir = path.join(localesRoot, locale);
    if (!fs.existsSync(targetDir)) {
      console.error(`❌ 目标语言目录不存在：${targetDir}`);
      hasError = true;
      return;
    }

    Object.entries(sourceKeys).forEach(([bizName, keys]) => {
      const targetFile = path.join(targetDir, `${bizName}.json`);
      if (!fs.existsSync(targetFile)) {
        console.error(`❌ ${locale}/${bizName}.json 不存在`);
        hasError = true;
        return;
      }

      const targetContent = fs.readJSONSync(targetFile);
      const targetKeys = Object.keys(targetContent);
      // 检查缺失的Key
      const missingKeys = keys.filter(k => !targetKeys.includes(k));
      if (missingKeys.length > 0) {
        console.error(
          `❌ ${locale}/${bizName}.json 缺失Key：${missingKeys.join(", ")}`
        );
        hasError = true;
      }
    });
  });

  if (!hasError) console.log("✅ 所有语言包Key完整性校验通过！");
  process.exit(hasError ? 1 : 0);
}

checkKeys();
