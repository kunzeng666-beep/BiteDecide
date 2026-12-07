<div align="center">
  <img src="./public/favicon.svg" width="84" height="84" alt="一锤定食 BiteDecide Logo" />
  <h1>一锤定食 · BiteDecide</h1>
  <p><strong>用轻快、有温度的暖系手绘 2D 交互，在十秒内终结「今天吃什么」</strong></p>
  <p>
    React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · 高德地图 Web 服务 API
  </p>
</div>

---

## 项目简介

**一锤定食（BiteDecide）** 是一款面向大学生与年轻上班族的轻量化饮食决策 Web 应用。面对“暂时没灵感”和“外卖列表太长导致决策疲劳”的日常痛点，项目以暖系日式手绘 2D 视觉包裹两条低负担决策路径，并在锁定想吃的菜品后直接衔接附近好店检索与导航，形成完整的 **「选菜 → 拍板 → 找店 → 出发」** 闭环。

## 核心功能

- **双入口分屏首页与环境感知 HUD**
  - 桌面端左右分屏、移动端上下分屏，汇聚「美食主理人」与「美食扭蛋机」两大入口；首屏下方提供品牌宣言与随机抽取的 3 张手绘美食明信片展示。
  - 自动读取本地系统时间并划分 5 个用餐时段（早餐 / 午餐 / 下午茶 / 晚餐 / 夜宵），结合浏览器定位与高德逆地理 / IP 定位及实时天气接口，为推荐算分与找店提供上下文（未配置 Key 或定位被拒时平滑降级）。
- **模式一 · 美食扭蛋机（交给运气）**
  - 街角手绘扭蛋铺舞台 + 14 颗纯色大类扭蛋，支持点击按钮或旋钮触发「摇奖蓄力 → 滚落弹跳 → 破壳揭晓」三段式动效。
  - 支持排除池不重复「换一个」，满意后直接点击「就吃这个！」进入附近好店检索。
- **模式二 · 美食主理人（4 步图文问答 + 加权算分）**
  - 从 4 个核心偏好维度（心境 `moodTags`、口味 `flavor`、口感 `texture`、规格 `scale`）的 12 题题库中各随机抽取 1 题，以 2×2 图文宫格轻松互动。
  - 内置 100 分分层加权推荐引擎（主观偏好 82 分 + 用餐时段与气温/雨雪环境适配 18 分 + 可控随机扰动），给出主推 + 2 道候选菜品，支持切换查看、顺延「换一批」与「重新聊聊」。
- **落地闭环 · 一锤定食附近好店**
  - 拍板后播放手绘木槌落槌过渡动效，无缝展开全屏手绘风「附近好店」舞台，同时保留返回继续挑菜的上下文进度。
  - 对浏览器原生 GPS 坐标自动做 WGS-84 → GCJ-02 偏移校正，接入高德 POI 2.0（自动兼容降级 v3）周边搜索，支持 `1km / 3km / 5km` 半径、综合评分 / 距离 / 人均排序、手动输入商圈/学校联想切换位置、冷门菜智能兜底关键词与自动扩半径。
  - 门店详情支持多图轮播、营业时间、一键拨号，以及直达高德地图导航、大众点评搜店、美团查团购和一键复制店名地址。
- **315 道国民美食库与 363 张手绘配图**
  - 按 8 大类（锅物、粉面、饭食、西快、小吃、烧烤、粥点、轻食甜品）模块化维护 315 道日常高频菜品，全站配齐并压缩 315 张美食插画 + 48 张问答选项插画。

## 技术栈

| 类别 | 技术选型 |
| --- | --- |
| 前端框架 | React 19 + TypeScript 5.9 |
| 构建工具 | Vite 8 |
| 样式与动效 | Tailwind CSS v4 + 原生 CSS 关键帧动效 + 手绘矢量 SVG |
| 地理与天气 | 浏览器 Geolocation API + 高德地图 Web 服务 API（逆地理 / IP 定位 / 天气 / 输入提示 / 地理编码 / POI 周边搜索） |
| 资产工具链 | Node.js（火山引擎方舟 Seedream 批量生图脚本）+ PowerShell 图片压缩脚本 |

## 快速开始

### 1. 环境要求

- Node.js >= 18
- npm >= 9

### 2. 安装依赖

```bash
git clone https://github.com/kunzeng666-beep/BiteDecide.git
cd BiteDecide
npm install
```

### 3. 配置环境变量

复制环境变量模板文件并按需填写：

```bash
cp .env.example .env.local
```

```env
# 高德地图「Web 服务」API Key（用于定位、实时天气、商圈联想与附近餐厅检索）
# 若暂不配置，首页天气与核心选菜推荐流程仍可基于本地默认上下文正常运行
VITE_AMAP_KEY=

# 可选：火山引擎方舟 API Key（仅在使用批量生图脚本扩展新菜品/新题目配图时需要）
ARK_API_KEY=
```

> **上线安全提示**：高德「Web 服务」Key 不支持浏览器域名白名单限制。本项目已内置 **Cloudflare Pages Functions 安全代理**（`functions/api/amap/[[path]].ts`），生产部署时只需在服务端配置 `AMAP_KEY`（不设置 `VITE_AMAP_KEY`），前端产物中将完全不暴露 Key。

### 4. 本地开发与构建

```bash
# 启动本地开发服务器
npm run dev

# 类型检查并构建生产产物
npm run build

# 本地预览生产构建结果
npm run preview

# 运行 ESLint 静态检查
npm run lint
```

### 5. Cloudflare Pages 线上部署（推荐免备案 + 自有域名）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择本仓库 `BiteDecide`；
2. 构建配置填写：
   - **Framework preset**：`Vite`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
3. 在 **Settings → Environment variables**（Production）添加服务端加密变量：
   - `AMAP_KEY` = 你的高德地图「Web 服务」API Key（**注意：不要配置 `VITE_AMAP_KEY`**，确保 Key 仅保留在服务端代理中）；
4. 在 **Custom domains** 绑定你自己的域名（避免默认 `*.pages.dev` 在国内被阻断），Cloudflare 会自动签发 HTTPS 证书并启用 `public/_headers` 的图片强缓存与 `/api/amap/*` 代理函数。

### 6. 美术资源扩展脚本（可选）

```bash
# 批量生成美食库配图（基于 scripts/style-refs/food_style_ref.jpg 风格参考）
npm run gen:foods

# 批量生成问答选项配图
npm run gen:questions

# 压缩优化美食图 / 问答选项图（Windows PowerShell）
npm run optimize:images
npm run optimize:questions
```

## 项目结构

```text
BiteDecide/
├── docs/
│   ├── srs.md                        # 需求规格说明书（FR-00 ~ FR-04 与 v2 规划）
│   └── user_research/                # 前期用户调研计划与结果分析
├── functions/
│   └── api/amap/[[path]].ts          # Cloudflare Pages 高德服务端安全代理函数
├── public/
│   ├── _headers                      # Cloudflare Pages 静态资源强缓存与安全响应头
│   ├── favicon.svg                   # 站点矢量图标
│   ├── apple-touch-icon.png          # iOS 主屏 PNG 图标（180×180）
│   ├── og-cover.jpg                  # 社交分享卡片封面（1200×630）
│   └── images/
│       ├── foods/                    # 315 张手绘美食配图
│       └── questions/                # 48 张问答选项配图
├── scripts/                          # 批量生图与图片压缩工具链
├── src/
│   ├── components/
│   │   ├── HomeSplitStage.tsx        # 首页双入口分屏舞台与全局模式调度
│   │   ├── TopHud.tsx                # 顶部定位、时段、天气 HUD 与品牌招牌
│   │   ├── home/                     # 首屏下方品牌宣言、随机明信片与页脚
│   │   ├── gacha/                    # 模式一：扭蛋铺背景与三段式破壳舞台
│   │   ├── chef/                     # 模式二：暖心小馆舞台、4 步图文问答与推荐展示
│   │   ├── restaurant/               # 落地闭环：落槌动效、附近好店列表与详情面板
│   │   ├── illustrations/            # 小厨师与复古扭蛋机核心矢量插画
│   │   └── shared/                   # 品牌图标与缺图手绘占位组件
│   ├── data/
│   │   ├── foods.ts                  # 8 大类美食汇总导出与扭蛋色板
│   │   ├── catalog/                  # 8 个独立菜品模块（共 315 道）
│   │   └── question.ts               # 4 维度 12 题图文题库
│   ├── types/                        # 菜品、题库与餐厅数据结构定义
│   └── utils/
│       ├── amapClient.ts             # 高德请求路由（线上走 /api/amap 代理，本地兼容直连）
│       ├── amapWeather.ts            # 时段映射、WGS-84→GCJ-02 纠偏、定位与天气
│       ├── recommendFood.ts          # 100 分分层加权美食推荐算分引擎
│       └── amapPlaces.ts             # 高德 POI 周边检索、联想与智能兜底逻辑
├── index.html
├── package.json
└── vite.config.ts
```

## 后续规划（v2 预留）

详见 [docs/srs.md](./docs/srs.md) 第五章，计划在不拉长现有 4 步问答流程的前提下，通过本地持久化「个人饮食偏好」弹窗逐步支持：

- [ ] 预算档位筛选（`priceLevel`）
- [ ] 一人食 / 多人聚餐适配（`soloFriendly`）
- [ ] 硬性忌口永久过滤（`excludeTags`：清真、海鲜过敏、不吃内脏、素食等）
- [ ] 菜品级高德检索兜底关键词（`searchKeyword`）

## 开发者

- **设计 & 开发**：`@Zk666s`
- **联系邮箱**：[kunzeng666@outlook.com](mailto:kunzeng666@outlook.com)
