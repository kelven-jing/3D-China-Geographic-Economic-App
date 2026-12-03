// panel.js - 右侧阅读专栏控制器 (Mineral Editorial POS-01, 指标反控地图筛选, 双省同屏对比)
import { PROVINCES_DATA } from '../data/provinces-data.js';
import { DEEP_DIVE_DATA } from '../data/deep-dive-data.js';
import { LANDMARKS_DATA } from '../data/landmarks-data.js';
import { MIGRATION_FLOWS } from '../data/migration-data.js';
import { HOUSING_RATIOS } from '../map/columns.js';
import { ChartRenderer } from './charts.js';
import { PictogramRenderer } from './pictograms.js';
import {
  isEn,
  t,
  getLocalizedProvince,
  getLocalizedDeepDive,
  getLocalizedLandmark,
  getLocalizedDivider,
  getLocalizedMigrationFlow,
  getProvinceShortName,
  getProvinceFullName,
  getMapFilterLabel
} from '../i18n/i18n.js';

const KOPPEN_EN_NAMES = {
  Af: 'Tropical Rainforest', Am: 'Tropical Monsoon', Aw: 'Tropical Savanna',
  BWh: 'Hot Desert', BWk: 'Cold Desert', BSh: 'Hot Semi-Arid', BSk: 'Cold Semi-Arid',
  Cfa: 'Humid Subtropical', Cfb: 'Oceanic Temperate', Cwa: 'Monsoon Subtropical', Cwb: 'Subtropical Highland',
  Dfa: 'Hot-Summer Continental', Dfb: 'Warm-Summer Continental',
  Dwa: 'Monsoon Hot-Summer Continental', Dwb: 'Monsoon Warm-Summer Continental', Dwc: 'Subarctic Monsoon',
  ET: 'Alpine Tundra', EF: 'Ice Cap'
};

const PROVINCE_INDEX_MAP = {
  '海南': 0, '台湾': 1, '广西': 2, '福建': 3, '云南': 4,
  '贵州': 5, '江西': 6, '湖南': 7, '浙江': 8, '上海': 9,
  '重庆': 10, '湖北': 11, '四川': 12, '安徽': 13, '江苏': 14,
  '河南': 15, '西藏': 16, '山东': 17, '青海': 18, '宁夏': 19,
  '陕西': 20, '天津': 21, '山西': 22, '北京': 23, '甘肃': 24,
  '河北': 25, '辽宁': 26, '吉林': 27, '新疆': 28, '内蒙古': 29,
  '黑龙江': 30, '澳门': 31, '香港': 32, '广东': 33
};

const DEEP_DIVE_PROVINCES = ['广东', '四川', '黑龙江', '贵州', '新疆', '上海', '河南', '西藏'];

const MAP_FILTERS = [
  {
    key: 'fiscal_low',
    label: '财政自给率 < 40%',
    predicate: (_name, p) => (p.economy?.fiscalAutonomy ?? 100) < 40
  },
  {
    key: 'aging_deep',
    label: '深度老龄化 (60+ >= 22%)',
    predicate: (_name, p) => (p.demographics?.agingRate60 ?? 0) >= 22
  },
  {
    key: 'inflow_hub',
    label: '人口净流入核心区',
    predicate: (_name, p) => (p.demographics?.migrationStatus || '').includes('净流入') || (p.demographics?.popChange10y ?? 0) >= 12
  },
  {
    key: 'housing_high',
    label: '高房价负担 (比 >= 14)',
    predicate: (name, _p) => (HOUSING_RATIOS[name] ?? 0) >= 14
  }
];

let reliefData = null;
let climateData = null;

async function loadNatureAssets() {
  if (!reliefData) {
    try {
      const res = await fetch('./assets/data/relief-summary.json');
      if (res.ok) reliefData = await res.json();
    } catch (e) {
      console.warn('[Panel] Failed to load relief-summary.json:', e);
    }
  }
  if (!climateData) {
    try {
      const res = await fetch('./assets/data/climate.json');
      if (res.ok) climateData = await res.json();
    } catch (e) {
      console.warn('[Panel] Failed to load climate.json:', e);
    }
  }
}
loadNatureAssets();

// ============================================================================
// 1. 地理分界线权威宏观对比数据
// ============================================================================
const GEO_DIVIDER_DATA = {
  huLine: {
    id: 'huLine',
    name: '胡焕庸线（黑河至腾冲线）',
    shortName: '胡焕庸线',
    subtitle: '黑龙江黑河（瑷珲）至云南腾冲，对应 400mm 等降水量线',
    segALabel: '东南半壁（43.8% 国土面积）',
    segBLabel: '西北半壁（56.2% 国土面积）',
    segAPercent: 94.2,
    segBPercent: 5.8,
    stats: [
      { label: '常住总人口分布', val: '94.2% : 5.8%', desc: '东南约 13.3 亿人，西北约 0.8 亿人' },
      { label: '经济总量 (GDP) 份额', val: '95.7% : 4.3%', desc: '东南贡献全国 95% 以上经济产出' },
      { label: '人口密度落差', val: '>300 vs <15 人/km²', desc: '东西平均人口密度悬殊逾 20 倍' },
      { label: '水热承载分水岭', val: '400mm 等降水线', desc: '季风农耕平原区与荒漠高原绿洲分界' }
    ],
    insight: '自 1935 年划定以来，胡焕庸线历经近百年仍保持高度稳态。东南半壁依托季风平原承载全国绝大多数制造业与城镇人口；西北半壁则承担国家生态安全屏障与清洁能源基地角色。'
  },
  qinlingLine: {
    id: 'qinlingLine',
    name: '秦岭—淮河线（南北分水岭）',
    shortName: '秦岭—淮河线',
    subtitle: '秦岭山脉至淮河干流，1 月 0℃ 等温线与 800mm 降水线',
    segALabel: '南方地区（秦淮以南）',
    segBLabel: '北方地区（秦淮以北）',
    segAPercent: 65.2,
    segBPercent: 34.8,
    stats: [
      { label: '经济总量 (GDP) 份额', val: '65.2% : 34.8%', desc: '南部沿海与长江流域制造贸易集聚' },
      { label: '冬季集中供暖边界', val: '无集中 vs 集中供暖', desc: '北方普遍集中供暖，南方多靠分户取暖' },
      { label: '耕作熟制与主粮', val: '水田水稻 vs 旱地小麦', desc: '南水田一年两至三熟，北旱地两年三熟' },
      { label: '产业结构分工', val: '外贸轻工 vs 能源重化', desc: '南民营机电外贸，北能源粮食底座' }
    ],
    insight: '秦岭—淮河线分隔暖温带与亚热带、半湿润与湿润区，直接塑造了南北冬季取暖成本、水资源南丰北枯配置（南水北调）以及农业与建筑保温差异。'
  },
  staircase: {
    id: 'staircase',
    name: '地势三大阶梯界线',
    shortName: '地势三大阶梯',
    subtitle: '青藏高原 (>4000m) 至高原盆地 (1000–2000m) 至平原丘陵 (<500m)',
    segALabel: '第三阶梯 (<500m)',
    segBLabel: '第二阶梯 (1000–2000m)',
    segCLabel: '第一阶梯 (>4000m)',
    segAPercent: 71.5,
    segBPercent: 28.0,
    stats: [
      { label: '经济总量分布比', val: '71.5% : 28% : 0.5%', desc: '东部港口制造、中部能源腹地与高原生态区' },
      { label: '常住人口分布比', val: '66% : 33% : <1%', desc: '人口随海拔梯级抬升呈陡峭递减' },
      { label: '阶梯过渡水能储备', val: '占全国逾 80%', desc: '金沙江、三峡与黄河上游梯级水电走廊' },
      { label: '国土面积占比', val: '29% : 45% : 26%', desc: '第一阶梯青藏高原面积占全国四分之一以上' }
    ],
    insight: '西高东低的三级阶梯使太平洋暖湿水汽得以深入内陆，大河东流入海。阶梯过渡带巨大海拔落差孕育丰富水能，构成“西电东送”能源通道的物理基础。'
  }
};

// ============================================================================
// 2. 产业结构解析辅助函数 (POS-01 Open Paper & Callout Strip)
// ============================================================================
function splitTitleBody(item, fallbackTitle) {
  if (!item) return { title: fallbackTitle, desc: '' };
  if (typeof item === 'object') {
    return {
      title: item.title || item.name || item.rank || fallbackTitle,
      desc: item.text || item.desc || item.metric || ''
    };
  }
  const colonIdx = item.indexOf('：');
  const asciiColonIdx = item.indexOf(':');
  const splitIdx = colonIdx !== -1 ? colonIdx : asciiColonIdx;
  if (splitIdx !== -1 && splitIdx < 56) {
    return {
      title: item.slice(0, splitIdx).trim(),
      desc: item.slice(splitIdx + 1).trim()
    };
  }
  return { title: fallbackTitle, desc: item.trim() };
}

function renderStrengthItem(item) {
  if (!item) return '';
  const { title, desc } = splitTitleBody(item, isEn() ? 'Core Strength' : '支撑优势');
  return `
    <div class="strength-item">
      <div class="strength-item-header">
        <span class="editorial-square-marker" aria-hidden="true"></span>
        <span class="strength-item-title">${title}</span>
      </div>
      ${desc ? `<div class="strength-item-desc">${desc}</div>` : ''}
    </div>
  `;
}

function renderContradictionItem(item) {
  if (!item) return '';
  const { title, desc } = splitTitleBody(item, isEn() ? 'Structural Constraint' : '结构性制约');
  return `
    <div class="contradiction-item">
      <div class="contradiction-item-title">${title}</div>
      ${desc ? `<div class="contradiction-item-desc">${desc}</div>` : ''}
    </div>
  `;
}

function renderPrimaryPillarsTable(pillars) {
  if (!pillars || pillars.length === 0) return '';
  const en = isEn();
  const rowsHtml = pillars.map(p => {
    const { title, desc } = splitTitleBody(p, en ? 'Leading Sector' : '主导产业');
    return `
      <tr>
        <td class="key-col">${title}</td>
        <td>${desc || (en ? 'Core regional manufacturing and above-scale cluster' : '地方实体制造与规上工业支撑集群')}</td>
      </tr>
    `;
  }).join('');

  return `
    <table class="editorial-table">
      <thead>
        <tr>
          <th>${en ? 'Core Industry Cluster' : '主导产业集群'}</th>
          <th>${en ? 'Scale & National Standing' : '规模与全国地位'}</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
  `;
}

function resolveIndustryProfile(p, deep, lp = p) {
  const e = lp.economy || {};
  const custom = e.industryProfile || lp.industryProfile || deep?.industryProfile;
  if (custom && Array.isArray(custom.coreStrengths) && custom.coreStrengths.length > 0 &&
      Array.isArray(custom.structuralContradictions) && custom.structuralContradictions.length > 0) {
    return custom;
  }

  const d = lp.demographics || {};
  const c = lp.challenges || {};
  const en = isEn();
  const pillars = e.pillars || (en ? ['Advanced Manufacturing', 'Modern Services'] : ['先进制造', '现代服务']);
  return {
    primaryPillars: (custom?.primaryPillars && custom.primaryPillars.length > 0)
      ? custom.primaryPillars
      : pillars.map(pill => en ? `${pill}: Regional industrial and employment pillar` : `${pill}：地方核心实体制造与主导产业集群`),
    coreStrengths: en ? [
      `Economic Scale & Mix: 2024 GDP ${e.gdp2024 ? `${(e.gdp2024 / 10).toLocaleString()}B RMB` : 'steady'} (Rank #${e.gdpRank || '-'}), sector mix ${(e.structure || [0, 0, 0]).join(':')}.`,
      `Anchor Clusters: Driven by ${pillars.slice(0, 3).join(', ')} for industrial value-added and local jobs.`,
      `Productivity: GDP per capita stands at ${e.gdpPerCapita2024 ? `${e.gdpPerCapita2024.toLocaleString()} RMB` : 'regional median'}.`
    ] : [
      `经济规模与产业构成：2024 年地区生产总值 ${e.gdp2024 ? `${e.gdp2024.toLocaleString()} 亿元` : '稳健体量'}，居全国第 ${e.gdpRank || '-'} 位，三次产业结构比为 ${(e.structure || [0, 0, 0]).join(':')}。`,
      `主导集群底座：重点依托 ${pillars.slice(0, 3).join('、')} 形成区域工业增加值与就业吸纳基本盘。`,
      `全员产出效率：人均 GDP 为 ${e.gdpPerCapita2024 ? `${e.gdpPerCapita2024.toLocaleString()} 元/人` : '区域中等水平'}。`
    ],
    structuralContradictions: en ? [
      `Fiscal Self-Sufficiency: Own-source budget covers ~${e.fiscalAutonomy ?? '-'}%, ${(e.fiscalAutonomy ?? 50) < 40 ? 'relying heavily on central transfers' : 'requiring steady debt and capex discipline'}.`,
      `Demographic & Labor Shift: Age 60+ share at ${d.agingRate60 ?? '-'}%, 10-yr pop change ${(d.popChange10y > 0 ? '+' : '') + (d.popChange10y ?? 0)}%, ${c.description || 'balancing industrial upgrading and workforce shifts'}.`
    ] : [
      `财政自给与支出刚性：地方财政自给率约为 ${e.fiscalAutonomy ?? '-'}%，${(e.fiscalAutonomy ?? 50) < 40 ? '较依赖中央转移支付平衡经常性民生支出' : '需统筹债务化解与基础设施运维支出'}。`,
      `人口老龄化与劳动力变动：60 岁及以上人口占比 ${d.agingRate60 ?? '-'}%，近十年常住人口变化 ${(d.popChange10y > 0 ? '+' : '') + (d.popChange10y ?? 0)}%，${c.description || '面临产业转型与劳动力结构调整考验'}。`
    ]
  };
}

function getLatestValidValue(arr) {
  if (!Array.isArray(arr)) return null;
  for (let i = arr.length - 1; i >= 0; i--) {
    const v = arr[i];
    if (v !== null && v !== undefined && typeof v === 'number' && Number.isFinite(v)) {
      return v;
    }
  }
  return null;
}

export class PanelManager {
  constructor(cameraController) {
    this.camera = cameraController;
    this.panelElement = document.getElementById('detail-panel');
    this.currentProvince = null;
    this.compareProvince = null;
    this.activeFilterKey = null;
    this.activeTab = 'tab-nature';

    this.initTabs();
    this.initCompareControls();
    this.initGeoDividerCallout();
    this.renderNationalOverview();

    if (typeof window !== 'undefined') {
      window.addEventListener('app-lang-change', () => this.refreshLanguage());
    }
  }

  refreshLanguage() {
    this.initTabs();
    const prevFilter = this.activeFilterKey;
    this.renderNationalOverview();
    if (prevFilter) {
      this.activeFilterKey = null;
      const btn = this.panelElement?.querySelector(`.map-filter-btn[data-filter="${prevFilter}"]`);
      if (btn) btn.click();
    }
    if (window.appInstance?.populateRegionSelect) {
      window.appInstance.populateRegionSelect();
    }

    if (this.currentProvince && this.compareProvince) {
      const pA = PROVINCES_DATA[this.currentProvince];
      const pB = PROVINCES_DATA[this.compareProvince];
      if (pA && pB) {
        this.populateCompareSelect(this.currentProvince);
        this.renderProvinceHeader(pA, pB);
        this.renderCompareView(pA, pB);
      }
    } else if (this.currentProvince) {
      const p = PROVINCES_DATA[this.currentProvince];
      if (p) {
        this.populateCompareSelect(this.currentProvince);
        this.renderProvinceHeader(p, null);
        this.renderActiveTab();
      }
    }

    if (this.calloutElement && !this.calloutElement.classList.contains('hidden')) {
      this.showDividerCallout(this.activeDividerKey || 'huLine', null, this.dividerCalloutPinned);
    }
  }

  initTabs() {
    if (!this.panelElement) return;

    const tabsNav = this.panelElement.querySelector('.panel-tabs');
    if (tabsNav) {
      tabsNav.setAttribute('role', 'tablist');
      tabsNav.setAttribute('aria-label', t('tabsAria'));
      tabsNav.innerHTML = `
        <button class="panel-tab-btn ${this.activeTab === 'tab-nature' ? 'active' : ''}" data-tab="tab-nature" role="tab" aria-pressed="${this.activeTab === 'tab-nature'}">${t('tabNature')}</button>
        <button class="panel-tab-btn ${this.activeTab === 'tab-economy' ? 'active' : ''}" data-tab="tab-economy" role="tab" aria-pressed="${this.activeTab === 'tab-economy'}">${t('tabEconomy')}</button>
        <button class="panel-tab-btn ${this.activeTab === 'tab-livelihood' ? 'active' : ''}" data-tab="tab-livelihood" role="tab" aria-pressed="${this.activeTab === 'tab-livelihood'}">${t('tabLivelihood')}</button>
      `;
    }

    this.panelElement.querySelectorAll('.panel-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.compareProvince) {
          this.exitCompareMode(false);
        }
        this.panelElement.querySelectorAll('.panel-tab-btn').forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        this.activeTab = btn.dataset.tab;
        this.renderActiveTab();
      });
    });

    const closeBtn = document.getElementById('close-panel-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (window.appInstance?.resetToNationalView) {
          window.appInstance.resetToNationalView();
        } else {
          this.close();
        }
      });
    }
  }

  initCompareControls() {
    const compareSelect = document.getElementById('compare-province-select');
    const exitBtn = document.getElementById('btn-exit-compare');

    if (compareSelect) {
      compareSelect.addEventListener('change', e => {
        const target = e.target.value;
        if (!target) {
          this.exitCompareMode(true);
        } else if (this.currentProvince && target !== this.currentProvince) {
          this.enterCompareMode(this.currentProvince, target);
        }
      });
    }

    if (exitBtn) {
      exitBtn.addEventListener('click', () => this.exitCompareMode(true));
    }
  }

  populateCompareSelect(primaryName) {
    const compareSelect = document.getElementById('compare-province-select');
    if (!compareSelect) return;
    const names = Object.keys(PROVINCES_DATA).filter(n => n !== primaryName);
    compareSelect.innerHTML = `
      <option value="">${t('comparePlaceholder')}</option>
      ${names.map(n => `<option value="${n}">${getProvinceFullName(n, PROVINCES_DATA[n])}</option>`).join('')}
    `;
    compareSelect.value = this.compareProvince && this.compareProvince !== primaryName ? this.compareProvince : '';
  }

  open(provinceName) {
    const data = PROVINCES_DATA[provinceName];
    if (!data) return;

    this.currentProvince = provinceName;
    this.compareProvince = null;
    this.panelElement.classList.add('open');

    const sel = document.getElementById('region-select');
    if (sel) sel.value = provinceName;

    this.populateCompareSelect(provinceName);
    const exitBtn = document.getElementById('btn-exit-compare');
    if (exitBtn) exitBtn.hidden = true;

    const tabsNav = this.panelElement.querySelector('.panel-tabs');
    if (tabsNav) tabsNav.hidden = false;

    if (window.appInstance?.setCompareProvinces) {
      window.appInstance.setCompareProvinces(provinceName, null);
    }

    window.dispatchEvent(new CustomEvent('province-selected', { detail: { name: provinceName } }));

    this.renderProvinceHeader(data);

    this.panelElement.querySelectorAll('.panel-tab-btn').forEach(btn => {
      const isActive = btn.dataset.tab === this.activeTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    this.renderActiveTab();
  }

  renderProvinceHeader(data, compareData = null) {
    const titleEl = document.getElementById('panel-province-name');
    const metaEl = document.getElementById('panel-province-meta');
    const badgesEl = document.getElementById('panel-province-badges');
    const en = isEn();
    const lp = getLocalizedProvince(data.name, data);

    if (compareData) {
      const lpB = getLocalizedProvince(compareData.name, compareData);
      if (titleEl) titleEl.textContent = en ? `${lp.name} vs. ${lpB.name}` : `${lp.name} 与 ${lpB.name}`;
      if (metaEl) {
        metaEl.innerHTML = en ? `
          <span>Primary: ${lp.fullname}</span>
          <span class="meta-pipe">|</span>
          <span>Compare: ${lpB.fullname}</span>
        ` : `
          <span>主省区：${lp.fullname}</span>
          <span class="meta-pipe">|</span>
          <span>对比省区：${lpB.fullname}</span>
        `;
      }
      if (badgesEl) {
        badgesEl.innerHTML = `<span class="editorial-inline-tag">${en ? 'Dual Compare' : '双省对照'}</span>`;
      }
      return;
    }

    if (titleEl) titleEl.textContent = lp.fullname || lp.name;
    if (metaEl) {
      metaEl.innerHTML = en ? `
        <span><span class="meta-key">Seat</span> ${lp.capital}</span>
        <span class="meta-pipe">|</span>
        <span><span class="meta-key">Region</span> ${lp.region}</span>
        <span class="meta-pipe">|</span>
        <span><span class="meta-key">Code</span> ${lp.code || 'PRC'}</span>
      ` : `
        <span><span class="meta-key">首府</span> ${lp.capital}</span>
        <span class="meta-pipe">|</span>
        <span><span class="meta-key">区划</span> ${lp.region}</span>
        <span class="meta-pipe">|</span>
        <span><span class="meta-key">代码</span> ${lp.code || 'PRC'}</span>
      `;
    }

    if (badgesEl) {
      let badgesHtml = '';
      if (lp.isDeep) {
        badgesHtml += `<span class="editorial-inline-tag ochre">${en ? 'Deep Dive (20-Yr Series)' : '深度剖析区（含 20 年时序）'}</span>`;
      }
      if (lp.special && !en) {
        badgesHtml += `<span class="editorial-inline-tag">${lp.special}</span>`;
      }
      badgesEl.innerHTML = badgesHtml;
    }
  }

  enterCompareMode(provA, provB) {
    const dataA = PROVINCES_DATA[provA];
    const dataB = PROVINCES_DATA[provB];
    if (!dataA || !dataB) return;

    this.currentProvince = provA;
    this.compareProvince = provB;
    this.panelElement.classList.add('open');

    const compareSelect = document.getElementById('compare-province-select');
    if (compareSelect) compareSelect.value = provB;

    const exitBtn = document.getElementById('btn-exit-compare');
    if (exitBtn) exitBtn.hidden = false;

    const tabsNav = this.panelElement.querySelector('.panel-tabs');
    if (tabsNav) tabsNav.hidden = true;

    this.renderProvinceHeader(dataA, dataB);

    if (window.appInstance?.setCompareProvinces) {
      window.appInstance.setCompareProvinces(provA, provB);
    }

    this.renderCompareView(dataA, dataB);
  }

  exitCompareMode(rerenderSingle = true) {
    this.compareProvince = null;
    const compareSelect = document.getElementById('compare-province-select');
    if (compareSelect) compareSelect.value = '';

    const exitBtn = document.getElementById('btn-exit-compare');
    if (exitBtn) exitBtn.hidden = true;

    const tabsNav = this.panelElement.querySelector('.panel-tabs');
    if (tabsNav) tabsNav.hidden = false;

    if (this.currentProvince) {
      const dataA = PROVINCES_DATA[this.currentProvince];
      if (dataA) this.renderProvinceHeader(dataA, null);
      if (window.appInstance?.setCompareProvinces) {
        window.appInstance.setCompareProvinces(this.currentProvince, null);
      }
      if (rerenderSingle) {
        this.renderActiveTab();
      }
    }
  }

  renderCompareView(pA, pB) {
    const body = document.getElementById('panel-tab-content');
    if (!body) return;

    const en = isEn();
    const lpA = getLocalizedProvince(pA.name, pA);
    const lpB = getLocalizedProvince(pB.name, pB);

    const deepA = DEEP_DIVE_DATA[pA.name];
    const deepB = DEEP_DIVE_DATA[pB.name];

    const eA = lpA.economy || {};
    const eB = lpB.economy || {};
    const dA = lpA.demographics || {};
    const dB = lpB.demographics || {};
    const lA = lpA.livelihood || {};
    const lB = lpB.livelihood || {};

    const ratioA = HOUSING_RATIOS[pA.name];
    const ratioB = HOUSING_RATIOS[pB.name];

    const privWageA = getLatestValidValue(deepA?.timeseries?.employment?.avgWagePrivate);
    const privWageB = getLatestValidValue(deepB?.timeseries?.employment?.avgWagePrivate);
    const nonPrivWageA = getLatestValidValue(deepA?.timeseries?.employment?.avgWageNonPrivate);
    const nonPrivWageB = getLatestValidValue(deepB?.timeseries?.employment?.avgWageNonPrivate);

    const fmtMigrant = (l) => l.migrantWorkerAvg
      ? (en ? `¥${l.migrantWorkerAvg.toLocaleString()}/mo` : `¥${l.migrantWorkerAvg.toLocaleString()} 元/月`)
      : (l.minimumWageMonthly || (en ? 'N/A' : '未单列'));
    const migrantA = fmtMigrant(lA);
    const migrantB = fmtMigrant(lB);

    const rows = [
      {
        label: en ? '2024 GDP' : '2024 GDP 总量',
        valA: eA.gdp2024 ? (en ? `${(eA.gdp2024 / 10).toLocaleString(undefined, { maximumFractionDigits: 1 })}B RMB<span class="table-sub-note">Rank #${eA.gdpRank || '-'}</span>` : `${eA.gdp2024.toLocaleString()} 亿元<span class="table-sub-note">全国第 ${eA.gdpRank || '-'} 位</span>`) : '-',
        valB: eB.gdp2024 ? (en ? `${(eB.gdp2024 / 10).toLocaleString(undefined, { maximumFractionDigits: 1 })}B RMB<span class="table-sub-note">Rank #${eB.gdpRank || '-'}</span>` : `${eB.gdp2024.toLocaleString()} 亿元<span class="table-sub-note">全国第 ${eB.gdpRank || '-'} 位</span>`) : '-'
      },
      {
        label: en ? 'GDP / Capita' : '人均 GDP',
        valA: eA.gdpPerCapita2024 ? `${eA.gdpPerCapita2024.toLocaleString()} ${en ? 'RMB' : '元/人'}` : '-',
        valB: eB.gdpPerCapita2024 ? `${eB.gdpPerCapita2024.toLocaleString()} ${en ? 'RMB' : '元/人'}` : '-'
      },
      {
        label: en ? 'Fiscal Autonomy' : '地方财政自给率',
        valA: eA.fiscalAutonomy != null ? `${eA.fiscalAutonomy}%` : '-',
        valB: eB.fiscalAutonomy != null ? `${eB.fiscalAutonomy}%` : '-',
        clsA: (eA.fiscalAutonomy ?? 50) < 40 ? 'tone-ochre' : 'tone-teal',
        clsB: (eB.fiscalAutonomy ?? 50) < 40 ? 'tone-ochre' : 'tone-teal'
      },
      {
        label: en ? 'Sector Mix' : '三次产业结构比',
        valA: (eA.structure || [0, 0, 0]).join(' : ') + '%',
        valB: (eB.structure || [0, 0, 0]).join(' : ') + '%'
      },
      {
        label: en ? 'Population' : '常住总人口',
        valA: dA.population2024 ? (en ? `${(dA.population2024 / 100).toFixed(2)}M` : `${dA.population2024.toLocaleString()} 万人`) : '-',
        valB: dB.population2024 ? (en ? `${(dB.population2024 / 100).toFixed(2)}M` : `${dB.population2024.toLocaleString()} 万人`) : '-'
      },
      {
        label: en ? 'Age 60+ Share' : '60+ 老龄化率',
        valA: dA.agingRate60 != null ? `${dA.agingRate60}%` : '-',
        valB: dB.agingRate60 != null ? `${dB.agingRate60}%` : '-',
        clsA: (dA.agingRate60 ?? 0) >= 22 ? 'tone-ochre' : '',
        clsB: (dB.agingRate60 ?? 0) >= 22 ? 'tone-ochre' : ''
      },
      {
        label: en ? 'Price-to-Income' : '房价收入比',
        valA: ratioA != null ? `${ratioA}${en ? 'x' : ' 倍'}` : '-',
        valB: ratioB != null ? `${ratioB}${en ? 'x' : ' 倍'}` : '-',
        clsA: (ratioA ?? 0) >= 14 ? 'tone-ochre' : '',
        clsB: (ratioB ?? 0) >= 14 ? 'tone-ochre' : ''
      },
      {
        label: en ? 'Private Avg Wage' : '私营单位年均工资',
        valA: privWageA ? `¥${privWageA.toLocaleString()}${en ? '/yr' : ' 元/年'}` : (en ? 'Basic coverage' : '非20年深度序列区'),
        valB: privWageB ? `¥${privWageB.toLocaleString()}${en ? '/yr' : ' 元/年'}` : (en ? 'Basic coverage' : '非20年深度序列区')
      },
      {
        label: en ? 'Non-Private Wage' : '非私营单位年均工资',
        valA: nonPrivWageA ? `¥${nonPrivWageA.toLocaleString()}${en ? '/yr' : ' 元/年'}` : (en ? 'Basic coverage' : '非20年深度序列区'),
        valB: nonPrivWageB ? `¥${nonPrivWageB.toLocaleString()}${en ? '/yr' : ' 元/年'}` : (en ? 'Basic coverage' : '非20年深度序列区')
      },
      {
        label: en ? 'Migrant / Min Wage' : '务工/最低月薪基线',
        valA: migrantA,
        valB: migrantB
      }
    ];

    const indA = resolveIndustryProfile(pA, deepA, lpA);
    const indB = resolveIndustryProfile(pB, deepB, lpB);

    body.innerHTML = `
      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? `Side-by-Side Comparison (${lpA.name} vs. ${lpB.name})` : `核心指标同屏对照（${lpA.name} vs ${lpB.name}）`}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_2024_COMM">${t('sourceTag')}</button>
        </div>

        <table class="editorial-table">
          <thead>
            <tr>
              <th>${en ? 'Indicator' : '核心指标'}</th>
              <th>${lpA.name}</th>
              <th>${lpB.name}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td class="key-col">${r.label}</td>
                <td class="${r.clsA || ''}">${r.valA}</td>
                <td class="${r.clsB || ''}">${r.valB}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Core Industrial Pillars & Advantages' : '核心产业支柱与排位优势对照'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="MIIT_NBS_2024">${t('sourceTag')}</button>
        </div>
        <div class="editorial-subhead">${lpA.name} ${en ? 'Strengths' : '核心优势'}</div>
        <div class="strength-list">
          ${(indA.coreStrengths || []).slice(0, 2).map(renderStrengthItem).join('')}
        </div>
        <div class="editorial-subhead">${lpB.name} ${en ? 'Strengths' : '核心优势'}</div>
        <div class="strength-list">
          ${(indB.coreStrengths || []).slice(0, 2).map(renderStrengthItem).join('')}
        </div>
      </section>

      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Structural Contradictions & Constraints' : '深层结构矛盾与发展制约对照'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="MOF_FISCAL_2024">${t('sourceTag')}</button>
        </div>
        <div class="editorial-subhead">${lpA.name} ${en ? 'Constraints' : '结构制约'}</div>
        <div class="contradiction-callout-strip">
          ${(indA.structuralContradictions || []).slice(0, 2).map(renderContradictionItem).join('')}
        </div>
        <div class="editorial-subhead">${lpB.name} ${en ? 'Constraints' : '结构制约'}</div>
        <div class="contradiction-callout-strip">
          ${(indB.structuralContradictions || []).slice(0, 2).map(renderContradictionItem).join('')}
        </div>
      </section>

      <section class="editorial-section">
        <div class="filter-btn-group">
          <button type="button" id="btn-swap-compare" class="editorial-action-btn">${en ? 'Swap Regions' : '主副省区对调'}</button>
          <button type="button" id="btn-exit-compare-bottom" class="editorial-ghost-btn">${en ? 'Back to Single Profile' : '退出对比返回单省档案'}</button>
        </div>
      </section>
    `;

    const swapBtn = body.querySelector('#btn-swap-compare');
    if (swapBtn) {
      swapBtn.addEventListener('click', () => {
        this.enterCompareMode(pB.name, pA.name);
      });
    }

    const bottomExitBtn = body.querySelector('#btn-exit-compare-bottom');
    if (bottomExitBtn) {
      bottomExitBtn.addEventListener('click', () => this.exitCompareMode(true));
    }
  }

  close() {
    this.panelElement.classList.remove('open');
    this.currentProvince = null;
    this.compareProvince = null;

    const sel = document.getElementById('region-select');
    if (sel) sel.value = '';

    const compareSelect = document.getElementById('compare-province-select');
    if (compareSelect) compareSelect.value = '';

    const exitBtn = document.getElementById('btn-exit-compare');
    if (exitBtn) exitBtn.hidden = true;

    const tabsNav = this.panelElement.querySelector('.panel-tabs');
    if (tabsNav) tabsNav.hidden = false;

    if (window.appInstance?.setCompareProvinces) {
      window.appInstance.setCompareProvinces(null, null);
    }

    window.dispatchEvent(new CustomEvent('province-selected', { detail: { name: null } }));

    if (this.camera) {
      this.camera.resetToNationalView();
    }
  }

  // ==========================================================================
  // 3. 地理分界线悬浮呼出与专栏聚焦
  // ============================================================================
  initGeoDividerCallout() {
    let callout = document.getElementById('geo-divider-callout');
    if (!callout) {
      callout = document.createElement('div');
      callout.id = 'geo-divider-callout';
      callout.className = 'geo-divider-callout hidden';
      callout.setAttribute('role', 'dialog');
      callout.setAttribute('aria-label', '地理分界线人口与经济透视');
      callout.innerHTML = `
        <div class="geo-divider-callout-header">
          <div>
            <div class="geo-divider-callout-title" id="gdc-title">胡焕庸线（黑河至腾冲线）</div>
            <div class="geo-divider-callout-sub" id="gdc-sub">黑龙江黑河（瑷珲）至云南腾冲</div>
          </div>
          <button type="button" class="geo-divider-close-btn" id="gdc-close" title="关闭 (Esc)" aria-label="关闭分界线概要">×</button>
        </div>
        <div class="geo-divider-ratio-bar" id="gdc-bar">
          <div class="geo-divider-ratio-seg-a" id="gdc-seg-a"></div>
          <div class="geo-divider-ratio-seg-b" id="gdc-seg-b"></div>
          <div class="geo-divider-ratio-seg-c" id="gdc-seg-c"></div>
        </div>
        <div class="geo-divider-stats-grid" id="gdc-grid"></div>
        <div class="geo-divider-callout-insight" id="gdc-insight"></div>
        <div class="geo-divider-callout-footer">
          <button type="button" class="geo-divider-drawer-btn" id="gdc-drawer-btn">展开专栏深度剖析</button>
        </div>
      `;
      document.body.appendChild(callout);

      callout.querySelector('#gdc-close').addEventListener('click', () => {
        this.hideDividerCallout(true);
      });

      callout.querySelector('#gdc-drawer-btn').addEventListener('click', () => {
        if (this.activeDividerKey) {
          this.showDividerDrawer(this.activeDividerKey);
        }
      });
    }

    this.calloutElement = callout;
    this.dividerCalloutPinned = false;
    this.activeDividerKey = 'huLine';
    this.initDividerEventListeners();
  }

  initDividerEventListeners() {
    window.addEventListener('geo-divider-hover', e => {
      const key = e.detail?.id || e.detail?.lineKey || e.detail?.key || e.detail;
      this.showDividerCallout(key, e.detail?.position, false);
    });

    window.addEventListener('geo-divider-leave', () => {
      this.hideDividerCallout(false);
    });

    window.addEventListener('geo-divider-click', e => {
      const key = e.detail?.id || e.detail?.lineKey || e.detail?.key || e.detail;
      this.showDividerCallout(key, e.detail?.position, true);
      this.showDividerDrawer(key);
    });

    window.addEventListener('geo-divider-select', e => {
      const key = e.detail?.id || e.detail?.lineKey || e.detail?.key || e.detail;
      this.showDividerDrawer(key);
    });

    document.addEventListener('click', e => {
      const badge = e.target.closest('.divider-badge, .divider-line-tag, .map-divider-tag');
      if (!badge) return;
      if (badge.classList.contains('hu-badge') || badge.classList.contains('hu-line-tag') || badge.textContent.includes('胡焕庸')) {
        this.showDividerCallout('huLine', null, true);
        this.showDividerDrawer('huLine');
      } else if (badge.classList.contains('qh-line-tag') || badge.textContent.includes('秦岭') || badge.textContent.includes('淮河')) {
        this.showDividerCallout('qinlingLine', null, true);
        this.showDividerDrawer('qinlingLine');
      } else if (badge.classList.contains('step-tag') || badge.textContent.includes('阶梯')) {
        this.showDividerCallout('staircase', null, true);
        this.showDividerDrawer('staircase');
      }
    });

    document.addEventListener('mouseover', e => {
      const badge = e.target.closest('.divider-badge, .divider-line-tag, .map-divider-tag');
      if (!badge) return;
      if (badge.classList.contains('hu-badge') || badge.classList.contains('hu-line-tag') || badge.textContent.includes('胡焕庸')) {
        this.showDividerCallout('huLine', null, false);
      } else if (badge.classList.contains('qh-line-tag') || badge.textContent.includes('秦岭') || badge.textContent.includes('淮河')) {
        this.showDividerCallout('qinlingLine', null, false);
      } else if (badge.classList.contains('step-tag') || badge.textContent.includes('阶梯')) {
        this.showDividerCallout('staircase', null, false);
      }
    });

    window.panelManager = this;
    window.showGeoDividerToast = (key, coords) => this.showDividerCallout(key, coords, true);
    window.showGeoDividerSummary = key => this.showDividerDrawer(key);
    window.hideGeoDividerCallout = () => this.hideDividerCallout(true);
  }

  resolveDividerKey(keyOrData) {
    if (typeof keyOrData === 'string') {
      const k = keyOrData.toLowerCase();
      if (k.includes('qin') || k.includes('huai') || k.includes('秦岭') || k.includes('淮河')) return 'qinlingLine';
      if (k.includes('stair') || k.includes('step') || k.includes('阶梯')) return 'staircase';
      return 'huLine';
    }
    if (keyOrData && keyOrData.id) return keyOrData.id;
    return 'huLine';
  }

  showDividerCallout(keyOrData, _coords, pin = false) {
    if (!this.calloutElement) return;
    const key = this.resolveDividerKey(keyOrData);
    const data = getLocalizedDivider(key, GEO_DIVIDER_DATA[key] || GEO_DIVIDER_DATA.huLine);
    this.activeDividerKey = key;
    if (pin) this.dividerCalloutPinned = true;

    const en = isEn();
    const titleEl = document.getElementById('gdc-title');
    const subEl = document.getElementById('gdc-sub');
    const segA = document.getElementById('gdc-seg-a');
    const segB = document.getElementById('gdc-seg-b');
    const segC = document.getElementById('gdc-seg-c');
    const gridEl = document.getElementById('gdc-grid');
    const insightEl = document.getElementById('gdc-insight');
    const drawerBtn = document.getElementById('gdc-drawer-btn');

    if (titleEl) titleEl.textContent = data.name;
    if (subEl) subEl.textContent = data.subtitle;
    if (drawerBtn) drawerBtn.textContent = en ? 'Open Panel Analysis' : '展开专栏深度剖析';

    if (segA && segB) {
      segA.style.width = `${data.segAPercent}%`;
      segA.title = `${data.segALabel} ${data.segAPercent}%`;
      segB.style.width = `${data.segBPercent}%`;
      segB.title = `${data.segBLabel} ${data.segBPercent}%`;
      if (segC) {
        if (data.segCPercent != null && data.segCPercent > 0) {
          segC.style.display = 'block';
          segC.style.width = `${data.segCPercent}%`;
          segC.title = `${data.segCLabel} ${data.segCPercent}%`;
        } else {
          segC.style.display = 'none';
        }
      }
    }

    if (gridEl) {
      gridEl.innerHTML = data.stats.map(s => `
        <div class="geo-divider-stat-box">
          <span class="geo-divider-stat-label">${s.label}</span>
          <span class="geo-divider-stat-val">${s.val}</span>
          <span class="geo-divider-stat-desc">${s.desc}</span>
        </div>
      `).join('');
    }

    if (insightEl) {
      insightEl.innerHTML = `<strong>${en ? 'Key Insight: ' : '宏观透视：'}</strong>${data.insight}`;
    }

    this.calloutElement.classList.remove('hidden');
  }

  hideDividerCallout(force = false) {
    if (!this.calloutElement) return;
    if (force || !this.dividerCalloutPinned) {
      this.calloutElement.classList.add('hidden');
      if (force) this.dividerCalloutPinned = false;
    }
  }

  showDividerDrawer(keyOrData) {
    const key = this.resolveDividerKey(keyOrData);
    if (this.currentProvince) {
      if (window.appInstance?.resetToNationalView) {
        window.appInstance.resetToNationalView();
      } else {
        this.close();
      }
    }

    setTimeout(() => {
      const card = document.getElementById(`divider-card-${key}`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('divider-card-focused');
        void card.offsetWidth;
        card.classList.add('divider-card-focused');
      }

      document.querySelectorAll('.divider-pill-btn').forEach(p => {
        p.classList.toggle('active', p.dataset.divider === key);
      });
    }, 150);
  }

  // ============================================================================
  // 4. 全国宏观总览与导读 (Mineral Editorial National Overview + Map Filter Bar)
  // ============================================================================
  renderNationalOverview() {
    if (!this.panelElement) return;
    const placeholder = this.panelElement.querySelector('.panel-placeholder');
    if (!placeholder) return;

    const en = isEn();
    const nationalIncomeHtml = PictogramRenderer.renderNationalIncomeBaseline(12, en ? 'Mo' : '月');

    const summarizeHub = (targets) => {
      const matched = MIGRATION_FLOWS
        .filter(f => targets.includes(f.to))
        .sort((a, b) => b.volume - a.volume);
      const total = matched.reduce((acc, f) => acc + f.volume, 0);
      const topText = matched.slice(0, 5)
        .map(f => {
          const fromN = getProvinceShortName(f.from);
          const toN = getProvinceShortName(f.to);
          const volStr = en ? `${(f.volume / 100).toFixed(2)}M` : `${f.volume}万`;
          return targets.length > 1
            ? (en ? `${fromN}->${toN} ${volStr}` : `${fromN}至${toN} ${volStr}`)
            : `${fromN} ${volStr}`;
        })
        .join(en ? ', ' : '、');
      return { total, topText };
    };
    const prdHub = summarizeHub(['广东']);
    const yrdHub = summarizeHub(['江苏', '浙江', '上海']);
    const bthAndWestHub = summarizeHub(['北京', '天津', '新疆', '重庆', '四川', '湖北']);

    const huData = getLocalizedDivider('huLine', GEO_DIVIDER_DATA.huLine);
    const qhData = getLocalizedDivider('qinlingLine', GEO_DIVIDER_DATA.qinlingLine);
    const stepData = getLocalizedDivider('staircase', GEO_DIVIDER_DATA.staircase);

    placeholder.innerHTML = `
      <div class="national-overview-header">
        <label for="region-select" class="field-label" data-i18n="regionSelectLabel">${t('regionSelectLabel')}</label>
        <select id="region-select" class="region-select-control">
          <option value="">${t('regionSelectPlaceholder')}</option>
          ${Object.keys(PROVINCES_DATA).map(name => {
            const suffix = PROVINCES_DATA[name].isDeep ? t('deepSuffix') : '';
            return `<option value="${name}">${getProvinceFullName(name, PROVINCES_DATA[name])}${suffix}</option>`;
          }).join('')}
        </select>

        <h1 id="title" class="national-main-title" data-i18n="nationalHeadline">${t('nationalHeadline')}</h1>
        <p id="intro" class="editorial-lead" data-i18n="nationalLead">${t('nationalLead')}</p>
      </div>

      <!-- 3 列细线全国基准概览条 -->
      <section class="editorial-section">
        <div class="kpi-strip-3">
          <div class="kpi-strip-item">
            <span class="kpi-strip-val" data-i18n="kpiPopVal">${t('kpiPopVal')}</span>
            <span class="kpi-strip-label" data-i18n="kpiPopLabel">${t('kpiPopLabel')}</span>
          </div>
          <div class="kpi-strip-item">
            <span class="kpi-strip-val compact-ratio">94.2% : 5.8%</span>
            <span class="kpi-strip-label" data-i18n="kpiHuLabel">${t('kpiHuLabel')}</span>
          </div>
          <div class="kpi-strip-item">
            <span class="kpi-strip-val" data-i18n="kpiMedianVal">${t('kpiMedianVal')}</span>
            <span class="kpi-strip-label" data-i18n="kpiMedianLabel">${t('kpiMedianLabel')}</span>
          </div>
        </div>
      </section>

      <!-- 地图指标反控筛选条 -->
      <section class="editorial-section map-filter-bar" id="map-filter-bar">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title" data-i18n="mapFilterTitle">${t('mapFilterTitle')}</h3>
          <div class="filter-head-actions">
            <span class="editorial-note" data-i18n="mapFilterNote">${t('mapFilterNote')}</span>
            <button type="button" class="map-filter-reset-btn" data-filter="reset" data-i18n="mapFilterReset">${t('mapFilterReset')}</button>
          </div>
        </div>
        <div class="filter-btn-group">
          ${MAP_FILTERS.map(f => `
            <button type="button" class="map-filter-btn" data-filter="${f.key}">${getMapFilterLabel(f.key, f.label)}</button>
          `).join('')}
        </div>
        <div id="map-filter-results" class="filter-results-panel" hidden>
          <div id="map-filter-summary" class="filter-results-summary"></div>
          <div id="map-filter-matches" class="filter-match-list"></div>
        </div>
      </section>

      <!-- 全国居民五等份可支配收入基准 (POS-01 表格 + 标尺) -->
      ${nationalIncomeHtml}

      <!-- 全国主要跨省人口流动廊道汇总表 -->
      <section class="editorial-section migration-corridors-card">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${t('migSectionTitle')}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_CENSUS_7">${t('sourceTag')}</button>
        </div>
        <p class="editorial-text">
          ${t('migSectionIntro', { count: MIGRATION_FLOWS.length })}
        </p>

        <table class="editorial-table">
          <thead>
            <tr>
              <th>${t('migColHub')}</th>
              <th>${t('migColSources')}</th>
              <th class="num-col">${t('migColTotal')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="key-col">${t('migPrdHub')}</td>
              <td>${prdHub.topText}</td>
              <td class="num-col tone-ochre">${en ? `${(prdHub.total / 100).toFixed(2)}M` : `${prdHub.total.toLocaleString()} 万`}</td>
            </tr>
            <tr>
              <td class="key-col">${t('migYrdHub')}</td>
              <td>${yrdHub.topText}</td>
              <td class="num-col tone-teal">${en ? `${(yrdHub.total / 100).toFixed(2)}M` : `${yrdHub.total.toLocaleString()} 万`}</td>
            </tr>
            <tr>
              <td class="key-col">${t('migOtherHub')}</td>
              <td>${bthAndWestHub.topText}</td>
              <td class="num-col">${en ? `${(bthAndWestHub.total / 100).toFixed(2)}M` : `${bthAndWestHub.total.toLocaleString()} 万`}</td>
            </tr>
          </tbody>
        </table>

        <button type="button" class="editorial-action-btn full-width" id="btn-national-flows">
          ${en ? 'View Inter-Provincial Migration Arcs on 3D Map' : '在 3D 地图上查看跨省人口流动光线'}
        </button>
      </section>

      <!-- 8 个深度剖析省区与 3 条国家地理分界线文本索引 -->
      <section class="editorial-section geographic-dividers-container" id="national-dividers-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Deep-Dive Regions & Macro Geographic Dividers' : '深度剖析省区与国家地理分界线索引'}</h3>
          <span class="editorial-note">${en ? '8 20-yr Profiles + 3 Dividers' : '8 省 20 年序列 + 3 条核心分界线'}</span>
        </div>

        <div class="index-group-block">
          <div class="editorial-note">${en ? '8 Representative Deep-Dive Regions (20-yr trajectories & 3D dioramas)' : '8 个代表性深度剖析区（含 20 年时序曲线与微缩地标）'}</div>
          <div class="editorial-index-grid">
            ${DEEP_DIVE_PROVINCES.map(name => `
              <button type="button" class="editorial-index-btn deep-province-link" data-province="${name}">${getProvinceShortName(name)}</button>
            `).join('')}
          </div>
        </div>

        <div class="index-group-block">
          <div class="editorial-note">${en ? 'Three Macro Dividers (click to highlight 3D boundary & split)' : '三条宏观地理分界线（点击联动地图高亮与数值透视）'}</div>
          <div class="editorial-index-grid" role="tablist">
            <button type="button" class="editorial-index-btn divider-pill-btn active" data-divider="huLine">${en ? `${huData.shortName} (94.2% : 5.8%)` : '胡焕庸线 (94.2% : 5.8%)'}</button>
            <button type="button" class="editorial-index-btn divider-pill-btn" data-divider="qinlingLine">${en ? `${qhData.shortName} (N/S Divide)` : '秦岭—淮河线 (南北分界)'}</button>
            <button type="button" class="editorial-index-btn divider-pill-btn" data-divider="staircase">${stepData.shortName}</button>
          </div>
        </div>

        <div class="divider-detail-panel" id="divider-card-huLine">
          <div class="editorial-subhead">${huData.name}</div>
          <p class="editorial-text">
            ${en
              ? 'The southeast holds 94.2% of residents and 95.7% of GDP on 43.8% of territory; the northwest spans 56.2% of area with 5.8% of population and 4.3% of GDP.'
              : '东南半壁以 43.8% 国土面积承载全国 94.2% 常住人口与 95.7% GDP；西北半壁占 56.2% 国土面积，承载 5.8% 人口与 4.3% GDP。'}
          </p>
          <div class="bar-legend-row">
            <span>${en ? 'Population East-West Split' : '全国常住人口东西比'}</span>
            <span>${en ? 'SE 94.2% | NW 5.8%' : '东南 94.2% | 西北 5.8%'}</span>
          </div>
          <div class="hu-line-bar">
            <div class="hu-line-east" style="width:94.2%;" title="${huData.segALabel} 94.2%"></div>
            <div class="hu-line-west" style="width:5.8%;" title="${huData.segBLabel} 5.8%"></div>
          </div>
        </div>

        <div class="divider-detail-panel" id="divider-card-qinlingLine">
          <div class="editorial-subhead">${en ? `${qhData.name}: 65.2% South vs 34.8% North GDP` : '秦岭—淮河线：南方 65.2% GDP 与北方 34.8% GDP'}</div>
          <p class="editorial-text">
            ${en
              ? 'Coincides with the Jan 0°C isotherm and 800 mm isohyet, dividing northern district-heated wheat plains from southern rice-paddy ecosystems.'
              : '重合 1 月 0℃ 等温线与 800mm 等降水量线，是北方集中供暖与南方水田农耕的自然及民生边界。'}
          </p>
          <div class="bar-legend-row">
            <span>${en ? 'North-South GDP Split' : '南北经济总量对比'}</span>
            <span>${en ? 'South 65.2% | North 34.8%' : '南方 65.2% | 北方 34.8%'}</span>
          </div>
          <div class="hu-line-bar">
            <div class="hu-line-east" style="width:65.2%;" title="${qhData.segALabel} 65.2%"></div>
            <div class="hu-line-west" style="width:34.8%;" title="${qhData.segBLabel} 34.8%"></div>
          </div>
        </div>

        <div class="divider-detail-panel" id="divider-card-staircase">
          <div class="editorial-subhead">${en ? `${stepData.name}: 71.5% : 28.0% : 0.5% GDP` : '地势三大阶梯：71.5% : 28.0% : 0.5% GDP 阶梯分布'}</div>
          <p class="editorial-text">
            ${en
              ? '3rd Step (<500m plains) holds 66% of people and 71.5% of GDP; 2nd Step holds 33% of people and 28% of GDP; 1st Step (Tibetan Plateau) anchors China’s water tower across 26% of area.'
              : '第三阶梯（&lt;500m 平原丘陵）汇聚 66% 人口与 71.5% GDP；第二阶梯承载 33% 人口与 28% GDP；第一阶梯（青藏高原）占国土 26% 且承担水塔屏障使命。'}
          </p>
          <div class="bar-legend-row">
            <span>${en ? 'GDP Share by Elevation Step' : '三级阶梯 GDP 分布'}</span>
            <span>${en ? '3rd 71.5% | 2nd 28% | 1st 0.5%' : '三阶梯 71.5% | 二阶梯 28% | 一阶梯 0.5%'}</span>
          </div>
          <div class="hu-line-bar">
            <div class="hu-line-east" style="width:71.5%;" title="${stepData.segALabel} 71.5%"></div>
            <div class="hu-line-mid" style="width:28.0%;" title="${stepData.segBLabel} 28.0%"></div>
            <div class="hu-line-west" style="width:0.5%;" title="${stepData.segCLabel || ''} 0.5%"></div>
          </div>
        </div>

        <details class="editorial-details">
          <summary>${en ? 'Methodology, Data Coverage & Neutrality Note' : '学术出版规范、数据源覆盖与客观中立声明'}</summary>
          <div class="editorial-details-body">
            <div>${en ? '1. Elevation grid uses Mapzen Terrain Tiles; land depressions (e.g., Turpan) keep true negative meters while ocean cells clamp to 0.' : '1. 高程网格基于 Mapzen Terrain Tiles 编码，陆地负高程（如吐鲁番盆地）保留真实负值采样，海域归零。'}</div>
            <div>${en ? '2. Socio-economic figures draw from NBS 2024 Communiqués, the 7th National Census, and 2025 Household Surveys; missing series remain null rather than zero-filled.' : '2. 社会经济统计源于国家统计局 2024 年公报、第七次全国人口普查及 2025 年住户调查，缺失统计不填零。'}</div>
          </div>
        </details>
      </section>
    `;

    const regionSelect = placeholder.querySelector('#region-select');
    if (regionSelect) {
      regionSelect.addEventListener('change', e => {
        const val = e.target.value;
        if (val) {
          if (window.appInstance?.selectProvince) {
            window.appInstance.selectProvince(val);
          } else {
            this.open(val);
          }
        }
      });
    }

    placeholder.querySelectorAll('.deep-province-link').forEach(btn => {
      btn.addEventListener('click', () => {
        const prov = btn.dataset.province;
        if (prov) {
          if (window.appInstance?.selectProvince) {
            window.appInstance.selectProvince(prov);
          } else {
            this.open(prov);
          }
        }
      });
    });

    const flowBtn = placeholder.querySelector('#btn-national-flows');
    if (flowBtn) {
      flowBtn.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('app-mode-switch', { detail: { mode: 'migration' } }));
        const layerSelect = document.getElementById('layer-select');
        if (layerSelect) layerSelect.value = 'migration';
      });
    }

    placeholder.querySelectorAll('.divider-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const divKey = btn.dataset.divider;
        if (divKey) {
          this.showDividerDrawer(divKey);
          this.showDividerCallout(divKey, null, true);
        }
      });
    });

    this.bindMapFilterEvents(placeholder);
  }

  bindMapFilterEvents(placeholder) {
    const filterBar = placeholder.querySelector('#map-filter-bar');
    if (!filterBar) return;

    const resultsBox = filterBar.querySelector('#map-filter-results');
    const summaryEl = filterBar.querySelector('#map-filter-summary');
    const matchesEl = filterBar.querySelector('#map-filter-matches');

    const applyFilter = key => {
      if (!key || key === 'reset' || this.activeFilterKey === key) {
        this.activeFilterKey = null;
        filterBar.querySelectorAll('.map-filter-btn').forEach(b => b.classList.remove('active'));
        if (resultsBox) resultsBox.hidden = true;
        if (window.appInstance?.setMapFilter) {
          window.appInstance.setMapFilter(null, null);
        }
        return;
      }

      const def = MAP_FILTERS.find(f => f.key === key);
      if (!def) return;

      this.activeFilterKey = key;
      filterBar.querySelectorAll('.map-filter-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.filter === key);
      });

      let matchedList = null;
      if (window.appInstance?.setMapFilter) {
        const res = window.appInstance.setMapFilter(key, def.label);
        if (res && Array.isArray(res.matched)) {
          matchedList = res.matched;
        }
      }
      if (!matchedList) {
        matchedList = Object.entries(PROVINCES_DATA)
          .filter(([name, p]) => def.predicate(name, p))
          .map(([name]) => name);
      }

      if (summaryEl && matchesEl && resultsBox) {
        const localizedLabel = getMapFilterLabel(key, def.label);
        summaryEl.textContent = isEn()
          ? `Filter "${localizedLabel}" matched ${matchedList.length} regions:`
          : `筛选条件「${def.label}」共命中 ${matchedList.length} 个省区：`;
        matchesEl.innerHTML = matchedList.map(prov => `
          <button type="button" class="filter-match-btn" data-province="${prov}">${getProvinceShortName(prov)}</button>
        `).join('');
        resultsBox.hidden = false;

        matchesEl.querySelectorAll('.filter-match-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const prov = btn.dataset.province;
            if (prov && window.appInstance?.selectProvince) {
              window.appInstance.selectProvince(prov);
            } else if (prov) {
              this.open(prov);
            }
          });
        });
      }
    };

    filterBar.querySelectorAll('.map-filter-btn, .map-filter-reset-btn').forEach(btn => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });
  }

  renderActiveTab() {
    if (!this.currentProvince || this.compareProvince) return;
    const p = PROVINCES_DATA[this.currentProvince];
    const deep = DEEP_DIVE_DATA[this.currentProvince];
    const body = document.getElementById('panel-tab-content');
    if (!body || !p) return;

    switch (this.activeTab) {
      case 'tab-nature':
        this.renderNatureTab(body, p, deep);
        break;
      case 'tab-economy':
        this.renderEconomyTab(body, p, deep);
        break;
      case 'tab-livelihood':
        this.renderLivelihoodTab(body, p, deep);
        break;
      default:
        this.renderNatureTab(body, p, deep);
        break;
    }
  }

  // ============================================================================
  // 5. 视角 1：自然与景观
  // ============================================================================
  renderNatureTab(container, p, _deep) {
    const en = isEn();
    const lp = getLocalizedProvince(p.name, p);
    const n = lp.nature || {};
    const idx = PROVINCE_INDEX_MAP[p.name];
    const rel = reliefData?.regions?.[String(idx)];
    const classes = climateData?.regions?.[String(idx)] || [];
    const rawLandmark = LANDMARKS_DATA[p.name];
    const landmark = getLocalizedLandmark(p.name, rawLandmark);

    if (!reliefData || !climateData) {
      loadNatureAssets().then(() => {
        if (!this.compareProvince && this.activeTab === 'tab-nature' && this.currentProvince === p.name) {
          this.renderNatureTab(container, p, _deep);
        }
      });
    }

    let climateRowsHtml = '';
    if (classes.length > 0 && climateData?.legend) {
      climateRowsHtml = classes.slice(0, 4).map(item => {
        const cl = climateData.legend[item.class] || { label: 'Mixed', code: '-', rgb: [100, 120, 110] };
        const rgbStr = cl.rgb ? cl.rgb.join(',') : '100,120,110';
        const clLabel = en ? (KOPPEN_EN_NAMES[cl.code] || `Köppen ${cl.code}`) : cl.label;
        return `
          <div class="climate-row">
            <span class="climate-swatch" style="background:rgb(${rgbStr});"></span>
            <span><strong>${clLabel} (${cl.code})</strong> — ${item.share === 0 ? '<0.1' : item.share}%</span>
          </div>
        `;
      }).join('');
    } else {
      climateRowsHtml = `<p class="editorial-text">${en ? `Dominated by <strong>${n.climate || 'monsoon'}</strong> climate.` : `全境以 <strong>${n.climate || '季风气候'}</strong> 为主。`}</p>`;
    }

    container.innerHTML = `
      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Terrain Relief & Elevation Profile' : '地形地貌与高程分布'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_YB_GDP">${t('sourceTag')}</button>
        </div>
        ${rel && rel.mean != null ? (en ? `
          <p class="editorial-text">
            Grid mean elevation is ~<strong>${rel.mean.toLocaleString()} m</strong>; roughly <strong>${rel.under500}%</strong> lies below 500 m (plains/basins) and <strong>${rel.over3000}%</strong> sits above 3,000 m (plateaus/high peaks).
          </p>
        ` : `
          <p class="editorial-text">
            栅格采样平均高程约 <strong>${rel.mean.toLocaleString()} 米</strong>；约 <strong>${rel.under500}%</strong> 的采样面积低于 500 米（平原或丘陵盆底），<strong>${rel.over3000}%</strong> 在 3000 米以上（高原或极高山）。
          </p>
        `) : (en ? `
          <p class="editorial-text">
            Dominated by <strong>${n.terrain || 'diverse landforms'}</strong> spanning <strong>${n.elevationRange || 'varied elevation'}</strong>.
          </p>
        ` : `
          <p class="editorial-text">
            全境主要地貌以 <strong>${n.terrain || '复合地貌'}</strong> 为主，海拔跨度约为 <strong>${n.elevationRange || '未知'}</strong>。
          </p>
        `)}
        <table class="spec-table">
          <tbody>
            <tr><th>${en ? 'Landforms' : '主要地貌'}</th><td>${n.terrain || (en ? 'Composite terrain' : '复合地貌类型')}</td></tr>
            <tr><th>${en ? 'Elevation' : '海拔跨度'}</th><td class="font-mono">${n.elevationRange || (en ? '0m to alpine peaks' : '0m 至高山')}</td></tr>
            <tr><th>${en ? 'Watersheds' : '核心水系'}</th><td>${n.rivers || (en ? 'Major regional river basins' : '区域主要干支流水网')}</td></tr>
            <tr><th>${en ? 'Ecology' : '生态屏障'}</th><td>${n.ecology || (en ? 'Regional ecological buffer zone' : '区域生态安全与水源涵养带')}</td></tr>
          </tbody>
        </table>
        <details class="editorial-details">
          <summary>${en ? 'How is elevation relief sampled?' : '这项地形量化如何采样计算？'}</summary>
          <div class="editorial-details-body">
            <div>${en ? 'Computed over a 768×512 lat-lon grid weighted by cosine latitude; land depressions keep true negative values while oceans clamp to 0.' : (reliefData?.method || '基于 768×512 经纬格网与行政区划栅格采样，按纬度余弦近似面积加权统计；陆地负高程保留实测负值，海域归零。')}</div>
            <div class="editorial-note">${en ? 'Source: Mapzen Terrain Tiles (~1.0-1.3 km sampling step)' : '来源：Mapzen Terrain Tiles（约 1.0 至 1.3 公里格距采样）'}</div>
          </div>
        </details>
      </section>

      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Climatology (Köppen-Geiger)' : '气候常年态（Köppen-Geiger 分类）'}</h3>
          <span class="editorial-note">${en ? '1991-2020 Baseline' : (climateData?.period || '1991—2020 常年态')}</span>
        </div>
        <div class="climate-list">
          ${climateRowsHtml}
        </div>
        <details class="editorial-details">
          <summary>${en ? 'Climate source & 30-year baseline note' : '气候分类来源与统计周期说明'}</summary>
          <div class="editorial-details-body">
            <div>${en ? 'Resampled from 0.1° global climate raster; summarizes 30-year climatology rather than daily weather.' : `${climateData?.resolution || '0.1° 全球高分辨率气候产品重采样'}。${climateData?.limitations || '反映 30 年统计常年态，不代表短时即时天气。'}`}</div>
            <div class="editorial-note">${en ? 'Ref: Beck et al. (2023), Scientific Data 10, 724' : `出处：${climateData?.source || 'Beck et al. (2023), Scientific Data 10, 724'}`}</div>
          </div>
        </details>
      </section>

      ${landmark ? `
        <section class="editorial-section place-card">
          <div class="editorial-section-head">
            <h3 class="editorial-section-title">${landmark.title}</h3>
            <span class="editorial-note">${en ? '3D Livelihood Diorama' : '生计地貌与三维微缩模型'}</span>
          </div>
          ${landmark.tagline ? `<div class="landmark-tagline">${landmark.tagline}</div>` : ''}
          <p class="editorial-text">${landmark.livelihoodNotes || landmark.desc || ''}</p>
          ${landmark.highlights ? `<div class="inline-list-text"><strong>${en ? 'Scene Elements: ' : '地标与场景元素：'}</strong>${landmark.highlights.join(en ? ', ' : '、')}</div>` : ''}
          <div>
            <button type="button" class="editorial-action-btn" id="btn-focus-diorama">${en ? 'Zoom to 3D Diorama' : '走近微缩场景'}</button>
          </div>
          <details class="editorial-details">
            <summary>${en ? 'Procedural diorama modeling note' : '3D 微缩场景艺术建模与定位说明'}</summary>
            <div class="editorial-details-body">
              <div>${lp.sceneHint || (en ? 'Procedural 3D landmarks representing regional industry, terrain, and everyday labor.' : '采用程序化三维体块表现地方标志建筑、地貌与劳动者作业场景。')}</div>
              <div class="editorial-note">${en ? 'Note: Stylized miniatures aid spatial intuition and are not architectural 1:1 surveys.' : '说明：艺术化微缩模型群仅作空间直觉导览，不作 1:1 物理实景测绘。'}</div>
            </div>
          </details>
        </section>
      ` : `
        <section class="editorial-section">
          <div class="editorial-section-head">
            <h3 class="editorial-section-title">${en ? 'Regional Terrain & Spatial Features' : '自然地貌与空间特征'}</h3>
            <span class="editorial-note">${en ? 'Base Relief Layer' : '基础地形覆盖区'}</span>
          </div>
          <p class="editorial-text">
            ${lp.sceneHint || (en ? 'Standard boundary and elevation terrain relief. Procedural 3D diorama miniatures cover 22 core landmark regions.' : '基础省份边界与宏观地形起伏示意。8 个深度探索区额外配备标志性建筑、产业与生计微缩模型群。')}
          </p>
        </section>
      `}
    `;

    const focusBtn = container.querySelector('#btn-focus-diorama');
    if (focusBtn && rawLandmark && this.camera) {
      focusBtn.addEventListener('click', () => {
        this.camera.flyToProvince(p.name, [rawLandmark.lon, rawLandmark.lat]);
      });
    }
  }

  // ============================================================================
  // 6. 视角 2：经济与人口
  // ============================================================================
  renderEconomyTab(container, p, deep) {
    const en = isEn();
    const lp = getLocalizedProvince(p.name, p);
    const lDeep = getLocalizedDeepDive(p.name, deep);
    const e = lp.economy || {};
    const d = lp.demographics || {};
    const refs = p.economy?.sourceRefs || {};
    const gdpRef = refs.gdp || 'NBS_2024_COMM';
    const fiscalRef = refs.fiscal || 'MOF_FISCAL_2024';
    const industryRef = refs.industry || 'MIIT_NBS_2024';
    const censusRef = refs.census || 'NBS_CENSUS_7';

    const indProfile = resolveIndustryProfile(p, lDeep, lp);
    const primaryPillarsTableHtml = renderPrimaryPillarsTable(indProfile.primaryPillars);
    const coreStrengthsHtml = (indProfile.coreStrengths || []).map(renderStrengthItem).join('');
    const contradictionsHtml = (indProfile.structuralContradictions || []).map(renderContradictionItem).join('');

    const populationIsotypeHtml = PictogramRenderer.renderPopulationIsotype(p);
    const pillarsText = (e.pillars || []).join(en ? ', ' : '、');

    container.innerHTML = `
      <!-- 1. 宏观经济体量 2x2 细线十字 KPI 矩阵 -->
      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Macro Scale & Output Efficiency' : '宏观经济体量与全员生产率'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="${gdpRef}">${t('sourceTag')}</button>
        </div>

        <div class="kpi-crosshair-grid">
          <div class="kpi-cell">
            <div class="kpi-label-row">
              <span class="kpi-label">${en ? '2024 Regional GDP' : '2024 地区生产总值'}</span>
              <button type="button" class="source-ref-btn" data-source-key="${gdpRef}">${t('sourceTag')}</button>
            </div>
            <div class="kpi-val">
              ${e.gdp2024 ? (en ? (e.gdp2024 / 10).toLocaleString(undefined, { maximumFractionDigits: 1 }) : e.gdp2024.toLocaleString()) : '-'}<span class="kpi-val-unit">${en ? 'B RMB' : '亿元'}</span>
            </div>
            <span class="kpi-sub">${en ? `National Rank #${e.gdpRank || '-'}` : `全国排位第 ${e.gdpRank || '-'} 位`}</span>
          </div>

          <div class="kpi-cell">
            <div class="kpi-label-row">
              <span class="kpi-label">${en ? 'GDP Per Capita' : '人均 GDP'}</span>
            </div>
            <div class="kpi-val">
              ${e.gdpPerCapita2024 ? e.gdpPerCapita2024.toLocaleString() : '-'}<span class="kpi-val-unit">${en ? 'RMB' : '元'}</span>
            </div>
            <span class="kpi-sub">${en ? 'Nominal output per resident' : '全员平均产出效率'}</span>
          </div>

          <div class="kpi-cell">
            <div class="kpi-label-row">
              <span class="kpi-label">${en ? 'Three-Sector Mix' : '三次产业结构比'}</span>
            </div>
            <div class="kpi-val is-text font-mono">
              ${(e.structure || [0, 0, 0]).join('% : ')}%
            </div>
            <span class="kpi-sub">${en ? 'Agri : Industry : Services' : '第一 : 第二 : 第三产业'}</span>
          </div>

          <div class="kpi-cell">
            <div class="kpi-label-row">
              <span class="kpi-label">${en ? 'Fiscal Self-Sufficiency' : '地方财政自给率'}</span>
              <button type="button" class="source-ref-btn" data-source-key="${fiscalRef}">${t('sourceTag')}</button>
            </div>
            <div class="kpi-val ${e.fiscalAutonomy < 40 ? 'tone-ochre' : 'tone-teal'}">
              ${e.fiscalAutonomy != null ? `${e.fiscalAutonomy}%` : '-'}
            </div>
            <span class="kpi-sub">${e.fiscalAutonomy < 40 ? (en ? 'Relies heavily on central transfers' : '较依赖中央转移支付') : (en ? 'Healthy own-source budget base' : '一般预算自主度较稳健')}</span>
          </div>
        </div>

        ${pillarsText ? `<div class="inline-list-text"><strong>${en ? 'Core Sectors: ' : '主导产业方向：'}</strong>${pillarsText}</div>` : ''}
        ${e.summary ? `<p class="editorial-text">${e.summary}</p>` : ''}
      </section>

      <!-- 2. 产业结构深层透视 (全宽 1fr 排版 + POS-01 表格 + 开放列表 + Callout 条) -->
      <section class="editorial-section industry-perspective-card">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Industrial Profile: Pillars & Bottlenecks' : '产业结构深层透视：核心优势与现实矛盾'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="${industryRef}">${t('sourceTag')}</button>
        </div>

        ${primaryPillarsTableHtml}

        <div class="industry-contrast-grid">
          <div class="industry-block core-strengths-block">
            <div class="editorial-subhead">${en ? 'Core Industrial Pillars & Edges' : '核心产业支柱与排位优势'}</div>
            <div class="strength-list">
              ${coreStrengthsHtml}
            </div>
          </div>

          <div class="industry-block structural-contradictions-block">
            <div class="editorial-subhead">${en ? 'Structural Contradictions & Constraints' : '深层结构矛盾与发展制约'}</div>
            <div class="contradiction-callout-strip">
              ${contradictionsHtml}
            </div>
          </div>
        </div>

        <details class="editorial-details">
          <summary>${en ? 'Industrial statistics & fiscal ratio methodology' : '产业统计口径与交叉核验说明'}</summary>
          <div class="editorial-details-body">
            <div>${en ? '1. Output & rankings cross-checked against NBS 2024 communiqués, MIIT advanced-cluster rosters, and Customs filings.' : '1. 产值规模与全国排位核验自国家统计局 2024 年各省统计公报、工信部先进制造业集群名录及海关出口数据。'}</div>
            <div>${en ? '2. Fiscal self-sufficiency = own-source general public revenue ÷ expenditure from MOF final accounts; demographics follow 7th Census & annual surveys.' : '2. 财政自给率取自地方一般公共预算收入与支出决算比值；人口与老龄化取自七普公报及年度抽样公报。'}</div>
          </div>
        </details>
      </section>

      <!-- 3. 人口基本盘 2x2 细线十字 KPI 矩阵 -->
      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Population Scale & Aging Depth' : '人口规模与老龄化深度'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="${censusRef}">${t('sourceTag')}</button>
        </div>

        <div class="kpi-crosshair-grid">
          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Resident Population (2024)' : '常住总人口（2024基准）'}</span>
            <div class="kpi-val">${d.population2024 ? (en ? (d.population2024 / 100).toFixed(2) : d.population2024.toLocaleString()) : '-'}<span class="kpi-val-unit">${en ? 'M' : '万人'}</span></div>
            <span class="kpi-sub">${en ? `${(d.population2024 * 10000).toLocaleString()} residents` : `约 ${(d.population2024 / 10000).toFixed(2)} 亿人`}</span>
          </div>

          <div class="kpi-cell">
            <span class="kpi-label">${en ? '10-Yr Census Change (2010-2020)' : '十年人口增减（七普比六普）'}</span>
            <div class="kpi-val ${d.popChange10y < 0 ? 'tone-ochre' : 'tone-teal'}">
              ${d.popChange10y > 0 ? '+' : ''}${d.popChange10y}%
            </div>
            <span class="kpi-sub">${d.popChange10y < 0 ? (en ? 'Net population contraction' : '常住人口净流出态势') : (en ? 'Net population expansion' : '常住人口呈扩张态势')}</span>
          </div>

          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Population Aged 60+' : '60 周岁及以上占比'}</span>
            <div class="kpi-val ${d.agingRate60 >= 22 ? 'tone-ochre' : ''}">
              ${d.agingRate60}%
            </div>
            <span class="kpi-sub">${en ? 'National benchmark ~21.1%–23.0%' : '全国参考基准约 21.1%–23.0%'}</span>
          </div>

          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Migration Pattern' : '人口流动总体格局'}</span>
            <div class="kpi-val is-text">${d.migrationStatus || '-'}</div>
            <span class="kpi-sub">${en ? 'Based on 7th Census long-form tables' : '基于七普长表跨省迁移统计'}</span>
          </div>
        </div>
      </section>

      <!-- 4. Isotype 人口阵列 -->
      ${populationIsotypeHtml}

      <!-- 5. 20 年长周期演变交互图谱 -->
      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? '20-Year Trajectory: GDP, Jobs & Housing' : '经济普查修正、就业与房地产 20 年演变'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_YB_UNEMP">${t('sourceTag')}</button>
        </div>
        ${lDeep && lDeep.timeseries ? `
          <div id="chart-gdp" class="chart-card"></div>
          <div id="chart-emp" class="chart-card"></div>
          <div id="chart-house" class="chart-card"></div>
        ` : `
          <div class="missing-data-alert">
            <div><strong>${en ? '20-Year Interactive Series: ' : '20 年高精交互时序说明：'}</strong>${en ? 'Full 2005-2024 dual-axis series (census revisions, 2018 unemployment break, 2009 private-wage start) cover 8 representative regions:' : '本省区属基础覆盖区，20 年双轴曲线（含经济普查修订、2018 失业率口径切换与 2009 私营工资起点）优先收录以下 8 个代表性省区：'}</div>
            <div class="editorial-index-grid">
              ${DEEP_DIVE_PROVINCES.map(name => `
                <button type="button" class="editorial-index-btn deep-province-link" data-province="${name}">${getProvinceShortName(name)}</button>
              `).join('')}
            </div>
          </div>
        `}
        <details class="editorial-details">
          <summary>${en ? 'Economic census revisions & unemployment series break' : '经济普查回溯修正与失业率口径并轨说明'}</summary>
          <div class="editorial-details-body">
            <div>${en ? '1. GDP Census Revisions: NBS retrospectively calibrated GDP series following the 2008, 2013, and 2018 National Economic Censuses.' : '1. GDP 核算修正：依据 2008、2013、2018 年全国经济普查结果，国家统计局对历史生产总值进行了回溯核准。'}</div>
            <div>${en ? '2. Unemployment Methodology Break: 2005-2017 tracks urban registered unemployment; 2018+ tracks surveyed urban unemployment (unjoined at break).' : '2. 失业率口径并轨：2018 年前为城镇登记失业率；2018 年起发布全国统一城镇调查失业率，两者以断点区隔。'}</div>
            <div>${en ? '3. Private Wages: NBS began reporting urban private-unit wages in 2009; 2005-2008 remains blank by design.' : '3. 私营单位工资：国家统计局自 2009 年起公布私营单位平均工资，2005–2008 年按缺失留白处理。'}</div>
          </div>
        </details>
      </section>
    `;

    container.querySelectorAll('.deep-province-link').forEach(btn => {
      btn.addEventListener('click', () => {
        const prov = btn.dataset.province;
        if (prov) {
          if (window.appInstance?.selectProvince) {
            window.appInstance.selectProvince(prov);
          } else {
            this.open(prov);
          }
        }
      });
    });

    if (lDeep && lDeep.timeseries) {
      ChartRenderer.renderGdpChart('chart-gdp', lDeep.timeseries.gdp, lDeep.timeseries.years);
      ChartRenderer.renderEmploymentChart('chart-emp', lDeep.timeseries.employment, lDeep.timeseries.years);
      ChartRenderer.renderHousingChart('chart-house', lDeep.timeseries.housing, lDeep.timeseries.years);
    }
  }

  // ============================================================================
  // 7. 视角 3：劳动与生活
  // ============================================================================
  formatMinWageCell(raw) {
    const en = isEn();
    if (!raw) {
      return `<div class="kpi-val is-text">${en ? 'Tiered' : '按档执行'}</div>`;
    }
    const rangeMatch = raw.match(/^(\d[\d,]*)\s*[~—–-]\s*(\d[\d,]*)\s*(?:元\/月|RMB\/mo)?/);
    if (rangeMatch) {
      const low = Number(rangeMatch[1].replace(/,/g, '')).toLocaleString();
      const high = Number(rangeMatch[2].replace(/,/g, '')).toLocaleString();
      return `<div class="kpi-val kpi-val-range font-mono">${low}–${high}<span class="kpi-val-unit">${en ? 'RMB/mo' : '元/月'}</span></div>`;
    }
    const singleMatch = raw.match(/^(\d[\d,]*)\s*(?:元\/月|RMB\/mo)/);
    if (singleMatch) {
      const val = Number(singleMatch[1].replace(/,/g, '')).toLocaleString();
      return `<div class="kpi-val kpi-val-range font-mono">${val}<span class="kpi-val-unit">${en ? 'RMB/mo' : '元/月'}</span></div>`;
    }
    return `<div class="kpi-val is-text font-mono">${raw}</div>`;
  }

  renderLivelihoodTab(container, p, deep) {
    const en = isEn();
    const lp = getLocalizedProvince(p.name, p);
    const lDeep = getLocalizedDeepDive(p.name, deep);
    const l = lp.livelihood || {};
    const d = lp.demographics || {};
    const c = lp.challenges || {};
    const provName = this.currentProvince || p.name || '';

    const inboundFlows = MIGRATION_FLOWS
      .filter(f => f.to === provName)
      .sort((a, b) => b.volume - a.volume)
      .map(getLocalizedMigrationFlow);
    const outboundFlows = MIGRATION_FLOWS
      .filter(f => f.from === provName)
      .sort((a, b) => b.volume - a.volume)
      .map(getLocalizedMigrationFlow);

    const flowParts = [];
    if (inboundFlows.length > 0) {
      flowParts.push(en
        ? `Inbound: ${inboundFlows.map(f => `${f.fromLabel} (${(f.volume / 100).toFixed(2)}M, ${f.primary})`).join('; ')}`
        : `流入本省：${inboundFlows.map(f => `${f.fromLabel}（${f.volume}万人，${f.primary}）`).join('；')}`);
    }
    if (outboundFlows.length > 0) {
      flowParts.push(en
        ? `Outbound: ${outboundFlows.map(f => `to ${f.toLabel} (${(f.volume / 100).toFixed(2)}M, ${f.primary})`).join('; ')}`
        : `本省流出：${outboundFlows.map(f => `赴${f.toLabel}（${f.volume}万人，${f.primary}）`).join('；')}`);
    }

    const flowsText = flowParts.length > 0
      ? flowParts.join('<br>')
      : (d.migrationMainFlow && d.migrationMainFlow.length > 0
        ? (en ? `Key connected regions: ${d.migrationMainFlow.join(', ')}` : `主要跨省关联省区：${d.migrationMainFlow.join('、')}`)
        : (en ? 'Relatively modest net inter-provincial migration scale.' : '省际跨省净流动规模相对较小。'));

    let analogiesHtml = '';
    if (lDeep && lDeep.analogies && lDeep.analogies.length > 0) {
      analogiesHtml = `
        <section class="editorial-section">
          <div class="editorial-section-head">
            <h3 class="editorial-section-title">${en ? 'Everyday Cost Snapshots' : '典型生计场景透视'}</h3>
            <span class="editorial-note">${en ? 'Field Reference' : '在地调研参照'}</span>
          </div>
          <div class="analogy-list">
            ${lDeep.analogies.map(a => `
              <div class="analogy-box">
                <div class="analogy-title">${a.title}</div>
                <div class="analogy-text">${a.text}</div>
                <div class="analogy-basis">${en ? 'Basis: ' : '测算依据：'}${a.basis}</div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    const incomeComparisonHtml = PictogramRenderer.renderIncomeComparison(p);
    const housingAffordabilityHtml = PictogramRenderer.renderHousingAffordability(p, lDeep);
    const livingCostHtml = PictogramRenderer.renderLivingCostBreakdown(p, lDeep);

    container.innerHTML = `
      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Urban/Rural Income & Minimum Wage Floor' : '城乡居民收入与最低工资基线'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_2025_COMM">${t('sourceTag')}</button>
        </div>

        <div class="kpi-crosshair-grid">
          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Urban Disposable Income' : '城镇居民人均可支配收入'}</span>
            <div class="kpi-val">${l.urbanIncome2024 ? l.urbanIncome2024.toLocaleString() : '-'}<span class="kpi-val-unit">${en ? 'RMB/yr' : '元/年'}</span></div>
            <span class="kpi-sub">${en ? `~${l.urbanIncome2024 ? Math.round(l.urbanIncome2024 / 12).toLocaleString() : '-'} RMB/mo` : `月均约 ${l.urbanIncome2024 ? Math.round(l.urbanIncome2024 / 12).toLocaleString() : '-'} 元`}</span>
          </div>

          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Rural Disposable Income' : '农村居民人均可支配收入'}</span>
            <div class="kpi-val">${l.ruralIncome2024 ? l.ruralIncome2024.toLocaleString() : '-'}<span class="kpi-val-unit">${en ? 'RMB/yr' : '元/年'}</span></div>
            <span class="kpi-sub">${en ? `~${l.ruralIncome2024 ? Math.round(l.ruralIncome2024 / 12).toLocaleString() : '-'} RMB/mo` : `月均约 ${l.ruralIncome2024 ? Math.round(l.ruralIncome2024 / 12).toLocaleString() : '-'} 元`}</span>
          </div>

          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Urban-Rural Ratio' : '城乡收入倍差'}</span>
            <div class="kpi-val ${l.urbanRuralRatio > 2.3 ? 'tone-ochre' : 'tone-teal'}">
              ${l.urbanRuralRatio ? `${l.urbanRuralRatio}${en ? 'x' : ' 倍'}` : (en ? 'Urban-Only' : '单一口径')}
            </div>
            <span class="kpi-sub">${l.urbanRuralRatio > 2.3 ? (en ? 'Above national mean (2.39x)' : '高于全国参考均值 (2.39 倍)') : (en ? 'Moderate urban-rural gap' : '城乡分化相对平缓')}</span>
          </div>

          <div class="kpi-cell">
            <span class="kpi-label">${en ? 'Statutory Minimum Wage' : '法定最低月工资标准'}</span>
            ${this.formatMinWageCell(l.minimumWageMonthly)}
            <span class="kpi-sub">${en ? 'Base labor & social contribution floor' : '基层用工与社保缴费基数下限'}</span>
          </div>
        </div>
      </section>

      ${incomeComparisonHtml}
      ${housingAffordabilityHtml}
      ${livingCostHtml}

      <section class="editorial-section editorial-dossier-card">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Frontline Worker Realities & Migration Corridors' : '基层低收入群体现实处境与跨省廊道'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_CENSUS_7">${t('sourceTag')}</button>
        </div>
        <p class="editorial-text">
          ${l.lowIncomeRealities || (en ? 'No standalone field survey recorded; provincial macro means are not substituted for grassroots wages.' : '暂无该群体独立调研记录，不以全省宏观均值代替基层实际收入状况。')}
        </p>
        <div class="inline-list-text">${flowsText}</div>
        <div>
          <button type="button" class="editorial-action-btn" id="toggle-flow-btn">
            ${en ? 'Highlight Regional Migration Arcs on 3D Map' : '在 3D 地图上高亮本省跨省流动光线'}
          </button>
        </div>
      </section>

      ${analogiesHtml}

      <section class="editorial-section">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Policy & Transition Debates' : '区域转型中的社会现实议题'}</h3>
          <span class="editorial-note">${en ? 'Neutral Record' : '客观记录'}</span>
        </div>
        <div class="controversy-box">
          <h4 class="controversy-title">${c.title || (en ? 'Regional Transition & Balanced Growth Trade-offs' : '区域转型与平衡发展现实挑战')}</h4>
          <div class="controversy-desc">${c.description || (en ? 'Structural tensions across industrialization, urbanization, and labor mobility.' : '当前区域在工业化、城镇化与人口流动转型中面临多元结构张力。')}</div>
          <div class="controversy-debate">
            <strong>${en ? 'Public Policy Debate:' : '公共讨论分歧：'}</strong><br>
            ${c.debate || (en ? 'Balancing public fiscal sustainability with equalized social services for migrant families.' : '涉及长期公共资源分配、地方财政可持续性与流动人口公共服务均等化平衡。')}
          </div>
        </div>

        <details class="editorial-details">
          <summary>${en ? 'Cost-of-living & housing ratio methodology' : '生活成本与住房测算口径及客观中立声明'}</summary>
          <div class="editorial-details-body">
            <div>${en ? '1. Housing affordability divides commodity-flat prices by annual urban median disposable income (UN-Habitat healthy band: 3-6x).' : '1. 住房可承受力以城镇年中位可支配收入与全省商品住宅平均售价为基准，联合国人居署健康上限为 3–6 倍。'}</div>
            <div>${en ? '2. Frontline ledgers draw on statutory wage floors, migrant monitoring pay, and living-cost surveys.' : '2. 基层收支测算参考地方最低工资、务工监测均薪及一线劳动者消费调研。'}</div>
          </div>
        </details>
      </section>
    `;

    const flowBtn = container.querySelector('#toggle-flow-btn');
    if (flowBtn) {
      flowBtn.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('app-mode-switch', { detail: { mode: 'migration' } }));
        const layerSelect = document.getElementById('layer-select');
        if (layerSelect) layerSelect.value = 'migration';
      });
    }
  }
}
