# 山河与生计 · 3D China Geographic & Economic Atlas

[![Data Audit CI](https://github.com/kelven-jing/3D-China-Geographic-Economic-App/actions/workflows/data-audit.yml/badge.svg)](https://github.com/kelven-jing/3D-China-Geographic-Economic-App/actions/workflows/data-audit.yml)
[![Deploy GitHub Pages](https://github.com/kelven-jing/3D-China-Geographic-Economic-App/actions/workflows/pages.yml/badge.svg)](https://github.com/kelven-jing/3D-China-Geographic-Economic-App/actions/workflows/pages.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0F6B5E)](https://kelven-jing.github.io/3D-China-Geographic-Economic-App/)
[![Bilingual](https://img.shields.io/badge/Language-%E4%B8%AD%E6%96%87_%2F_English-182B49)](#-bilingual-switch--中英双语切换)

一款零打包构建（Zero-Build Vanilla ESM + Three.js）的三维中国地理经济与民生图谱。以真实物理高程地形为入口，把 34 个省级行政区的经济结构、71 条跨省人口流动廊道、房价收入比与基层劳动者收支放在同一把统计标尺下对比阅读。支持顶栏一键切换 **中文 / English** 界面。

A zero-build 3D relief atlas of China's 34 provincial-level regions pairing real elevation terrain (`768×512` DEM) and 71 inter-provincial migration corridors with regional GDP, industrial profiles, household income quintiles, and a 30-year (`3.30%` APR) mortgage affordability simulator. Switch seamlessly between **Chinese** and **English** from the top toolbar.

---

## 核心功能 | What It Covers

- **真实三维地形与三大地理分界线 | 3D Terrain Relief & Macro Dividers**
  - 基于 Mapzen Terrain Tiles 重采样 `768×512` 经纬高程网格（[`public/assets/data/elevation.bin`](public/assets/data/elevation.bin)），吐鲁番盆地等陆地负高程保留真实负值采样，海域归零；支持 `20×` 至 `60×` 垂直高程夸张连续调节。
  - 可一键叠加 **9 条主要水系**、**22 组程序化 3D 微缩地标**，以及 **胡焕庸线**、**秦岭—淮河线** 与 **地势三大阶梯界线**；同帧屏幕空间碰撞避让保证三图层同时开启时零标签遮挡。
- **34 个省级行政区与 8 省 20 年时序 | 34 Regions & 8 20-Year Deep Dives**
  - 右侧专栏覆盖全部 34 个省级行政区（含港澳台独立统计口径标注）的自然地貌、Köppen-Geiger 气候分布、产业支柱与结构制约。
  - 针对 **广东、四川、黑龙江、贵州、新疆、上海、河南、西藏** 8 个代表性省区提供 2005–2024 年三组原生 SVG 图表，显式标出 **2008/2013/2018 经济普查修订**、**2009 年私营工资起报年份** 与 **2018 年调查失业率口径切换断点**（绝不伪拼接）。
- **跨省人口流动与 30 年按揭含息计算器 | 71 Migration Arcs & 3.30% Mortgage Simulator**
  - 基于第七次全国人口普查数据，绘制覆盖全部 34 个省级行政区的 **71 条** 3D 贝塞尔流动弧线与粒子脉冲动画，支持按单一省区聚焦过滤流入/流出。
  - 劳动与生活视角内置 `30–150㎡` 购房滑块与 **30 年期商业按揭等额本息含息测算**（首付 30%、贷款 70%、年利率 `3.30%`，实时计算首付、贷款本金、30 年累计利息与含息总成本），并与全国五等份可支配收入（年 / 月 / 日切换）及基层现金流账本对照。
- **双省同屏对比与地图指标反控 | Dual-Province Compare & Metric-to-Map Filters**
  - 下拉即可将任意两省区在 3D 地形上分别以陶土红与松针青高亮对照，并列出 10 项核心指标与产业制约对照；全国总览支持按 **财政自给率 < 40%**、**60+ ≥ 22%**、**净流入枢纽**、**房价收入比 ≥ 14** 一键筛选高亮三维地图。

---

## 中英双语切换 | Bilingual Switch

- 点击右上角导航栏 **`EN` / `中文`** 按钮即可实时切换全站界面、地图工具栏、河流与分界线标注、22 个地标浮标、34 个省区专栏、20 年 SVG 图表、五等份标尺、按揭含息计算及数据源说明弹窗。
- 语言偏好保存在浏览器 `localStorage` 中，也支持通过 URL 参数 `?lang=en` 或 `?lang=zh` 直接以目标语言打开。

---

## GitHub Pages 零构建托管与自动数据审计 | Zero-Build Hosting & Data Audit CI

- **Zero-Build GitHub Pages**（[`.github/workflows/pages.yml`](.github/workflows/pages.yml)）：仓库无 `package.json` 或前端打包步骤，推送到 `main` 后由 GitHub Actions 直接上传 [`public/`](public/) 目录部署静态站点（[`public/.nojekyll`](public/.nojekyll) 关闭 Jekyll 处理）。启用方式：仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
- **Data Audit CI**（[`.github/workflows/data-audit.yml`](.github/workflows/data-audit.yml)）：每次 `push` 与 `pull_request` 自动执行三项硬性门禁：
  1. `python scripts/audit_data.py`（核验 2024 年 34 省 GDP 整数、非造假字段、无表情符号与空话模板、官方 URL 白名单、`avgWagePrivate[0..3] === null`）；
  2. `node --check` 校验 `public/js/` 下全部原生 ESM 脚本语法；
  3. 校验 `elevation.bin`（`786,432` 字节）与 `region-grid.bin`（`393,216` 字节）体积完整性。

---

## 本地运行与自动化测试 | Local Run & Verification

### 1. 启动本地静态服务 (Windows PowerShell)

```powershell
cd d:\AI_tools\china-geoecon-pulse
python -m http.server 8899 --bind 127.0.0.1 --directory public
```

浏览器访问：`http://127.0.0.1:8899/`（若需英文首屏，访问 `http://127.0.0.1:8899/?lang=en`）。

### 2. 运行数据审计与无头 Chrome CDP 回归测试

```powershell
# 1) 数据完整度与口径审计
python scripts/audit_data.py

# 2) JS 模块语法检查
Get-ChildItem -Path public/js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }

# 3) 无头浏览器全链路回归与中英双语截图（需先开启 8899 本地服务与本机 Chrome）
python scripts/test_browser_cdp.py
```

---

## 运行实测截图 | Verified Screenshots

所有截图均由 `scripts/test_browser_cdp.py` 在 `1440×900` 无头 Chrome 环境下自动捕获并核验通过（控制台 0 报错）：

| 视图 | 截图文件 |
| :--- | :--- |
| 全国总览（中文） | [`01_national_overview_mineral_editorial.png`](public/screenshots/01_national_overview_mineral_editorial.png) |
| 地标、河流与地理分界线零重叠 | [`02_dividers_rivers_zero_overlap.png`](public/screenshots/02_dividers_rivers_zero_overlap.png) |
| 广东产业与 20 年图表 | [`04_guangdong_economy_industry_editorial.png`](public/screenshots/04_guangdong_economy_industry_editorial.png) |
| 双省对比（广东 vs 黑龙江） | [`05_dual_compare_gd_vs_hlj.png`](public/screenshots/05_dual_compare_gd_vs_hlj.png) |
| 福建跨省人口流动弧线与粒子 | [`07_migration_fujian_flows.png`](public/screenshots/07_migration_fujian_flows.png) |
| National Overview (English) | [`08_english_national_overview.png`](public/screenshots/08_english_national_overview.png) |
| Guangdong Economy & Charts (English) | [`09_english_guangdong_economy.png`](public/screenshots/09_english_guangdong_economy.png) |

---

## 数据来源与客观声明 | Data Provenance & Disclaimers

- **地形高程与气候栅格**：Mapzen Terrain Tiles（经度 `72°–136°E`，纬度 `16°–55°N`，`768×512` 重采样）与 Beck et al. (2023) `0.1°` Köppen-Geiger 1991–2020 气候常年态。
- **社会经济与人口数据**：国家统计局 2024 年各省国民经济统计公报、《中国统计年鉴》(2006–2025)、财政部 2024 年地方财政决算、第七次全国人口普查（2020）及国家统计局 2025 年住户调查公报；港澳台地区分别采用香港 C&SD、澳门 DSEC 与台湾 DGBAS 独立统计口径按 2024 年均汇率折算。
- **非测绘与范围声明**：本应用用于地理与经济社会规律科普与教学对比；行政边界、高程垂直夸张（`20×–60×`）及程序化 3D 微缩模型仅作空间直觉导览，不构成法定测绘底图。不收录商业机构“幸福指数”等主观榜单。
