import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DEFAULT_REF_PATH = path.join(
  ROOT_DIR,
  'scripts',
  'style-refs',
  'food_style_ref.jpg'
);

const DEFAULT_ARK_BASE_URL = 'https://ark.cn-beijing.volces.com';
const DEFAULT_ARK_MODEL = 'doubao-seedream-5-0-260128';
const DEFAULT_ARK_SIZE = '2560x1440'; // 16:9 2K 标准像素（满足 3,686,400 最小像素规范）

const SAMPLE_DISH_NAMES = ['酸菜鱼', '牛肉汉堡', '轻食沙拉', '芝士蛋糕', '烤串'];

const CATEGORY_PLATING_HINTS = {
  hotpot: '盛放在温润陶锅、砂锅或大号手绘陶瓷碗中，摆在阳光洒落的暖色原木小馆餐桌上',
  noodle: '盛放在质朴手绘陶瓷面碗中，旁配木筷或白瓷汤勺，摆在温暖原木餐桌上',
  rice: '盛放在温润陶瓷餐盘或厚实米饭碗中，酱汁油润饱满，摆在暖色原木小店桌面上',
  fastfood: '盛放在暖色木托盘、陶瓷餐盘或油纸小篮中，外皮金黄诱人，摆在温暖阳光咖啡馆木桌上',
  snack: '盛放在精致手绘小瓷碟或竹编小盘中，贴近中景特写，摆在暖木街头小馆台面上',
  bbq: '盛放在原木托盘、质朴铁盘或深色陶盘中，泛着诱人光泽，摆在暖黄灯光的深夜小馆木桌上',
  porridge: '盛放在温润粗陶粥碗或小瓦罐中，旁配瓷勺，摆在洒满暖光的木桌面上',
  light: '盛放在奶油白陶瓷甜品碟或轻食木碗中，画面通透清新，摆在明亮暖阳的木质咖啡桌上',
};

function printHelp() {
  console.log(`
BiteDecide · 火山引擎方舟（Doubao-Seedream）美食批量生图脚本
默认画风：方案 A（吉卜力暖系水粉手绘绘本风 + 自动参考垫图）

用法：
  npm run gen:foods -- [参数]

推荐操作步骤：
  1. 干跑检查（不扣费，查看队列与中文 Prompt）：
     npm run gen:foods -- --sample --dry-run

  2. 先试跑 5 张跨品类样图验收画风（酸菜鱼/牛肉汉堡/轻食沙拉/芝士蛋糕/烤串）：
     npm run gen:foods -- --sample

  3. 按大类分批生成（可逗号多选）：
     npm run gen:foods -- --category=hotpot --limit=20

  4. 单独重生成某几道不满意的菜（支持中文菜名或图片名）：
     npm run gen:foods -- --only=酸菜鱼,芝士蛋糕,burger --force

  5. 全量跑完剩余菜品（自动跳过 public/images/foods/ 下已存在的图，支持断点续跑）：
     npm run gen:foods

支持参数：
  --dry-run            只预览待生成清单与 Prompt，不发起网络请求
  --sample             抽取 5 道跨品类代表菜进行试跑验收
  --limit=<N>          本次最多生成 N 张
  --category=<a,b>     按大类过滤（hotpot/noodle/rice/fastfood/snack/bbq/porridge/light）
  --only=<a,b>         按菜名或图片 slug 精确过滤（如 麻辣烫,malatang）
  --force              覆盖已存在的图片（默认跳过已存在图片）
  --no-ref             不传风格参考垫图，仅使用纯文字 Style Lock Prompt
  --model=<id>         指定模型 ID 或推理接入点 ID（默认读取 ARK_IMAGE_MODEL 或 ${DEFAULT_ARK_MODEL}）
  --size=<WxH>         指定输出像素（默认 ${DEFAULT_ARK_SIZE}，即 16:9 2K）
  --base-url=<url>     指定方舟网关地址（默认 ${DEFAULT_ARK_BASE_URL}）
  --concurrency=<N>    并发生成数量（默认 3，建议 1~5）
  --delay=<ms>         单个并发通道完成一张后的间隔毫秒数（默认 500）
  --help               查看帮助

环境变量（写在项目根目录 .env.local 中）：
  ARK_API_KEY          必填，火山引擎方舟控制台申请的 API Key
  ARK_IMAGE_MODEL      可选，你在控制台开通的具体 Seedream 模型 ID 或接入点 ID
  ARK_IMAGE_SIZE       可选，覆盖默认像素尺寸（如 2560x1440 / 2848x1600）
`);
}

function loadDotEnvFiles() {
  const loaded = {};
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.join(ROOT_DIR, filename);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      loaded[key] = value;
    }
  }
  return loaded;
}

function parseCliArgs(argv) {
  const opts = {
    dryRun: false,
    sample: false,
    force: false,
    useRef: true,
    help: false,
    limit: null,
    categories: null,
    only: null,
    model: null,
    size: null,
    baseUrl: null,
    concurrency: 3,
    delayMs: 500,
  };

  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--sample') opts.sample = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--no-ref') opts.useRef = false;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--limit=')) {
      const n = Number(arg.slice('--limit='.length));
      if (!Number.isInteger(n) || n <= 0) {
        throw new Error(`--limit 参数必须为正整数，收到: ${arg}`);
      }
      opts.limit = n;
    } else if (arg.startsWith('--category=')) {
      opts.categories = arg
        .slice('--category='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg.startsWith('--only=')) {
      opts.only = arg
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg.startsWith('--model=')) {
      opts.model = arg.slice('--model='.length).trim();
    } else if (arg.startsWith('--size=')) {
      opts.size = arg.slice('--size='.length).trim();
    } else if (arg.startsWith('--base-url=')) {
      opts.baseUrl = arg.slice('--base-url='.length).trim().replace(/\/+$/, '');
    } else if (arg.startsWith('--concurrency=')) {
      const n = Number(arg.slice('--concurrency='.length));
      if (!Number.isInteger(n) || n < 1 || n > 10) {
        throw new Error(`--concurrency 参数必须为 1~10 的整数，收到: ${arg}`);
      }
      opts.concurrency = n;
    } else if (arg.startsWith('--delay=')) {
      const ms = Number(arg.slice('--delay='.length));
      if (!Number.isFinite(ms) || ms < 0) {
        throw new Error(`--delay 参数必须为非负数字，收到: ${arg}`);
      }
      opts.delayMs = ms;
    } else {
      throw new Error(`未知参数: ${arg}（可用 --help 查看用法）`);
    }
  }

  return opts;
}

function buildFoodPrompt(food, hasStyleRef) {
  const tempCue =
    food.temperature[0] === 'cold'
      ? '呈现冰凉爽口质感与细腻冷光高光，不要画热气蒸汽。'
      : food.temperature[0] === 'cool' && !food.temperature.includes('hot')
        ? '呈现清爽凉食的诱人光泽与鲜亮色泽，不要画热气蒸汽。'
        : food.temperature[0] === 'hot'
          ? '热气腾腾刚出锅，升起几缕细腻柔和的半透明白蒸汽。'
          : '刚做好的温热状态，表面泛着诱人油润高光。';

  const platingHint =
    CATEGORY_PLATING_HINTS[food.category] ?? CATEGORY_PLATING_HINTS.rice;

  const refInstruction = hasStyleRef
    ? food.name === '麻辣烫'
      ? '【仅参考画风】严格借鉴参考图的暖系吉卜力水粉手绘绘本画风、深焦糖棕色手绘细勾线、轻水彩纸肌理与温暖蜜糖光影，请重新构图绘制下面指定的这道美食。'
      : '【仅参考画风】严格只借鉴参考图的暖系吉卜力水粉手绘绘本画风、深焦糖棕色手绘细勾线、轻水彩纸肌理与温暖蜜糖光影，绝对不要照搬参考图里的麻辣烫碗和任何食材，请全新绘制下面指定的这道美食。'
    : '';

  return [
    refInstruction,
    '画风：吉卜力暖系日式水粉手绘绘本美食插画，深焦糖棕色手绘细勾线（#3B2314），柔和厚涂水彩笔触带轻微水彩纸肌理，食物表面带有诱人高光与层次，温暖阳光洒在原木小馆桌面上。',
    `绘制主体：「${food.name}」——${food.visual.description}。`,
    `摆盘与氛围：${platingHint}。${tempCue}背景为柔和虚化的暖色木质小馆，画面干净居中聚焦、主体周围留有舒适呼吸边距。`,
    '构图与禁忌：16:9横版构图，单道主角美食在小卡片尺寸下也能一眼看清。严禁出现任何文字、汉字、字母、数字、印章、水印、边框或界面元素。',
  ]
    .filter(Boolean)
    .join('\n');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callVolcArkImageApi({
  apiKey,
  baseUrl,
  model,
  size,
  food,
  styleRefDataUri,
}) {
  const endpoint = `${baseUrl}/api/v3/images/generations`;

  const buildPayload = (includeRef) => {
    const body = {
      model,
      prompt: buildFoodPrompt(food, includeRef),
      size,
      response_format: 'b64_json',
      watermark: false,
    };
    if (includeRef && styleRefDataUri) {
      body.image = [styleRefDataUri];
    }
    return body;
  };

  let includeRef = Boolean(styleRefDataUri);
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(buildPayload(includeRef)),
        signal: AbortSignal.timeout(90_000),
      });
    } catch (netErr) {
      const causeMsg =
        netErr?.cause?.code || netErr?.cause?.message || netErr?.message || String(netErr);
      if (attempt < maxAttempts) {
        const waitMs = 2500 * attempt;
        console.log(
          `    ⏳ [${food.name}] 网络抖动 (${causeMsg})，${(waitMs / 1000).toFixed(1)}s 后第 ${attempt + 1} 次重试...`
        );
        await sleep(waitMs);
        continue;
      }
      const err = new Error(`网络请求失败 (${causeMsg})`);
      err.isNetworkError = true;
      throw err;
    }

    if (res.ok) {
      const json = await res.json();
      const first = json?.data?.[0];
      if (first?.b64_json) {
        return {
          buffer: Buffer.from(first.b64_json, 'base64'),
          source: 'b64_json',
        };
      }
      if (first?.url) {
        const imgRes = await fetch(first.url, { signal: AbortSignal.timeout(60_000) });
        if (!imgRes.ok) {
          throw new Error(`下载生成图片失败 HTTP ${imgRes.status}`);
        }
        const arrBuf = await imgRes.arrayBuffer();
        return {
          buffer: Buffer.from(arrBuf),
          source: 'url',
        };
      }
      throw new Error(
        `接口返回异常，未找到图片数据: ${JSON.stringify(json).slice(0, 240)}`
      );
    }

    const errText = await res.text().catch(() => '');

    // 若当前模型是纯文生图模型不支持 image 垫图参数，自动降级为纯文字 Style Lock 重试一次
    if (
      res.status === 400 &&
      includeRef &&
      /"param"\s*:\s*"image"/.test(errText)
    ) {
      console.log(
        `    ℹ️ [${food.name}] 当前模型不支持参考图垫图参数，自动切换为纯文字方案 A Style Lock 重试...`
      );
      includeRef = false;
      attempt -= 1;
      continue;
    }

    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < maxAttempts) {
      const waitMs = 3000 * attempt;
      console.log(
        `    ⏳ [${food.name}] 遇到 HTTP ${res.status}，${Math.round(waitMs / 1000)}s 后第 ${attempt + 1} 次重试...`
      );
      await sleep(waitMs);
      continue;
    }

    const err = new Error(`HTTP ${res.status}: ${errText.slice(0, 320)}`);
    if (
      res.status === 401 ||
      res.status === 402 ||
      res.status === 403 ||
      /AccountOverdue|InsufficientBalance|QuotaExceeded|SetLimitExceeded/i.test(errText)
    ) {
      err.isFatal = true;
    }
    throw err;
  }

  throw new Error('超过最大重试次数');
}

async function loadFoodItems() {
  const server = await createServer({
    root: ROOT_DIR,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const mod = await server.ssrLoadModule('/src/data/foods.ts');
    return mod.FOOD_ITEMS;
  } finally {
    await server.close();
  }
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const envFromFile = loadDotEnvFiles();
  const apiKey = process.env.ARK_API_KEY || envFromFile.ARK_API_KEY || '';
  const model =
    opts.model ||
    process.env.ARK_IMAGE_MODEL ||
    envFromFile.ARK_IMAGE_MODEL ||
    DEFAULT_ARK_MODEL;
  const size =
    opts.size ||
    process.env.ARK_IMAGE_SIZE ||
    envFromFile.ARK_IMAGE_SIZE ||
    DEFAULT_ARK_SIZE;
  const baseUrl = (
    opts.baseUrl ||
    process.env.ARK_BASE_URL ||
    envFromFile.ARK_BASE_URL ||
    DEFAULT_ARK_BASE_URL
  ).replace(/\/+$/, '');

  const allFoods = await loadFoodItems();

  let selected = allFoods;
  if (opts.only && opts.only.length > 0) {
    const targets = new Set(opts.only);
    selected = selected.filter((f) => {
      const slug = path.basename(f.visual.image, path.extname(f.visual.image));
      return targets.has(f.name) || targets.has(slug);
    });
  } else if (opts.sample) {
    selected = SAMPLE_DISH_NAMES.map((name) =>
      allFoods.find((f) => f.name === name)
    ).filter(Boolean);
  }

  if (opts.categories && opts.categories.length > 0) {
    const catSet = new Set(opts.categories);
    selected = selected.filter((f) => catSet.has(f.category));
  }

  const queue = [];
  const seenPaths = new Set();
  let skippedExisting = 0;

  for (const food of selected) {
    const relPath = food.visual.image.replace(/^\/+/, '');
    if (seenPaths.has(relPath)) continue;
    seenPaths.add(relPath);
    const outPath = path.join(PUBLIC_DIR, relPath);
    const exists = fs.existsSync(outPath) && fs.statSync(outPath).size > 0;
    if (exists && !opts.force) {
      skippedExisting += 1;
      continue;
    }
    queue.push({ food, outPath, relPath });
  }

  const finalQueue = opts.limit !== null ? queue.slice(0, opts.limit) : queue;

  const hasRefFile = opts.useRef && fs.existsSync(DEFAULT_REF_PATH);
  const styleRefDataUri = hasRefFile
    ? `data:image/jpeg;base64,${fs.readFileSync(DEFAULT_REF_PATH).toString('base64')}`
    : null;

  console.log('============================================================');
  console.log('🍜 BiteDecide 美食配图生成器（火山引擎方舟 · Doubao-Seedream）');
  console.log(
    `📦 全库菜品: ${allFoods.length} 道 | 本次匹配: ${selected.length} 道 | 已存在跳过: ${skippedExisting} 道 | 待生成: ${finalQueue.length} 道`
  );
  console.log(
    `🤖 模型: ${model} | 尺寸: ${size} | 并发: ${opts.concurrency} | 水印: 关闭`
  );
  console.log(
    `🎨 风格垫图: ${hasRefFile ? path.relative(ROOT_DIR, DEFAULT_REF_PATH) : '未启用（纯文字 Style Lock）'}`
  );
  console.log('============================================================');

  if (finalQueue.length === 0) {
    console.log('✅ 当前筛选范围内没有待生成的图片（如需重新覆盖，请加 --force）。');
    return;
  }

  if (opts.dryRun) {
    console.log('\n🧪 [DRY-RUN 模式] 仅预览待生成列表与中文 Prompt，不会发起 API 请求：\n');
    finalQueue.forEach(({ food, relPath }, idx) => {
      console.log(
        `--- [${idx + 1}/${finalQueue.length}] ${food.name} (${food.category}) → public/${relPath} ---`
      );
      console.log(buildFoodPrompt(food, Boolean(styleRefDataUri)));
      console.log('');
    });
    return;
  }

  if (!apiKey) {
    console.error(
      '❌ 未检测到 ARK_API_KEY！请在项目根目录 .env.local 中添加：\n   ARK_API_KEY=你的火山引擎方舟API_Key\n   然后重新执行本命令。'
    );
    process.exitCode = 1;
    return;
  }

  let succeeded = 0;
  let completed = 0;
  let nextIdx = 0;
  let consecutiveNetErrors = 0;
  let abortedReason = null;
  const failed = [];
  const batchStartAt = Date.now();
  const workerCount = Math.min(opts.concurrency, finalQueue.length);

  async function worker(workerId) {
    if (workerId > 0) {
      await sleep(workerId * 400);
    }
    while (!abortedReason) {
      const idx = nextIdx;
      nextIdx += 1;
      if (idx >= finalQueue.length) break;

      const { food, outPath, relPath } = finalQueue[idx];
      const startAt = Date.now();
      console.log(
        `[启动 ${idx + 1}/${finalQueue.length}] 🎨 ${food.name} → public/${relPath}`
      );

      try {
        const { buffer, source } = await callVolcArkImageApi({
          apiKey,
          baseUrl,
          model,
          size,
          food,
          styleRefDataUri,
        });

        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, buffer);
        const sec = ((Date.now() - startAt) / 1000).toFixed(1);
        const kb = Math.round(buffer.length / 1024);
        succeeded += 1;
        completed += 1;
        consecutiveNetErrors = 0;
        const elapsedMin = ((Date.now() - batchStartAt) / 60000).toFixed(1);
        console.log(
          `    ✅ [${completed}/${finalQueue.length}] ${food.name} 完成 (${sec}s, ${kb} KB, via ${source}, 累计 ${elapsedMin}m)`
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        completed += 1;
        console.error(
          `    ❌ [${completed}/${finalQueue.length}] ${food.name} 失败: ${msg}`
        );
        failed.push({ name: food.name, error: msg });

        if (err?.isFatal) {
          abortedReason = `遇到致命接口错误（余额/权限/限额）：${msg}`;
          break;
        }
        if (err?.isNetworkError) {
          consecutiveNetErrors += 1;
          if (consecutiveNetErrors >= 3) {
            abortedReason = `连续 ${consecutiveNetErrors} 次网络请求失败，已提前中止以避免无效重试（请检查网络/沙箱出口后继续，已生成文件会自动跳过）。`;
            break;
          }
        } else {
          consecutiveNetErrors = 0;
        }
      }

      if (!abortedReason && opts.delayMs > 0 && nextIdx < finalQueue.length) {
        await sleep(opts.delayMs);
      }
    }
  }

  await Promise.all(Array.from({ length: workerCount }, (_, idx) => worker(idx)));

  const totalMin = ((Date.now() - batchStartAt) / 60000).toFixed(1);
  console.log('\n============================================================');
  if (abortedReason) {
    console.error(`🛑 提前中止：${abortedReason}`);
  }
  console.log(
    `🏁 本次运行结束（耗时 ${totalMin}m）：成功 ${succeeded} 张，失败 ${failed.length} 张，跳过已有 ${skippedExisting} 张`
  );
  if (failed.length > 0 || abortedReason) {
    if (failed.length > 0) {
      const retryNames = failed.map((f) => f.name).join(',');
      console.log('失败列表：');
      for (const f of failed) {
        console.log(`  - ${f.name}: ${f.error}`);
      }
      if (!abortedReason) {
        console.log(
          `\n💡 可使用以下命令仅重试失败项：\n   npm run gen:foods -- --only=${retryNames}`
        );
      }
    }
    process.exitCode = 1;
  }
  console.log('============================================================');
}

main().catch((err) => {
  console.error('❌ 脚本异常中止：', err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
