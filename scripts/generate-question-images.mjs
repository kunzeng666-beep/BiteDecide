import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const FOOD_REF_PATH = path.join(ROOT_DIR, 'scripts', 'style-refs', 'food_style_ref.jpg');
const OPTION_REF_PATH = path.join(ROOT_DIR, 'scripts', 'style-refs', 'option_style_ref.jpg');

const DEFAULT_ARK_BASE_URL = 'https://ark.cn-beijing.volces.com';
const DEFAULT_ARK_MODEL = 'doubao-seedream-5-0-260128';
const DEFAULT_ARK_SIZE = '2560x1440';

/**
 * 为 48 个选项定制清晰、无文字、高辨识度的画面描述与参考图分组：
 * - refType: 'option' 使用吉卜力绘本风角色/动物参考图（mood_1/2/3、scale_2）
 * - refType: 'food'   使用吉卜力暖系美食参考图（flavor_1/2/3、texture_1/2/3、scale_1/3）
 */
const OPTION_SCENE_SPECS = {
  // ================= mood_1 =================
  mood1_stressed: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风室内插画：一位年轻上班族坐在凌乱书桌前，双手紧紧抱住头、眉头紧锁、满脸抓狂崩溃的夸张可爱表情，身旁散落一叠叠高高的文件夹与电脑屏幕，头顶冒出几道手绘红色焦躁旋风线条，背景暖灰调略显紧绷。',
  },
  mood1_tired: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风室内插画：一位疲惫的年轻人毫无生气地软绵绵瘫倒在柔软米色布艺沙发上，四肢摊开、双眼半闭放空、头歪在抱枕上，像电量彻底耗尽的模样，傍晚柔和暖橘窗光洒在客厅地板上。',
  },
  mood1_reward: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一位充满活力的开朗少年高举双臂开怀大笑、眼睛弯成月牙，周围飘落彩色小纸片与金色闪光星星，沐浴在灿烂金黄的晴天阳光里，画面洋溢喜出望外的欢快氛围。',
  },
  mood1_casual: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一位神情松弛平静的年轻人坐在窗边木椅上，手捧一杯热茶、嘴角带着淡淡温柔微笑望向窗外，微风吹动浅色窗帘，阳光温暖柔和，充满稀松平常的惬意日常感。',
  },

  // ================= mood_2 =================
  mood2_stressed: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一只毛发根根竖起、彻底炸毛的圆润橘白猫咪站在书桌上，对着亮着抽象色块界面的电脑屏幕张大嘴气急败坏地咆哮，爪子拍着键盘，身后冒出几缕夸张卡通怒气线条，画面逗趣可爱。',
  },
  mood2_tired: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一只毛茸茸的小柴犬像融化的液体一样软趴趴摊平在暖色木地板上，下巴紧贴地面、四条小短腿彻底伸直、眼神呆萌放空，午后阳光在地板拉出长长暖影，慵懒可爱。',
  },
  mood2_reward: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一只圆滚滚的棕色毛绒小熊在暖阳草地上欢呼雀跃地转圈跳跃，双手高举五颜六色的小三角彩旗，脸上挂着超级开心的灿烂笑容，周围飞舞花瓣与星光。',
  },
  mood2_casual: {
    refType: 'option',
    copyFromOptionRef: true,
    scene:
      '温暖日式手绘绘本风插画：一只圆润可爱的水豚（卡皮巴拉）安静坐在阳光草坡上，头顶稳稳顶着一颗带绿叶的鲜亮小橘子，眯着眼睛安详佛系地发呆，微风与野花点缀四周。',
  },

  // ================= mood_3 =================
  mood3_stressed: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风风景插画：深蓝紫色厚重翻滚的乌云布满天空，一道明亮刺眼的金色闪电划破云层劈向远山，倾盆大雨斜斜落下，风吹弯树梢，极具戏剧张力又保留手绘水粉质感。',
  },
  mood3_tired: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风室内窗景插画：透过木质窗框望向阴雨绵绵的灰蓝色天空，清澈雨滴顺着玻璃缓缓滑落，窗台放着一盏微亮暖黄小台灯与小盆栽，静谧慵懒、让人犯困想窝在屋里。',
  },
  mood3_reward: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风风景插画：雨过天晴的明媚湛蓝天空上，一道色彩饱满绚丽的七色彩虹横跨蓬松洁白积云与翠绿青草山丘，金灿灿的阳光洒满大地，治愈明亮。',
  },
  mood3_casual: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风风景插画：澄澈淡蓝晴空飘着几朵柔软白云，温暖微风轻轻拂过葱郁绿树枝叶，几片嫩叶随风轻舞，远处是安静祥和的田园小屋，宁静舒适。',
  },

  // ================= flavor_1 =================
  flavor1_spicy: {
    refType: 'food',
    scene:
      '热气腾腾的红油锅底近景特写：鲜亮透红的麻辣辣椒油在深色陶锅中咕嘟咕嘟翻滚冒泡，漂浮着饱满红干辣椒、青红花椒粒与葱段，升起柔和白蒸汽，油润辛香诱人。',
  },
  flavor1_savory: {
    refType: 'food',
    scene:
      '浓油赤酱的红烧醇厚卤汁近景特写：温润深色砂锅中熬煮着琥珀棕红、泛着镜面般油亮光泽的浓醇红烧高汤与八角香叶、卤肉边缘，升起袅袅白汽，醇香扑鼻。',
  },
  flavor1_sour: {
    refType: 'food',
    scene:
      '金黄酸爽开胃汤底近景特写：手绘陶碗中盛着澄亮金橙色浓郁番茄酸汤，汤面浮着鲜切翠绿青柠片、红艳小番茄块与点点香菜叶，微泛清亮水光，清新爽口。',
  },
  flavor1_mild: {
    refType: 'food',
    scene:
      '清淡柔和鲜汤近景特写：素雅白瓷碗中盛着奶白微透的醇鲜清高汤，汤面漂浮翠绿细葱花、几片鲜嫩菌菇与枸杞，升起几缕轻柔细蒸汽，温润暖胃。',
  },

  // ================= flavor_2 =================
  flavor2_spicy: {
    refType: 'food',
    scene:
      '火辣红油蘸水碟特写：暖色木桌上摆放一只精致小瓷蘸料碗，装满红亮香辣油、切碎的红绿小米辣圈、酥脆白芝麻与蒜末葱花，色泽鲜辣诱人，旁置一双竹筷，不要画多余热气。',
  },
  flavor2_savory: {
    refType: 'food',
    scene:
      '醇香酱卤调料碟特写：暖色木桌上摆放古朴陶瓷三格/小调料碟，盛着琥珀色鲜酱油、浓稠沙茶酱、金黄炸蒜蓉与少许香油葱花，泛着油润诱人光泽，旁配竹筷，无热气。',
  },
  flavor2_sour: {
    refType: 'food',
    scene:
      '酸甜糖醋蘸汁碟特写：暖色木桌上摆放素雅白瓷小碟，盛着晶莹剔透的红琥珀色酸梅酱与糖醋番茄汁，碟边点缀两颗饱满话梅与新鲜青柠角，亮泽酸甜开胃，无热气。',
  },
  flavor2_mild: {
    refType: 'food',
    scene:
      '原汁原味清新调料碟特写：暖色木桌上摆放奶油白浅瓷小碟，放着细腻海盐晶粒、鲜切柠檬片、清澈淡金鲜清汤与翠绿香草叶，画面干净清透，无热气。',
  },

  // ================= flavor_3 =================
  flavor3_spicy: {
    refType: 'food',
    scene:
      '麻辣鲜香热油浇淋瞬间特写：大号粗陶碗中铺满红亮干辣椒段、翠绿葱花、白芝麻与青红花椒，滚烫明油从铁勺浇下的瞬间滋滋激起细密金色油泡与袅袅白烟，香气四溢。',
  },
  flavor3_savory: {
    refType: 'food',
    scene:
      '卤香四溢的刚出锅酱肉卤味特写：原木切菜板与粗陶盘上整齐码放着焦糖琥珀色、泛着诱人油亮卤汁光泽的切块酱牛肉、卤鸭腿与卤蛋，升起淡淡暖热蒸汽。',
  },
  flavor3_sour: {
    refType: 'food',
    scene:
      '果酸清爽的青柠百香果酸辣凉拌特写：玻璃碗或浅瓷碗中装满挂着晶莹水珠的新鲜青柠片、切开的金黄百香果、薄切柠檬与清爽酸辣凉拌丝，色泽鲜亮通透，冰爽无热气。',
  },
  flavor3_sweet: {
    refType: 'food',
    scene:
      '奶香清甜的治愈甜品组合特写：暖阳木桌上摆着颤巍巍的焦糖布丁、一杯醇厚丝滑鲜奶椰汁饮与精致奶油小点心，泛着柔和奶油光晕与焦糖琥珀光泽，甜蜜治愈，无浓热气。',
  },

  // ================= texture_1 =================
  texture1_soup: {
    refType: 'food',
    scene:
      '热汤嗦粉动感特写：一双木筷正从手绘大面碗中夹起一撮顺滑透亮、挂满浓香热汤的粉丝与面条，汤汁微滴、配菜点缀其间，热气腾腾升起柔和白蒸汽。',
  },
  texture1_dry: {
    refType: 'food',
    scene:
      '酱汁拌饭诱人特写：白瓷汤勺满满挖起一大勺粒粒晶莹、裹满浓郁棕红肉酱与油润菜汁的热米饭，下方是厚实陶瓷饭碗与丰盛浇头，升起温暖蒸汽。',
  },
  texture1_crispy: {
    refType: 'food',
    scene:
      '咔滋酥脆炸鸡外皮特写：刚出锅金黄酥脆、表面布满立体酥鳞碎渣的大块炸鸡排与炸鸡腿摆在铺着油纸的木托盘上，切口隐约可见鲜嫩多汁鸡肉，升起几缕轻柔热气。',
  },
  texture1_soft: {
    refType: 'food',
    scene:
      '绵密软糯粥点特写：温润粗陶砂锅中盛着米粒开花、绵稠雪白顺滑的热粥，一旁竹蒸笼里摆着软糯白胖的精致蒸点与流沙包，升起柔和温暖白蒸汽。',
  },

  // ================= texture_2 =================
  texture2_soup: {
    refType: 'food',
    scene:
      '高汤慢炖砂锅烹煮特写：厚实土陶砂锅正用小火咕嘟咕嘟慢炖乳白鲜美高汤，锅里翻滚着鲜嫩肉块、玉米、豆腐与菌菇，柔和浓郁的白蒸汽袅袅上升，暖意融融。',
  },
  texture2_dry: {
    refType: 'food',
    scene:
      '猛火快炒锅气十足特写：中式黑色大铁锅正在旺火上凌空颠勺翻炒，色泽油亮的肉片、青红椒与香料在空中跃动，锅沿腾起温暖橘红火苗与烟火气，生动诱人。',
  },
  texture2_crispy: {
    refType: 'food',
    scene:
      '金黄煎炸铁板滋滋特写：深色铸铁煎盘上正在香煎外焦里嫩的金黄鸡排、烤肠与酥脆薯块，铁板表面滋滋冒着细小金色油泡，升起几缕焦香热气。',
  },
  texture2_soft: {
    refType: 'food',
    scene:
      '清爽轻盈软嫩料理特写：明亮阳光下的浅木碗中盛放着嫩滑水波蛋、牛油果切片、软嫩蒸鸡胸与温润白粥小碗，色彩清新明亮、毫无油腻感，干净无浓热气。',
  },

  // ================= texture_3 =================
  texture3_soup: {
    refType: 'food',
    scene:
      '大勺喝汤特写：一只素雅白瓷汤勺从汤碗中稳稳盛起满满一勺金黄清澈的滚烫高汤，勺中躺着滑嫩肉片、翠绿葱花与菌菇，柔和白蒸汽从勺面轻轻飘起。',
  },
  texture3_dry: {
    refType: 'food',
    scene:
      '快筷干拌特写：一双竹筷正在陶碗中用力挑起搅拌裹满浓稠油亮炸酱与红油的劲道干拌面，面条根根挂酱、葱花肉末飞扬，热气腾腾充满食欲。',
  },
  texture3_crispy: {
    refType: 'food',
    scene:
      '大口咬脆特写：画面近景展现双手捧着一只刚炸好金黄酥脆的大鸡腿与厚实脆皮汉堡，表皮咬开一小口露出金脆外壳与多汁嫩肉，背景暖阳小馆，诱人酥脆。',
  },
  texture3_soft: {
    refType: 'food',
    scene:
      '小勺抿软特写：一只精致陶瓷小勺轻轻舀起一勺绵密丝滑的温润甜粥与入口即化的焦糖奶冻布丁，质地柔滑细腻、光影温柔治愈。',
  },

  // ================= scale_1 =================
  scale1_snack: {
    refType: 'food',
    scene:
      '解馋小吃轻巧特写：手绘风格近景，一份装在精致小纸盒与竹签上的街头风味小食（金黄章鱼小丸子与精致小点心小碟）摆在暖木吧台上，小巧解馋，略带轻盈热气。',
  },
  scale1_simple: {
    refType: 'food',
    scene:
      '一人简餐干脆利落特写：暖木餐桌上端端正正摆着一大碗热气腾腾的招牌盖浇饭与一双木筷、一杯清茶，份量刚好、一人食清爽实在。',
  },
  scale1_hearty: {
    refType: 'food',
    scene:
      '丰盛正餐套餐托盘特写：大号原木餐盘上满满摆着一道油亮硬菜主菜、一盘翠绿时蔬小炒、一碗热汤、一碗冒尖白米饭与精致小菜，有肉有菜有汤，丰盛满足。',
  },
  scale1_feast: {
    refType: 'food',
    scene:
      '豪华大餐盛宴全景俯拍：宽大暖木餐桌正中是红白鸳鸯火锅与炭火烤盘，四周满满摆着雪花肥牛卷、鲜红大虾海鲜拼盘、烤肉与各色配菜，热气升腾、气派丰盛。',
  },

  // ================= scale_2 =================
  scale2_snack: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一只圆脸可爱的奶油色小猫咪乖巧坐在餐桌前，伸出粉嫩小舌头轻轻舔着嘴唇，眼睛闪闪发亮盯着面前一碟小巧曲奇与团子，一副轻微嘴馋的可爱神情。',
  },
  scale2_simple: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一位神情愉快精神的年轻人坐在暖色木桌前，双手稳稳端起一碗热气腾腾的白米饭、右手拿着筷子，准备舒舒服服正常干饭的日常元气画面。',
  },
  scale2_hearty: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一只圆滚滚的呆萌小棕熊坐在餐桌前，一只爪子捂着饿扁的圆肚子、双眼冒出闪亮星星、嘴角微微流口水，直勾勾望着前方冒热气的大碗硬菜肉食，可爱又生动。',
  },
  scale2_feast: {
    refType: 'option',
    scene:
      '温暖日式手绘绘本风插画：一位兴奋到两眼放光的可爱卡通少年系着餐巾、左右手高高举起筷子和勺子张大嘴欢呼，面前摆满堆成小山的烤鸡、大鱼、火锅与满桌满汉全席，夸张搞笑又治愈。',
  },

  // ================= scale_3 =================
  scale3_snack: {
    refType: 'food',
    scene:
      '随手小食桌面特写：阳光洒在温暖木桌一角，放着敞开的牛皮纸盒街头炸物小食、竹签小串与一块精致奶油小蛋糕，轻松随意、毫无负担，无浓热气。',
  },
  scale3_simple: {
    refType: 'food',
    scene:
      '快手一碗桌面特写：干净整洁的木质餐盘上只放着一大碗热腾腾的招牌牛肉汤面、一双木筷与一小碟爽口咸菜，利落省心、冒着柔和白汽。',
  },
  scale3_hearty: {
    refType: 'food',
    scene:
      '有荤有素标准正餐桌面特写：暖色木桌上错落摆放着一盘红烧肉主菜、一盘清爽炒青菜、一碗热气腾腾的例汤与一碗饱满白米饭，荤素搭配色泽诱人。',
  },
  scale3_feast: {
    refType: 'food',
    scene:
      '满桌硬菜豪华聚餐桌面俯拍：热气腾腾的铜锅火锅与滋滋烤盘居中，周围一圈摆满鲜切肥牛盘、大盘烤串、海鲜大虾、小龙虾与饮品杯，烟火气拉满、丰盛震撼。',
  },
};

function printHelp() {
  console.log(`
BiteDecide · 火山引擎方舟（Doubao-Seedream）提问选项批量生图脚本
默认画风：方案 A（人物/动物/天气锁定绘本风参考图，美食/汤汁/餐桌锁定美食参考图）

用法：
  npm run gen:questions -- [参数]

支持参数：
  --dry-run            只预览待生成清单与 Prompt，不发起网络请求
  --limit=<N>          本次最多生成 N 张
  --only=<a,b>         按选项文件名 slug 或文案过滤（如 mood1_stressed,红油沸腾）
  --force              覆盖已存在的图片（默认跳过已存在图片）
  --concurrency=<N>    并发生成数量（默认 3，建议 1~5）
  --delay=<ms>         单个并发通道完成一张后的间隔毫秒数（默认 500）
  --model=<id>         覆盖模型 ID（默认读取 ARK_IMAGE_MODEL）
  --size=<WxH>         覆盖输出像素（默认 ${DEFAULT_ARK_SIZE}）
  --help               查看帮助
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
    force: false,
    help: false,
    limit: null,
    only: null,
    model: null,
    size: null,
    baseUrl: null,
    concurrency: 3,
    delayMs: 500,
  };

  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--limit=')) {
      const n = Number(arg.slice('--limit='.length));
      if (!Number.isInteger(n) || n <= 0) {
        throw new Error(`--limit 参数必须为正整数，收到: ${arg}`);
      }
      opts.limit = n;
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

function buildOptionPrompt(item, hasStyleRef) {
  const { spec, option } = item;
  const isFood = spec.refType === 'food';

  const refInstruction = hasStyleRef
    ? isFood
      ? '【仅参考画风】严格只借鉴参考图的暖系吉卜力水粉手绘绘本画风、深焦糖棕色手绘细勾线（#3B2314）、轻水彩纸肌理与温暖蜜糖光影，绝对不要照搬参考图里的麻辣烫碗和任何食材，请全新绘制下面指定的画面。'
      : '【仅参考画风】严格只借鉴参考图的暖系吉卜力水粉手绘绘本画风、深焦糖棕色手绘细勾线（#3B2314）、柔和淡彩水彩纸肌理与温暖治愈氛围，绝对不要照搬参考图里的水豚、橘子和草坡背景，请全新绘制下面指定的场景。'
    : '';

  const styleLine = isFood
    ? '画风：吉卜力暖系日式水粉手绘绘本美食插画，深焦糖棕色手绘细勾线（#3B2314），柔和厚涂水彩笔触带轻微水彩纸肌理，食物表面带有诱人高光与层次，温暖阳光洒在原木小馆桌面上。'
    : '画风：吉卜力暖系日式水粉手绘绘本插画，深焦糖棕色手绘细勾线（#3B2314），柔和通透的水彩纸肌理与淡彩厚涂光影，表情和情绪生动可爱、氛围感一眼即懂。';

  return [
    refInstruction,
    styleLine,
    `绘制主题（「${option.label}」）：${spec.scene}`,
    '构图与禁忌：16:9横版构图，主体居中聚焦、周围留有舒适呼吸边距，在小卡片尺寸下也能一秒看懂。严禁出现任何文字、汉字、英文、数字、对话气泡字、印章、水印、边框或界面元素。',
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
  item,
  styleRefDataUri,
}) {
  const endpoint = `${baseUrl}/api/v3/images/generations`;

  const buildPayload = (includeRef) => {
    const body = {
      model,
      prompt: buildOptionPrompt(item, includeRef),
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
          `    ⏳ [${item.slug}] 网络抖动 (${causeMsg})，${(waitMs / 1000).toFixed(1)}s 后第 ${attempt + 1} 次重试...`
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

    if (
      res.status === 400 &&
      includeRef &&
      /"param"\s*:\s*"image"/.test(errText)
    ) {
      console.log(
        `    ℹ️ [${item.slug}] 当前模型不支持参考图垫图参数，自动切换为纯文字方案 A Style Lock 重试...`
      );
      includeRef = false;
      attempt -= 1;
      continue;
    }

    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < maxAttempts) {
      const waitMs = 3000 * attempt;
      console.log(
        `    ⏳ [${item.slug}] 遇到 HTTP ${res.status}，${Math.round(waitMs / 1000)}s 后第 ${attempt + 1} 次重试...`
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

async function loadQuestionOptions() {
  const server = await createServer({
    root: ROOT_DIR,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const mod = await server.ssrLoadModule('/src/data/question.ts');
    const items = [];
    for (const q of mod.QUESTION_BANK) {
      for (const option of q.options) {
        const relPath = option.image.replace(/^\/+/, '');
        const slug = path.basename(relPath, path.extname(relPath));
        const spec = OPTION_SCENE_SPECS[slug];
        if (!spec) {
          throw new Error(`缺少选项画面描述配置: ${slug} (${option.label})`);
        }
        items.push({
          questionId: q.id,
          dimension: q.dimension,
          option,
          relPath,
          outPath: path.join(PUBLIC_DIR, relPath),
          slug,
          spec,
        });
      }
    }
    return items;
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

  const allItems = await loadQuestionOptions();

  let selected = allItems;
  if (opts.only && opts.only.length > 0) {
    const targets = new Set(opts.only);
    selected = selected.filter(
      (item) => targets.has(item.slug) || targets.has(item.option.label) || targets.has(item.questionId)
    );
  }

  const queue = [];
  let skippedExisting = 0;
  let copiedRefCount = 0;

  for (const item of selected) {
    const exists = fs.existsSync(item.outPath) && fs.statSync(item.outPath).size > 0;
    if (exists && !opts.force) {
      skippedExisting += 1;
      continue;
    }
    queue.push(item);
  }

  const finalQueue = opts.limit !== null ? queue.slice(0, opts.limit) : queue;

  const foodRefDataUri = fs.existsSync(FOOD_REF_PATH)
    ? `data:image/jpeg;base64,${fs.readFileSync(FOOD_REF_PATH).toString('base64')}`
    : null;
  const optionRefDataUri = fs.existsSync(OPTION_REF_PATH)
    ? `data:image/jpeg;base64,${fs.readFileSync(OPTION_REF_PATH).toString('base64')}`
    : null;

  console.log('============================================================');
  console.log('🎨 BiteDecide 提问选项配图生成器（火山引擎方舟 · Doubao-Seedream）');
  console.log(
    `📦 全库选项: ${allItems.length} 项 | 本次匹配: ${selected.length} 项 | 已存在跳过: ${skippedExisting} 项 | 待生成: ${finalQueue.length} 项`
  );
  console.log(
    `🤖 模型: ${model} | 尺寸: ${size} | 并发: ${opts.concurrency} | 水印: 关闭`
  );
  console.log(
    `🎨 风格垫图: 绘本角色=${optionRefDataUri ? '已就绪' : '缺失'} | 美食特写=${foodRefDataUri ? '已就绪' : '缺失'}`
  );
  console.log('============================================================');

  if (finalQueue.length === 0) {
    console.log('✅ 当前筛选范围内没有待生成的图片（如需重新覆盖，请加 --force）。');
    return;
  }

  if (opts.dryRun) {
    console.log('\n🧪 [DRY-RUN 模式] 仅预览待生成列表与中文 Prompt，不会发起 API 请求：\n');
    finalQueue.forEach((item, idx) => {
      const refUri = item.spec.refType === 'food' ? foodRefDataUri : optionRefDataUri;
      const modeTag = item.spec.copyFromOptionRef ? '[复用参考原图]' : `[ref:${item.spec.refType}]`;
      console.log(
        `--- [${idx + 1}/${finalQueue.length}] ${item.slug} (${item.option.label}) ${modeTag} → public/${item.relPath} ---`
      );
      if (!item.spec.copyFromOptionRef) {
        console.log(buildOptionPrompt(item, Boolean(refUri)));
      }
      console.log('');
    });
    return;
  }

  if (!apiKey) {
    console.error('❌ 未检测到 ARK_API_KEY！请在项目根目录 .env.local 中配置。');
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

      const item = finalQueue[idx];
      const startAt = Date.now();

      if (item.spec.copyFromOptionRef && fs.existsSync(OPTION_REF_PATH)) {
        fs.mkdirSync(path.dirname(item.outPath), { recursive: true });
        fs.copyFileSync(OPTION_REF_PATH, item.outPath);
        const kb = Math.round(fs.statSync(item.outPath).size / 1024);
        succeeded += 1;
        copiedRefCount += 1;
        completed += 1;
        console.log(
          `    ✅ [${completed}/${finalQueue.length}] ${item.slug} (${item.option.label}) 复用方案 A 卡皮巴拉参考原图 (${kb} KB)`
        );
        continue;
      }

      console.log(
        `[启动 ${idx + 1}/${finalQueue.length}] 🎨 ${item.slug} (${item.option.label}) [ref:${item.spec.refType}] → public/${item.relPath}`
      );

      try {
        const styleRefDataUri =
          item.spec.refType === 'food' ? foodRefDataUri : optionRefDataUri;
        const { buffer, source } = await callVolcArkImageApi({
          apiKey,
          baseUrl,
          model,
          size,
          item,
          styleRefDataUri,
        });

        fs.mkdirSync(path.dirname(item.outPath), { recursive: true });
        fs.writeFileSync(item.outPath, buffer);
        const sec = ((Date.now() - startAt) / 1000).toFixed(1);
        const kb = Math.round(buffer.length / 1024);
        succeeded += 1;
        completed += 1;
        consecutiveNetErrors = 0;
        const elapsedMin = ((Date.now() - batchStartAt) / 60000).toFixed(1);
        console.log(
          `    ✅ [${completed}/${finalQueue.length}] ${item.slug} (${item.option.label}) 完成 (${sec}s, ${kb} KB, via ${source}, 累计 ${elapsedMin}m)`
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        completed += 1;
        console.error(
          `    ❌ [${completed}/${finalQueue.length}] ${item.slug} (${item.option.label}) 失败: ${msg}`
        );
        failed.push({ slug: item.slug, label: item.option.label, error: msg });

        if (err?.isFatal) {
          abortedReason = `遇到致命接口错误（余额/权限/限额）：${msg}`;
          break;
        }
        if (err?.isNetworkError) {
          consecutiveNetErrors += 1;
          if (consecutiveNetErrors >= 3) {
            abortedReason = `连续 ${consecutiveNetErrors} 次网络请求失败，已提前中止以避免无效重试。`;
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
    `🏁 本次运行结束（耗时 ${totalMin}m）：成功 ${succeeded} 张（含复用参考图 ${copiedRefCount} 张），失败 ${failed.length} 张，跳过已有 ${skippedExisting} 张`
  );
  if (failed.length > 0 || abortedReason) {
    if (failed.length > 0) {
      const retrySlugs = failed.map((f) => f.slug).join(',');
      console.log('失败列表：');
      for (const f of failed) {
        console.log(`  - ${f.slug} (${f.label}): ${f.error}`);
      }
      if (!abortedReason) {
        console.log(
          `\n💡 可使用以下命令仅重试失败项：\n   npm run gen:questions -- --only=${retrySlugs}`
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
