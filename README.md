<div align="center">
  <img src="./public/favicon.svg" width="84" height="84" alt="一锤定食 BiteDecide Logo" />
  <h1>一锤定食 · BiteDecide</h1>
  <p><strong>用轻快、有温度的暖系手绘 2D 交互，在十秒内终结「今天吃什么」</strong></p>
  <p>
    React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · 高德地图 Web 服务 API
  </p>
</div>

---

## 在线体验

> **在线演示地址**：[https://bitedecide.kunzeng666.workers.dev/](https://bitedecide.kunzeng666.workers.dev/)
>
> **助教验收说明**：在线演示站已通过独立服务端代理配置高德地图 API Key，直接打开浏览器即可**零配置体验全部功能**（含实时定位、天气、美食决策与附近真实餐厅检索）。本源码包为开箱即用的纯前端工程，如需在本地运行检查，请参考下方「系统基本配置」与「快速开始」。

---

## 项目简介

**一锤定食（BiteDecide）** 是一款面向大学生与年轻上班族的轻量化饮食决策 Web 应用。面对“暂时没灵感”和“外卖列表太长导致决策疲劳”的日常痛点，项目以暖系日式手绘 2D 视觉包裹两条低负担决策路径，并在锁定想吃的菜品后直接衔接附近好店检索与导航，形成完整的 **「选菜 → 拍板 → 找店 → 出发」** 闭环。

---

## 核心功能

- **双入口分屏首页与环境感知 HUD**
  - 桌面端左右分屏、移动端上下分屏，汇聚「美食主理人」与「美食扭蛋机」两大入口；首屏下方提供品牌宣言与随机抽取的手绘美食明信片展示。
  - 自动读取本地系统时间并划分 5 个用餐时段（早餐 / 午餐 / 下午茶 / 晚餐 / 夜宵），结合浏览器定位与高德逆地理 / IP 定位及实时天气接口，为推荐算分与找店提供上下文（未配置 Key 或定位被拒时平滑降级）。
- **模式一 · 美食扭蛋机（交给运气）**
  - 街角手绘扭蛋铺舞台 + 14 颗纯色大类扭蛋，支持点击按钮或旋钮触发「摇奖蓄力 → 滚落弹跳 → 破壳揭晓」三段式动效。
  - 支持 **单抽（×1）/ 三连（×3）/ 五连（×5）** 多连抽模式，支持按 **8 大美食风味品类自由筛选奖池**，内置排除池避免重复抽取，满意后直接点击「就吃这个！」进入附近好店检索。
- **模式二 · 美食主理人（4 步图文问答 + 加权算分）**
  - 从 4 个核心偏好维度（心境 `moodTags`、口味 `flavor`、口感 `texture`、规格 `scale`）的 12 题题库中各随机抽取 1 题，以 2×2 图文宫格轻松互动。
  - 内置 100 分分层加权推荐引擎（主观偏好 82 分 + 用餐时段与气温/雨雪环境适配 18 分 + 可控随机扰动），给出主推 + 2 道候选菜品，支持切换查看、顺延「换一批」与「重新聊聊」。
- **落地闭环 · 一锤定食附近好店**
  - 拍板后播放手绘木槌落槌过渡动效，无缝展开全屏手绘风「附近好店」舞台，同时保留返回继续挑菜的上下文进度。
  - 对浏览器原生 GPS 坐标自动做 WGS-84 → GCJ-02 偏移校正，接入高德 POI 2.0（自动兼容降级 v3）周边搜索，支持 `1km / 3km / 5km` 半径、综合评分 / 距离 / 人均排序、手动输入商圈/学校联想切换位置、冷门菜智能兜底关键词与自动扩半径。
  - 门店详情支持多图轮播、营业时间、一键拨号、一键复制店名地址，并在**移动端优先通过 URL Scheme 直跳高德地图、大众点评与美团 App**（桌面端自动回退网页版）。
- **315 道国民美食库与 363 张手绘配图**
  - 按 8 大类（锅物、粉面、饭食、西快、小吃、烧烤、粥点、轻食甜品）模块化维护 315 道日常高频菜品，全站配齐并压缩 315 张美食插画 + 48 张问答选项插画，并配套手绘 SVG 贴纸图标与平滑图片预加载/占位动效。

---

## 系统基本配置与运行环境

| 配置项 | 要求 / 说明 |
| --- | --- |
| 操作系统 | Windows 10/11、macOS、Linux（已在 Windows 11 实测通过） |
| Node.js | `^20.19.0` 或 `>= 22.12.0`（Vite 8 最低要求，推荐使用 Node.js 22 LTS 或 24） |
| 包管理器 | `npm >= 9` |
| 浏览器 | Chrome / Edge / Firefox / Safari 现代版本（自适应桌面端与移动端） |
| 本地端口 | 开发模式默认 `http://localhost:5173`；生产预览默认 `http://localhost:4173` |
| 外部接口 | 核心选菜与推荐功能**无需任何 API Key 即可离线/本地运行**；仅实时天气、定位解析与附近餐厅检索需配置高德地图「Web 服务」Key |

---

## 技术栈

| 类别 | 技术选型 |
| --- | --- |
| 前端框架 | React 19 + TypeScript 5.9 |
| 构建工具 | Vite 8 |
| 样式与动效 | Tailwind CSS v4 + 原生 CSS 关键帧动效 + 手绘矢量 SVG |
| 地理与天气 | 浏览器 Geolocation API + 高德地图 Web 服务 API（逆地理 / IP 定位 / 天气 / 输入提示 / 地理编码 / POI 周边搜索） |
| 资产工具链 | Node.js（火山引擎方舟 Seedream 批量生图脚本）+ PowerShell 图片压缩脚本 |

---

## 快速开始（本地运行与检查指南）

### 1. 进入项目目录并安装依赖

如果你已直接解压提交的源码包，进入项目目录后执行安装即可：

```bash
cd BiteDecide
npm install
```

（若从 GitHub 获取，可先执行 `git clone https://github.com/kunzeng666-beep/BiteDecide.git`）

### 2. 启动本地开发服务器（免 Key 直接可运行）

```bash
npm run dev
```

启动后在浏览器打开终端输出的地址（默认为 `http://localhost:5173`）：

- **无需配置任何 API Key** 即可完整体验：首页双入口分屏、美食扭蛋机（单抽/三连/五连与品类筛选）、美食主理人 4 步问答与推荐算分、315 道美食展示。
- **未配置 Key 时的正常降级表现**：顶部环境栏将使用本地默认上下文展示，进入「附近好店」页面时会友好提示尚未配置高德地图 Key，不会引发页面报错或崩溃。

### 3. （可选）配置环境变量启用高德定位、天气与附近好店

如需在本地完整联调实时定位、天气与周边餐厅检索，复制环境变量模板文件为 `.env.local`：

```bash
# macOS / Linux / Git Bash
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

编辑 `.env.local`，填入你在[高德开放平台](https://lbs.amap.com/)申请的「Web 服务」类型 Key，保存后重新执行 `npm run dev`：

```env
# 高德地图「Web 服务」API Key（用于定位、实时天气、商圈联想与附近餐厅检索）
VITE_AMAP_KEY=你的高德Web服务Key

# 可选：火山引擎方舟 API Key（仅在使用批量生图脚本扩展新菜品/新题目配图时需要）
ARK_API_KEY=
```

> **上线安全提示**：高德「Web 服务」Key 不支持浏览器域名白名单限制。公网部署时建议通过独立 Serverless 代理层转发高德请求，避免在前端产物中暴露 Key（本文档顶部的在线演示站即采用该安全方式部署）。

### 4. 常用构建与检查命令

```bash
# 启动本地开发服务器
npm run dev

# TypeScript 类型检查并构建生产产物（输出至 dist/）
npm run build

# 本地预览生产构建结果（默认 http://localhost:4173）
npm run preview

# 运行 ESLint 静态代码检查
npm run lint
```

### 5. 美术资源扩展脚本（可选）

```bash
# 批量生成美食库配图（基于 scripts/style-refs/food_style_ref.jpg 风格参考）
npm run gen:foods

# 批量生成问答选项配图
npm run gen:questions

# 压缩优化美食图 / 问答选项图（Windows PowerShell）
npm run optimize:images
npm run optimize:questions
```

---

## 项目结构与配套文档

```text
BiteDecide/
├── docs/
│   ├── srs.md                        # 需求规格说明书（FR-00 ~ FR-04 功能规格）
│   └── user_research/                # 前期用户调研计划与调研结果分析报告
├── public/
│   ├── favicon.svg                   # 站点矢量图标
│   └── images/
│       ├── foods/                    # 315 张手绘美食配图
│       └── questions/                # 48 张问答选项配图
├── scripts/                          # 批量生图与图片压缩工具链
├── src/
│   ├── components/
│   │   ├── HomeSplitStage.tsx        # 首页双入口分屏舞台与全局模式调度
│   │   ├── TopHud.tsx                # 顶部定位、时段、天气 HUD 与品牌招牌
│   │   ├── home/                     # 首屏下方品牌宣言、随机明信片与页脚
│   │   ├── gacha/                    # 模式一：扭蛋铺舞台、多连抽与品类筛选逻辑
│   │   ├── chef/                     # 模式二：暖心小馆舞台、4 步图文问答与推荐展示
│   │   ├── restaurant/               # 落地闭环：落槌动效、附近好店列表与详情面板
│   │   ├── illustrations/            # 厨师、扭蛋机及场景美食贴纸手绘矢量插画
│   │   └── shared/                   # 品牌/自定义图标、图片过渡加载与缺图占位组件
│   ├── data/
│   │   ├── foods.ts                  # 8 大类美食汇总导出与扭蛋色板
│   │   ├── catalog/                  # 8 个独立菜品模块（共 315 道）
│   │   └── question.ts               # 4 维度 12 题图文题库
│   ├── types/                        # 菜品、题库与餐厅数据结构定义
│   └── utils/
│       ├── amapWeather.ts            # 时段映射、WGS-84→GCJ-02 纠偏、定位与天气
│       ├── recommendFood.ts          # 100 分分层加权美食推荐算分引擎
│       ├── amapPlaces.ts             # 高德 POI 周边检索、联想与智能兜底逻辑
│       ├── mobileAppLinks.ts         # 移动端高德 / 大众点评 / 美团 URL Scheme 直跳
│       └── imageCache.ts             # 美食与题库图片预加载缓存工具
├── .env.example                      # 环境变量配置模板
├── index.html
├── package.json
└── vite.config.ts
```

---

## 开发者

- **设计 & 开发**：`@Zk666s`
- **联系邮箱**：[kunzeng666@outlook.com](mailto:kunzeng666@outlook.com)
