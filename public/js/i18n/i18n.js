import { EN_PROVINCES_PART1 } from './en-provinces-part1.js';
import { EN_PROVINCES_PART2 } from './en-provinces-part2.js';
import {
  EN_DEEP_DIVE_DATA,
  EN_LANDMARKS_DATA,
  EN_SOURCES_REGISTRY,
  EN_GEO_DIVIDER_DATA,
  EN_DIVIDER_MARKERS,
  EN_MAP_FILTERS,
  EN_RIVER_NAMES,
  EN_MIGRATION_INDUSTRIES,
  EN_MIGRATION_NOTES
} from './en-meta.js';

export const EN_PROVINCES_DATA = {
  ...EN_PROVINCES_PART1,
  ...EN_PROVINCES_PART2
};

const STORAGE_KEY = 'china_geoecon_lang';

function detectInitialLang() {
  if (typeof window !== 'undefined') {
    try {
      const qs = new URLSearchParams(window.location.search).get('lang');
      if (qs === 'en' || qs === 'zh') return qs;
      const saved = window.localStorage?.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {
      // Ignore storage access restrictions
    }
  }
  return 'zh';
}

let currentLang = detectInitialLang();

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === 'en';
}

export function setLang(nextLang) {
  const normalized = nextLang === 'en' ? 'en' : 'zh';
  if (normalized === currentLang) {
    applyDocumentLang();
    return currentLang;
  }
  currentLang = normalized;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage?.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage failure
    }
    applyDocumentLang();
    window.dispatchEvent(new CustomEvent('app-lang-change', { detail: { lang: normalized } }));
  }
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'zh' ? 'en' : 'zh');
}

const UI_STRINGS = {
  zh: {
    pageTitle: '山河与生计 — 中国地理经济与民生图景',
    pageDesc: '山河与生计：面向地理与经济初学者的沉浸式 3D 中国地理经济与民生图景探索应用。以真实地形起伏为入口，聚焦普通人与低收入劳动者的生活现实。',
    loadingTitle: '山河与生计 — 中国地理经济与民生图景',
    loadingSubtitle: '正在载入三维地形高程与民生统计档案',
    brandTitle: '山河与生计',
    brandSubtitle: '从山川走近生活',
    btnResetView: '返回全国',
    btnResetViewTitle: '重置视角返回全国总览 (快捷键: R / Esc)',
    btnSources: '数据说明',
    btnSourcesTitle: '查看权威出处与统计口径说明',
    btnContrast: '高对比度',
    btnContrastTitle: '高对比度无障碍模式',
    langToggleLabel: 'EN',
    langToggleTitle: 'Switch interface language to English',
    mapAria: '3D 中国地形交互地图',
    mapToolsAria: '地图显示设置',
    mapHelp: '拖动旋转 | 滚轮缩放 | 悬停0.8s概要 | 点击深入',
    mapLegend: '高程设色：低地 → 山地 → 高原（非植被实测）',
    toolRegionLabels: '地区标签',
    toolZoomIn: '放大地图',
    toolZoomOut: '缩小地图',
    toolExagLabel: '物理夸张 20×~60×',
    toolExagTitle: '基准 1.0 已含约 20× 物理垂直夸张（1°≈111.3km 与 0.00018/m），默认 3.0 对应 60× 视觉夸张',
    toolExagAria: '地形物理垂直夸张，滑块1.0至3.0对应20倍至60倍',
    toolLayerLabel: '地图图层',
    layerElevation: '自然地形',
    layerPopulation: '常住人口 (Human Terrain)',
    layerGdp: '经济总量 (2024)',
    layerHousing: '房价收入比',
    layerMigration: '跨省居住流向 (2020)',
    toolRivers: '河流',
    toolDividers: '地理分界线',
    toolDioramas: '微缩场景',
    hoverGdpLabel: '2024 GDP',
    hoverPopLabel: '常住人口',
    hoverDeepBadge: '深度剖析',
    hoverRegionBadge: '省级档案',
    statusFocusLabel: '聚焦：',
    statusNational: '全国总览',
    statusCoordsLabel: '坐标：',
    statusElevLabel: '采样高程：',
    statusExagTag: '高程视觉夸张 {x}× (35°N等距圆柱近似)',
    statusElevationVal: '{m} m (真实海拔)',
    compareLabel: '双省对比',
    comparePlaceholder: '选择对比省区...',
    compareExit: '退出对比',
    closePanelTitle: '返回全国总览 (Esc)',
    tabsAria: '阅读主题',
    tabNature: '自然与景观',
    tabEconomy: '经济与人口',
    tabLivelihood: '劳动与生活',
    deepBadge: '深度剖析',
    sourceModalTitle: '权威数据源、查证时间、置信度评级与口径声明',
    closeSourcesAria: '关闭数据来源说明',
    sourceTag: '[溯源]',
    deepSuffix: '（深度剖析）',
    regionSelectLabel: '探索地区（34 个省级行政区）',
    regionSelectPlaceholder: '全国总览与导读（点击地图或下拉选择）',
    nationalHeadline: '山川之间，人们怎样生活？',
    nationalLead: '沿真实三维地形起伏探索中国，在同一把客观标尺下观察自然地理、人口迁徙与普通人日常生计之间的结构性关联。',
    kpiPopVal: '14.08亿',
    kpiPopLabel: '常住总人口',
    kpiHuLabel: '胡焕庸东西比',
    kpiMedianVal: '34,707元',
    kpiMedianLabel: '人均可支配中位数',
    mapFilterTitle: '地图指标筛选',
    mapFilterNote: '联动三维地形高亮',
    mapFilterReset: '重置',
    filterMatchEmpty: '未匹配到符合条件的三维省区',
    filterMatchSummary: '筛选命中 {count} 个省区：{label}',
    filterMatchHint: '已在三维地图上同步高亮并压暗非命中地区；点击以下省区卡片可直接聚焦该地档案：',
    migSectionTitle: '全国主要跨省人口流动廊道汇总',
    migSectionIntro: '第七次全国人口普查显示我国跨省流动人口已超 <strong>1.25 亿人</strong>，本图谱共收录覆盖全国 <strong>34 个省级行政区</strong>的 <strong>{count} 条</strong>跨省人口流动廊道。',
    migColHub: '流入枢纽',
    migColSources: '主要输出源头省区',
    migColTotal: '收录廊道合计',
    migPrdHub: '珠三角（广东）',
    migYrdHub: '长三角（苏浙沪）',
    migOtherHub: '京津、川渝与西北部枢纽',
    dividerCalloutTitle: '中国三大宏观地理与经济分界线',
    dividerCalloutTip: '已同步启用三维分界线，点击切换各线解剖空间分布格局。',
    dividerSpatialDist: '空间分布对比',
    chartNoData: '暂无完整可比时间序列数据（非大陆或统计口径尚未统一）',
    chartGdpTitle: '1. 地区生产总值 (GDP) 20年长周期演进',
    chartEmpTitle: '2. 城镇失业率与私营/非私营单位平均工资对比',
    chartHouseTitle: '3. 商品住宅均价与房价收入比走势 (2005-2024)',
    chartTotalGdpLegend: 'GDP 总量 (亿元)',
    chartPerCapitaLegend: '人均 GDP (元/人)',
    chartPrivWageLegend: '私营单位年薪 (元)',
    chartNonPrivWageLegend: '非私营单位年薪 (元)',
    chartHousePriceLegend: '商品房均价 (元/㎡)',
    chartPirLegend: '房价收入比 (倍)'
  },
  en: {
    pageTitle: 'Mountains & Livelihoods — 3D China Geo-Economic Atlas',
    pageDesc: 'Zero-build 3D relief atlas of China’s 34 regions pairing real elevation terrain and 71 migration arcs with household income, housing affordability, and NBS statistical disclosures.',
    loadingTitle: 'Mountains & Livelihoods — China 3D Geo-Economic Atlas',
    loadingSubtitle: 'Loading 3D DEM terrain mesh & provincial statistical records',
    brandTitle: 'Mountains & Livelihoods',
    brandSubtitle: 'Terrain to Everyday Life',
    btnResetView: 'National View',
    btnResetViewTitle: 'Reset camera to national overview (R / Esc)',
    btnSources: 'Data Sources',
    btnSourcesTitle: 'View official statistical sources & methodology disclosures',
    btnContrast: 'High Contrast',
    btnContrastTitle: 'Toggle high-contrast accessibility mode',
    langToggleLabel: '中文',
    langToggleTitle: '切换回简体中文界面',
    mapAria: 'Interactive 3D Terrain Map of China',
    mapToolsAria: 'Map display controls',
    mapHelp: 'Drag to orbit | Scroll to zoom | Hover 0.8s for summary | Click to explore',
    mapLegend: 'Hypsometric relief: Lowlands -> Mountains -> Plateau (not vegetation)',
    toolRegionLabels: 'Region Labels',
    toolZoomIn: 'Zoom in map',
    toolZoomOut: 'Zoom out map',
    toolExagLabel: 'Relief 20×–60×',
    toolExagTitle: 'Slider 1.0 = ~20x physical vertical exaggeration; default 3.0 = 60x relief exaggeration',
    toolExagAria: 'Terrain vertical exaggeration slider from 20x to 60x',
    toolLayerLabel: 'Map Layer',
    layerElevation: 'Natural Relief',
    layerPopulation: 'Resident Population',
    layerGdp: '2024 GDP Volume',
    layerHousing: 'Home Price-to-Income',
    layerMigration: 'Inter-Provincial Migration (2020)',
    toolRivers: 'Rivers',
    toolDividers: 'Geo Dividers',
    toolDioramas: 'Dioramas',
    hoverGdpLabel: '2024 GDP',
    hoverPopLabel: 'Population',
    hoverDeepBadge: 'Deep Dive',
    hoverRegionBadge: 'Regional Profile',
    statusFocusLabel: 'Focus:',
    statusNational: 'National Overview',
    statusCoordsLabel: 'Coords:',
    statusElevLabel: 'Elevation:',
    statusExagTag: 'Vertical Exaggeration {x}× (35°N Equirectangular)',
    statusElevationVal: '{m} m (True Elev)',
    compareLabel: 'Compare',
    comparePlaceholder: 'Select 2nd region...',
    compareExit: 'Exit Compare',
    closePanelTitle: 'Return to National Overview (Esc)',
    tabsAria: 'Profile Sections',
    tabNature: 'Nature & Landmarks',
    tabEconomy: 'Economy & People',
    tabLivelihood: 'Work & Living',
    deepBadge: 'Deep Dive',
    sourceModalTitle: 'Official Sources, Verification Dates, Confidence & Scope Notes',
    closeSourcesAria: 'Close Data Sources Modal',
    sourceTag: '[Source]',
    deepSuffix: ' (Deep Dive)',
    regionSelectLabel: 'Explore Regions (34 Provincial Units)',
    regionSelectPlaceholder: 'National Overview & Guide (click map or select)',
    nationalHeadline: 'Across Peaks and Plains, How People Live',
    nationalLead: 'Explore China along real 3D elevation relief, examining how physical geography, inter-provincial migration, and household living costs interact on one verifiable scale.',
    kpiPopVal: '1.408B',
    kpiPopLabel: 'Total Population',
    kpiHuLabel: 'Hu Line Pop Split',
    kpiMedianVal: '34,707 RMB',
    kpiMedianLabel: 'Median Income/Capita',
    mapFilterTitle: 'Filter Regions on 3D Map',
    mapFilterNote: 'Syncs 3D terrain highlight',
    mapFilterReset: 'Reset',
    filterMatchEmpty: 'No regions matched this filter criterion.',
    filterMatchSummary: 'Matched {count} regions: {label}',
    filterMatchHint: 'Highlighted on the 3D terrain with non-matching regions dimmed. Click a card to inspect:',
    migSectionTitle: 'Major Inter-Provincial Migration Corridors',
    migSectionIntro: 'The 7th National Census recorded over <strong>125M inter-provincial migrants</strong>. This atlas maps <strong>{count} corridors</strong> covering all <strong>34 provincial-level regions</strong>.',
    migColHub: 'Destination Hub',
    migColSources: 'Top Origin Regions',
    migColTotal: 'Mapped Corridors',
    migPrdHub: 'Pearl River Delta (Guangdong)',
    migYrdHub: 'Yangtze Delta (JS / ZJ / SH)',
    migOtherHub: 'North, Southwest & West Hubs',
    dividerCalloutTitle: 'Three Macro Geo-Economic Dividers of China',
    dividerCalloutTip: '3D divider lines enabled. Switch tabs below to inspect spatial splits.',
    dividerSpatialDist: 'Spatial Share Contrast',
    chartNoData: 'No unified multi-year series available (separate statistical framework)',
    chartGdpTitle: '1. Regional GDP & Per-Capita Trajectory (2005-2024)',
    chartEmpTitle: '2. Unemployment Rate & Private vs. Non-Private Annual Wages',
    chartHouseTitle: '3. Residential Home Price & Price-to-Income Ratio (2005-2024)',
    chartTotalGdpLegend: 'Total GDP (100M RMB)',
    chartPerCapitaLegend: 'GDP/Capita (RMB)',
    chartPrivWageLegend: 'Private-Unit Wage (RMB)',
    chartNonPrivWageLegend: 'Non-Private Wage (RMB)',
    chartHousePriceLegend: 'Home Price (RMB/sqm)',
    chartPirLegend: 'Price-to-Income (x)'
  }
};

export function t(key, vars = null) {
  const dict = UI_STRINGS[currentLang] || UI_STRINGS.zh;
  let str = dict[key] ?? UI_STRINGS.zh[key] ?? key;
  if (vars && typeof str === 'string') {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function getProvinceShortName(zhName) {
  if (!isEn()) return zhName;
  return EN_PROVINCES_DATA[zhName]?.name || zhName;
}

export function getProvinceFullName(zhName, rawProv = null) {
  if (!isEn()) return rawProv?.fullname || zhName;
  return EN_PROVINCES_DATA[zhName]?.fullname || rawProv?.fullname || zhName;
}

export function getProvinceCapital(zhName, rawCapital) {
  if (!isEn()) return rawCapital;
  return EN_PROVINCES_DATA[zhName]?.capital || rawCapital;
}

export function getLocalizedProvince(zhName, rawProv) {
  if (!rawProv || !isEn()) return rawProv;
  const en = EN_PROVINCES_DATA[zhName];
  if (!en) return rawProv;
  return {
    ...rawProv,
    name: en.name || rawProv.name,
    fullname: en.fullname || rawProv.fullname,
    capital: en.capital || rawProv.capital,
    region: en.region || rawProv.region,
    sceneHint: en.sceneHint || rawProv.sceneHint,
    missingDataNotes: en.missingDataNotes || rawProv.missingDataNotes,
    nature: { ...rawProv.nature, ...(en.nature || {}) },
    economy: {
      ...rawProv.economy,
      ...(en.economy || {}),
      industryProfile: {
        ...(rawProv.economy?.industryProfile || {}),
        ...(en.economy?.industryProfile || {})
      }
    },
    livelihood: { ...rawProv.livelihood, ...(en.livelihood || {}) },
    demographics: { ...rawProv.demographics, ...(en.demographics || {}) },
    challenges: { ...rawProv.challenges, ...(en.challenges || {}) }
  };
}

export function getLocalizedDeepDive(zhName, rawDeep) {
  if (!rawDeep || !isEn()) return rawDeep;
  const en = EN_DEEP_DIVE_DATA[zhName];
  if (!en) return rawDeep;
  const ts = rawDeep.timeseries || {};
  return {
    ...rawDeep,
    analogies: en.analogies || rawDeep.analogies,
    timeseries: {
      ...ts,
      gdp: ts.gdp ? { ...ts.gdp, notes: en.gdpNotes || ts.gdp.notes } : ts.gdp,
      employment: ts.employment ? { ...ts.employment, notes: en.empNotes || ts.employment.notes } : ts.employment,
      housing: ts.housing ? { ...ts.housing, notes: en.housingNotes || ts.housing.notes } : ts.housing
    }
  };
}

export function getLocalizedLandmark(zhName, rawLm) {
  if (!rawLm || !isEn()) return rawLm;
  const en = EN_LANDMARKS_DATA[zhName];
  return en ? { ...rawLm, ...en } : rawLm;
}

export function getLocalizedSource(key, rawSrc) {
  if (!rawSrc || !isEn()) return rawSrc;
  const en = EN_SOURCES_REGISTRY[key];
  return en ? { ...rawSrc, ...en } : rawSrc;
}

export function getLocalizedDivider(id, rawDiv) {
  if (!rawDiv || !isEn()) return rawDiv;
  const en = EN_GEO_DIVIDER_DATA[id];
  return en ? { ...rawDiv, ...en } : rawDiv;
}

export function getLocalizedDividerMarker(id, fallback = {}) {
  if (!isEn()) return fallback;
  return EN_DIVIDER_MARKERS[id] || fallback;
}

export function getRiverLabel(zhName) {
  if (!isEn()) return zhName;
  return EN_RIVER_NAMES[zhName] || zhName;
}

export function getMapFilterLabel(key, zhFallback) {
  if (!isEn()) return zhFallback;
  return EN_MAP_FILTERS[key] || zhFallback;
}

export function getLocalizedMigrationFlow(flow) {
  if (!flow) return flow;
  if (!isEn()) return { ...flow, fromLabel: flow.from, toLabel: flow.to };
  return {
    ...flow,
    fromLabel: getProvinceShortName(flow.from),
    toLabel: getProvinceShortName(flow.to),
    primary: EN_MIGRATION_INDUSTRIES[flow.primary] || flow.primary,
    notes: EN_MIGRATION_NOTES[flow.notes] || flow.notes
  };
}

export function applyDocumentLang() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = isEn() ? 'en' : 'zh-CN';
  document.title = t('pageTitle');
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t('pageDesc'));

  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) {
    langBtn.textContent = t('langToggleLabel');
    langBtn.title = t('langToggleTitle');
    langBtn.setAttribute('aria-pressed', String(isEn()));
  }

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.title = t(key);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key));
  });
}
