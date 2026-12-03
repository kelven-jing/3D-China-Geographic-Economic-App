// pictograms.js - Isotype 象形统计图谱与微观生计标尺 (Mineral Editorial POS-01)
import {
  HOUSING_BENCHMARK_2024,
  NATIONAL_INCOME_DATA
} from '../data/provinces-data.js';
import { isEn, getProvinceShortName, t } from '../i18n/i18n.js';

const QUINTILE_EN_MAP = {
  '低收入20%家庭': 'Bottom 20%',
  '中等偏下20%': 'Lower-Mid 20%',
  '中间20%': 'Middle 20%',
  '中等偏上20%': 'Upper-Mid 20%',
  '高收入20%家庭': 'Top 20%'
};

function getQuintileLabel(zhLabel) {
  return isEn() ? (QUINTILE_EN_MAP[zhLabel] || zhLabel) : zhLabel;
}

const HU_LINE_EN = {
  '西藏': { sideLabel: 'NW Half: Tibetan Alpine Eco-Barrier', ratioNote: '~13% area, 0.26% population', insight: 'At 4,000m+ mean elevation (<3 people/km²), steep clinic and road upkeep relies fundamentally on central fiscal transfers.' },
  '新疆': { sideLabel: 'NW Half: Oasis Farming & Eurasian Gate', ratioNote: '1/6 land area, ~1.8% population', insight: 'Population clusters inside ~5% irrigated oasis belts framed by three mountain ranges and two vast desert basins.' },
  '青海': { sideLabel: 'NW Half: Water Tower Sanjiangyuan Zone', ratioNote: 'Three Rivers Source, <9/km²', insight: 'Over 80% sits under strict ecological protection while >50% of residents cluster in the narrow Xining-Haidong valley.' },
  '甘肃': { sideLabel: 'Straddle Hub: Hexi & Loess Transition', ratioNote: 'Arid corridor to monsoon belt', insight: 'Spans 1,600 km linking dry Gobi oases in the northwest with monsoon farming valleys in the southeast.' },
  '内蒙古': { sideLabel: 'Straddle Corridor: Steppe & Energy Grid', ratioNote: '29° longitude east-west gradient', insight: 'Forest-steppe east transitions into arid desert energy hubs west, with population density thinning steadily westward.' },
  '宁夏': { sideLabel: 'NW Half: Yellow River Irrigated Oasis', ratioNote: '>60% live in canal zones', insight: 'Yellow River irrigation carves a fertile oasis belt alongside decades of dry-hill ecological resettlement from Xihaigu.' },
  '广东': { sideLabel: 'SE Half: #1 Factory & Population Hub', ratioNote: 'Nearly 9% of China’s residents', insight: 'Anchors the Pearl River Delta megacity cluster with >20M inter-provincial workers fueling electronics and EV lines.' },
  '四川': { sideLabel: 'Straddle Hinge: Basin & Highland Step', ratioNote: 'Dense basin vs. alpine west', insight: 'Chengdu Plain exceeds 600 people/km² while western Garze/Aba plateaus remain sparsely populated.' },
  '黑龙江': { sideLabel: 'Hu Line North Anchor: Granary & Oil Belt', ratioNote: 'Heihe origin; acute aging', insight: 'Heihe anchors the northern end of the Hu Line—feeding China from black-soil plains amid steep youth out-migration.' },
  '贵州': { sideLabel: 'SE Half: Karst Gorges & Cloud Hub', ratioNote: '92.5% mountains & hills', insight: 'Mega canyon bridges overcame karst isolation while cool hydro supports data hubs, yet rural incomes trail national means.' },
  '河南': { sideLabel: 'SE Half: Central Granary & Labor Source', ratioNote: '~100M residents, tight farmland', insight: 'Supplies 28% of China’s wheat while dispatching millions of workers to coastal construction and factory lines.' },
  '上海': { sideLabel: 'SE Half: High-Density Global Core', ratioNote: '>3,800 residents/km²', insight: 'High service productivity draws millions of younger non-hukou workers while registered residents face 37.4% aging.' }
};

const URBANIZATION_BENCHMARK_2024 = {
  "上海": 89.5, "北京": 87.8, "天津": 85.3, "广东": 75.4, "江苏": 75.0,
  "浙江": 74.2, "辽宁": 73.2, "福建": 71.0, "重庆": 71.7, "山东": 65.5,
  "湖北": 65.0, "陕西": 64.8, "内蒙古": 68.6, "黑龙江": 66.2, "吉林": 64.1,
  "四川": 59.5, "河南": 58.1, "河北": 62.0, "安徽": 61.5, "湖南": 61.3,
  "江西": 62.1, "山西": 64.0, "海南": 62.5, "宁夏": 66.3, "青海": 61.8,
  "新疆": 58.5, "贵州": 55.5, "广西": 56.2, "云南": 52.5, "甘肃": 55.0,
  "西藏": 37.2, "香港": 100.0, "澳门": 100.0, "台湾": 88.0
};

const YOUTH_RATE_BENCHMARK = {
  "西藏": 24.5, "贵州": 23.9, "河南": 23.1, "广西": 23.6, "青海": 20.8,
  "江西": 20.7, "海南": 20.0, "广东": 18.8, "新疆": 22.5, "云南": 19.6,
  "宁夏": 20.4, "安徽": 19.2, "湖南": 19.5, "福建": 19.3, "河北": 20.2,
  "山东": 18.8, "山西": 16.3, "四川": 16.1, "陕西": 17.3, "重庆": 15.9,
  "湖北": 16.3, "江苏": 15.2, "浙江": 13.4, "内蒙古": 14.0, "吉林": 11.7,
  "黑龙江": 10.3, "辽宁": 11.1, "天津": 13.5, "北京": 10.4, "上海": 9.8,
  "甘肃": 19.4, "香港": 11.5, "澳门": 13.2, "台湾": 12.4
};

const NATIONAL_BASELINES = {
  totalPopulation: 140967,
  provincialAvgPop: 4146,
  urbanizationRate: 66.2,
  agingRate60: 21.1,
  unHealthyHousingMaxYears: 6.0
};

const HU_LINE_MAPPING = {
  "西藏": {
    side: "northwest",
    sideLabel: "西北半壁：青藏高寒生态屏障区",
    ratioNote: "国土约13%，人口占全国0.26%",
    insight: "地处世界屋脊与青藏高原核心，平均海拔超 4000 米。极低人口密度（不足 3 人/km²）使干线交通与公共医疗人均维保边际成本极高，中央转移支付为民生底线关键基石。"
  },
  "新疆": {
    side: "northwest",
    sideLabel: "西北半壁：绿洲农业与陆路枢纽",
    ratioNote: "国土占全国1/6，人口占比约1.8%",
    insight: "三山夹两盆的典型绿洲聚落格局。常住人口高度集聚于约占全区面积 5% 的水源绿洲带，人均水土资源与新能源潜能丰厚。"
  },
  "青海": {
    side: "northwest",
    sideLabel: "西北半壁：中华水塔生态保护区",
    ratioNote: "三江之源，密度不足9人/km²",
    insight: "作为长江、黄河、澜沧江发源地，全省超 80% 区域划入生态保护红线。人口高度集聚于湟水谷地狭长廊道。"
  },
  "甘肃": {
    side: "straddle",
    sideLabel: "跨线枢纽：河西走廊与黄土高原过渡带",
    ratioNote: "纵贯干旱荒漠与季风湿润带",
    insight: "狭长地貌横跨 1600 公里。东南部连接季风农耕区，西北部河西走廊深入内陆干旱戈壁，兼具生态防护与交通咽喉功能。"
  },
  "内蒙古": {
    side: "straddle",
    sideLabel: "跨线走廊：草原屏障与能源腹地",
    ratioNote: "跨越 29 个经度，自东向西梯级递减",
    insight: "东部森林草原水草丰茂，中西部转为典型干旱荒漠，人口自东向西呈显著梯度递减。"
  },
  "宁夏": {
    side: "northwest",
    sideLabel: "西北半壁：引黄灌溉绿洲",
    ratioNote: "黄河灌区承载超 60% 人口",
    insight: "得益于引黄灌溉形成西北罕见农耕绿洲，南部山区历经大规模生态移民重塑了人口格局。"
  },
  "广东": {
    side: "southeast",
    sideLabel: "东南半壁：制造业与人口第一枢纽",
    ratioNote: "集聚全国近 9% 常住人口",
    insight: "坐拥珠三角超级城市群，全省跨省流入务工人员超 2000 万，年轻劳动力集聚支撑电子与先进制造业集群。"
  },
  "四川": {
    side: "straddle",
    sideLabel: "跨线交汇：成都盆地与川西高原阶梯",
    ratioNote: "盆地高密聚落与川西高寒峡谷并存",
    insight: "地处胡焕庸线西南端附近。盆地内成都平原人口密度超 600 人/km²，而川西高原高寒藏区密度极低，省内生态与经济落差显著。"
  },
  "黑龙江": {
    side: "southeast",
    sideLabel: "胡焕庸线东北起点：粮仓与老工业基地",
    ratioNote: "黑河为线起点，面临深度老龄化",
    insight: "黑河（瑷珲）即胡焕庸线东北起点。黑土地构筑国家粮食安全压舱石，同时面临资源枯竭、深度老龄化与青壮年南迁压力。"
  },
  "贵州": {
    side: "southeast",
    sideLabel: "东南半壁：喀斯特山地与算力基地",
    ratioNote: "山地丘陵占全省 92.5%",
    insight: "以特大桥梁网络打破山地交通闭塞，依托凉爽气候与水电发展大数据算力枢纽，但地方债务与就业吸纳仍存约束。"
  },
  "河南": {
    side: "southeast",
    sideLabel: "东南半壁：中原农区与劳务输出大省",
    ratioNote: "常住人口近亿，耕地负荷较紧",
    insight: "国家重要粮食产区，常年向珠三角、长三角输送千万级建筑与制造产业工人。"
  },
  "上海": {
    side: "southeast",
    sideLabel: "东南半壁：高密度特大城市极核",
    ratioNote: "人口密度超 3800 人/km²",
    insight: "高度集约的现代都市经济体，依赖青年人才与服务业劳动力流入，户籍公共服务与老龄化张力突出。"
  }
};

/**
 * 标准 30 年期商业按揭等额本息含息测算 (首付 30%，贷款 70%，年利率 3.30%)
 */
function calculateMortgageMetrics(totalHomePrice, medianMonthlyIncome, annualRate = 0.033, years = 30) {
  const months = years * 12;
  const downPayment = totalHomePrice * 0.3;
  const loanPrincipal = totalHomePrice * 0.7;
  const r = annualRate / 12;
  const factor = Math.pow(1 + r, months);
  const exactMonthly = loanPrincipal * ((r * factor) / (factor - 1));
  const monthlyMortgage = Math.round(exactMonthly);
  const totalInterest = Math.max(0, Math.round(exactMonthly * months - loanPrincipal));
  const totalCostWithInterest = Math.round(totalHomePrice + totalInterest);
  const ratioOfIncome = Math.round((monthlyMortgage / Math.max(1, medianMonthlyIncome)) * 100);

  return {
    downPaymentWan: (downPayment / 10000).toFixed(1),
    loanWan: (loanPrincipal / 10000).toFixed(1),
    interestWan: (totalInterest / 10000).toFixed(1),
    totalCostWan: (totalCostWithInterest / 10000).toFixed(1),
    monthlyMortgage,
    ratioOfIncome
  };
}

function createHumanIconSvg(color = '#0F6B5E', size = 18, title = '') {
  return `
    <svg class="isotype-icon human-icon" viewBox="0 0 24 24" width="${size}" height="${size}"
         fill="${color}" role="img" aria-label="${title}" title="${title}">
      <circle cx="12" cy="4" r="2.8"/>
      <path d="M7.5 9.5c0-.8.7-1.5 1.5-1.5h6c.8 0 1.5.7 1.5 1.5v6c0 .5-.4.9-.9.9h-1.1V22c0 .6-.4 1-1 1h-1.5c-.6 0-1-.4-1-1v-4.8h-.8V22c0 .6-.4 1-1 1H7.7c-.6 0-1-.4-1-1v-5.6H5.6c-.5 0-.9-.4-.9-.9v-6z"/>
    </svg>
  `;
}

function createCoinSvg(color = '#B45309', size = 18, title = '') {
  return `
    <svg class="isotype-icon coin-icon" viewBox="0 0 24 24" width="${size}" height="${size}"
         fill="${color}" role="img" aria-label="${title}" title="${title}">
      <circle cx="12" cy="12" r="10" fill="none" stroke="${color}" stroke-width="2"/>
      <circle cx="12" cy="12" r="7.5" fill="${color}" fill-opacity="0.14"/>
      <path d="M8.5 8.5L11 13v4h2v-4l2.5-4.5h-2.1L12 11.2 10.6 8.5H8.5z" fill="${color}"/>
    </svg>
  `;
}

export class PictogramRenderer {
  /**
   * 1. 高精度 Isotype 人口阵列与社会结构图谱 (1 人形剪影 = 100 万人，16 列矩阵)
   */
  static renderPopulationIsotype(p) {
    const en = isEn();
    const d = p.demographics || {};
    const popTotal = d.population2024 || 1000;
    const provName = p.name;
    const provDisp = getProvinceShortName(provName);

    const scaleUnit = 100;
    const count = popTotal / scaleUnit;
    const cols = 16;
    const rows = Math.ceil(count / cols);
    const fullIcons = Math.floor(count);
    const partialFraction = count - fullIcons;

    const natAvgPop = NATIONAL_BASELINES.provincialAvgPop;
    const popVsNatRatio = +(popTotal / natAvgPop).toFixed(2);
    const popVsNatPercent = Math.round((popTotal / natAvgPop - 1) * 100);

    const rawHu = HU_LINE_MAPPING[provName] || {
      side: "southeast",
      sideLabel: "东南半壁：人口高密承载区",
      ratioNote: "处于 94.2% 人口集聚带",
      insight: `${provName}位于胡焕庸线东南侧，农耕与城镇化基础扎实，公共基础设施协作便利，但人均耕地与生态空间承载压力相对偏高。`
    };
    const huEn = en ? (HU_LINE_EN[provName] || {
      sideLabel: 'SE Half: High-Density Belt',
      ratioNote: 'Inside 94.2% population zone',
      insight: `${provDisp} lies southeast of the Hu Line, pairing monsoon farmland and denser urban grids with tighter per-capita land capacity.`
    }) : null;
    const huLineInfo = en ? { ...rawHu, ...huEn } : rawHu;

    const agingRate = d.agingRate60 || 20.0;
    const youthRate = YOUTH_RATE_BENCHMARK[provName] || Math.max(10, +(28 - agingRate * 0.6).toFixed(1));
    const workingRate = Math.max(40, +(100 - agingRate - youthRate).toFixed(1));

    const popYouth = Math.round(popTotal * (youthRate / 100));
    const popWorking = Math.round(popTotal * (workingRate / 100));
    const popAging = Math.round(popTotal * (agingRate / 100));

    const urbanRate = URBANIZATION_BENCHMARK_2024[provName] || 65.0;
    const ruralRate = +(100 - urbanRate).toFixed(1);
    const popUrban = Math.round(popTotal * (urbanRate / 100));
    const popRural = Math.round(popTotal * (ruralRate / 100));

    const svgWidth = 368;
    const svgHeight = rows * 29 + 6;
    let svgIcons = '';

    for (let i = 0; i < Math.ceil(count); i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * 23 + 4;
      const y = row * 29 + 3;
      const fraction = Math.min(1, count - i);
      const isPartial = fraction < 1;
      const op = isPartial ? Math.max(0.18, fraction).toFixed(2) : '1';
      const tip = en
        ? (isPartial ? `Partial unit: ~${(fraction).toFixed(2)}M (${Math.round(fraction * 100)}% opacity)` : `Unit #${i + 1}: 1M residents`)
        : (isPartial ? `末端剪影代表约 ${Math.round(fraction * 100)} 万人（透明度 ${Math.round(fraction * 100)}%）` : `第 ${i + 1} 个剪影：代表 100 万人`);

      svgIcons += `
        <g transform="translate(${x}, ${y})" fill="#0F6B5E" opacity="${op}">
          <title>${tip}</title>
          <circle cx="7" cy="4" r="3"/>
          <rect x="2" y="9" width="10" height="9" rx="3"/>
          <rect x="3" y="15" width="3" height="10" rx="1"/>
          <rect x="8" y="15" width="3" height="10" rx="1"/>
        </g>
      `;
    }

    const youthIcons = Math.round((youthRate / 100) * 20);
    const agingIcons = Math.round((agingRate / 100) * 20);
    const workingIcons = Math.max(1, 20 - youthIcons - agingIcons);

    let ageRatioIconsHtml = '';
    for (let i = 0; i < youthIcons; i++) {
      const lbl = en ? 'Ages 0-14' : '0-14岁少儿';
      ageRatioIconsHtml += `<span class="human-figure-wrapper" title="${lbl}">${createHumanIconSvg('#64748B', 17, lbl)}</span>`;
    }
    for (let i = 0; i < workingIcons; i++) {
      const lbl = en ? 'Working age 15-59' : '15-59岁劳动主力';
      ageRatioIconsHtml += `<span class="human-figure-wrapper" title="${lbl}">${createHumanIconSvg('#0F6B5E', 17, lbl)}</span>`;
    }
    for (let i = 0; i < agingIcons; i++) {
      const lbl = en ? 'Aged 60+' : '60岁及以上人口';
      ageRatioIconsHtml += `<span class="human-figure-wrapper" title="${lbl}">${createHumanIconSvg('#B45309', 17, lbl)}</span>`;
    }

    const urbanIcons = Math.round((urbanRate / 100) * 20);
    const ruralIcons = Math.max(1, 20 - urbanIcons);

    let urbanRatioIconsHtml = '';
    for (let i = 0; i < urbanIcons; i++) {
      const lbl = en ? 'Urban residents' : '城镇常住居民';
      urbanRatioIconsHtml += `<span class="human-figure-wrapper" title="${lbl}">${createHumanIconSvg('#0F6B5E', 17, lbl)}</span>`;
    }
    for (let i = 0; i < ruralIcons; i++) {
      const lbl = en ? 'Rural residents' : '乡村常住人口';
      urbanRatioIconsHtml += `<span class="human-figure-wrapper" title="${lbl}">${createHumanIconSvg('#B45309', 17, lbl)}</span>`;
    }

    const urbanDelta = +(urbanRate - NATIONAL_BASELINES.urbanizationRate).toFixed(1);
    const urbanDeltaTag = urbanDelta >= 0
      ? `<span class="tone-teal">${en ? `+${urbanDelta}% vs. National Mean` : `高于全国均值 +${urbanDelta}%`}</span>`
      : `<span class="tone-ochre">${en ? `${urbanDelta}% vs. National Mean` : `低于全国均值 ${urbanDelta}%`}</span>`;

    const isNorthwest = huLineInfo.side === 'northwest';

    return `
      <section class="editorial-section isotype-container population-pictogram">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Population Isotype Matrix & Structure' : '人口规模体量与社会结构图谱'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_CENSUS_7">${t('sourceTag')}</button>
        </div>

        <div class="isotype-header">
          <span class="editorial-note">${en ? '1 figure = 1M residents (16-column grid)' : '每 1 人形剪影代表 100 万常住人口（16 列矩阵）'}</span>
          <span class="isotype-scale-note">${en ? `vs. Prov Avg: ${popVsNatPercent >= 0 ? `+${popVsNatPercent}%` : `${popVsNatPercent}%`} (${popVsNatRatio}×)` : `省均值对比：${popVsNatPercent >= 0 ? `+${popVsNatPercent}%` : `${popVsNatPercent}%`} (省均 ${popVsNatRatio} 倍)`}</span>
        </div>

        <div class="isotype-section">
          <div class="isotype-section-label">
            <span>${en ? `Resident Total: <strong class="font-mono">${(popTotal / 100).toFixed(2)}M</strong>` : `常住总人口：<strong class="font-mono">${popTotal.toLocaleString()}</strong> 万人 (${(popTotal / 10000).toFixed(2)} 亿人)`}</span>
            <span class="editorial-note">${en ? `${fullIcons} full${partialFraction > 0 ? ' + 1 partial unit' : ' units'}` : `${fullIcons} 个完整剪影${partialFraction > 0 ? ' + 1 个余量浅色剪影' : ''}`}</span>
          </div>

          <div class="isotype-plot-well">
            <svg viewBox="0 0 ${svgWidth} ${svgHeight}" class="isotype-svg" role="img" aria-label="${en ? `${provDisp} 2024 population ${(popTotal / 100).toFixed(2)}M` : `${provName}2024年常住人口${popTotal}万人，每个剪影代表100万人`}">
              ${svgIcons}
            </svg>
          </div>

          <div class="isotype-baseline-row">
            <span>${en ? '34-Region Avg Baseline: <strong>41.46M</strong> (~41.5 units)' : '全国 34 省区人口均值基准：<strong>4,146 万人</strong>（约 41.5 个剪影）'}</span>
            <span class="font-mono ${popVsNatPercent >= 0 ? 'tone-teal' : 'tone-ochre'}">${popVsNatRatio}× ${en ? 'Avg' : '省均'}</span>
          </div>
        </div>

        <div class="editorial-callout ${isNorthwest ? 'warn' : ''}">
          <div><strong>${huLineInfo.sideLabel}</strong> (${huLineInfo.ratioNote})</div>
          <div>${huLineInfo.insight}</div>
        </div>

        <div class="isotype-section">
          <div class="isotype-section-label">
            <span>${en ? 'Urban-Rural Split (20 units, 5% each)' : '城乡常住人口分布（20 格比例条，每格 5%）'}</span>
            <span class="editorial-note">${urbanDeltaTag}</span>
          </div>
          <div class="isotype-row" aria-label="${en ? 'Urban vs rural split' : '城乡人口比例'}">
            ${urbanRatioIconsHtml}
          </div>
          <div class="isotype-legend-row">
            <span class="isotype-legend-item"><span class="legend-dot teal"></span>${en ? `Urban ${urbanRate}% (${(popUrban / 100).toFixed(1)}M)` : `城镇常住 ${urbanRate}%（${popUrban}万人）`}</span>
            <span class="isotype-legend-item"><span class="legend-dot ochre"></span>${en ? `Rural ${ruralRate}% (${(popRural / 100).toFixed(1)}M)` : `乡村常住 ${ruralRate}%（${popRural}万人）`}</span>
            <span class="isotype-legend-item"><span class="legend-dot muted"></span>${en ? 'China Urban Mean 66.2%' : '全国城镇化率均值 66.2%'}</span>
          </div>
        </div>

        <div class="isotype-section">
          <div class="isotype-section-label">
            <span>${en ? 'Age Tiers (Youth, Working-Age, Seniors)' : '年龄三段结构（少儿、劳动主力、银发长者）'}</span>
            <span class="editorial-note">${en ? 'National 60+ ~21.1%–23.0%' : '全国 60+ 占比基准约 21.1%–23.0%'}</span>
          </div>
          <div class="isotype-row" aria-label="${en ? 'Three-tier age distribution' : '年龄三段分布'}">
            ${ageRatioIconsHtml}
          </div>
          <div class="isotype-legend-row">
            <span class="isotype-legend-item"><span class="legend-dot slate"></span>${en ? `0–14: ${youthRate}% (${(popYouth / 100).toFixed(1)}M)` : `0–14 岁 ${youthRate}%（${popYouth}万）`}</span>
            <span class="isotype-legend-item"><span class="legend-dot teal"></span>${en ? `15–59: ${workingRate}% (${(popWorking / 100).toFixed(1)}M)` : `15–59 岁 ${workingRate}%（${popWorking}万）`}</span>
            <span class="isotype-legend-item"><span class="legend-dot ochre"></span>${en ? `60+: ${agingRate}% (${(popAging / 100).toFixed(1)}M)` : `60 岁以上 ${agingRate}%（${popAging}万）`}</span>
          </div>
        </div>
      </section>
    `;
  }

  /**
   * 2. 交互式住宅面积测算滑块与工时标尺 (30㎡ ~ 150㎡)
   */
  static renderHousingAffordability(p, deep) {
    const provName = p.name;
    const l = p.livelihood || {};

    let avgPrice = l.housingPrice2024 || HOUSING_BENCHMARK_2024[provName] || 8000;
    if (deep?.timeseries?.housing?.avgPrice) {
      const tsPrices = deep.timeseries.housing.avgPrice.filter(x => x !== null && x !== undefined);
      if (tsPrices.length > 0) avgPrice = tsPrices[tsPrices.length - 1];
    }

    const defaultArea = 70;
    const totalHomePrice = avgPrice * defaultArea;
    const totalHomePriceWan = (totalHomePrice / 10000).toFixed(1);

    const medianAnnualIncome = l.medianIncomeUrban ||
      Math.round((l.disposableIncome2025 || l.urbanIncome2024 || 48000) * 0.85);
    const medianMonthlyIncome = Math.round(medianAnnualIncome / 12);

    const yearsNeeded = +(totalHomePrice / medianAnnualIncome).toFixed(1);
    const monthsNeeded = Math.round(totalHomePrice / medianMonthlyIncome);
    const totalLaborHours = Math.round(yearsNeeded * 2200);

    const unHealthyMax = NATIONAL_BASELINES.unHealthyHousingMaxYears;
    const isOverBurden = yearsNeeded > unHealthyMax;
    const burdenMultiplier = +(yearsNeeded / unHealthyMax).toFixed(1);

    const displayBlocksCount = Math.min(32, Math.max(8, Math.ceil(yearsNeeded)));
    let bricksHtml = '';
    for (let yr = 1; yr <= displayBlocksCount; yr++) {
      let cls = 'healthy';
      if (yr > Math.ceil(yearsNeeded)) cls = 'future';
      else if (yr > 6) cls = 'over';
      bricksHtml += `<div class="affordability-brick ${cls}">${yr}</div>`;
    }

    const en = isEn();
    const mortgage = calculateMortgageMetrics(totalHomePrice, medianMonthlyIncome);
    const fmtWan = (wan) => en ? `${Math.round(Number(wan) * 10).toLocaleString()}k` : wan;
    const wanUnit = en ? ' RMB' : ' 万元';

    return `
      <section class="editorial-section isotype-container affordability-block">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Apartment Size Simulator & Labor-Hours Scale' : '住宅面积情景模拟与生存工时标尺'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_YB_HOUSE">${t('sourceTag')}</button>
        </div>

        <p class="editorial-note">
          ${en
            ? 'Benchmarked to local urban median annual income: 1 brick = 1 full year of gross earnings spent exclusively on housing (green = 1-6 yr UN-Habitat norm).'
            : '以当地城镇劳动者年中位收入为基准，1 块积木代表不吃不喝 1 年纯劳动收入（绿色为 1–6 年联合国健康基准）。'}
        </p>

        <div class="housing-slider-box">
          <div class="housing-slider-top">
            <label for="housing-area-input">
              ${en ? 'Floor Area:' : '假设建筑面积：'}<strong class="housing-calc-area">${defaultArea}</strong> ${en ? 'sqm' : '平方米'}
            </label>
            <span class="editorial-note font-mono">${en ? `Avg ¥${avgPrice.toLocaleString()}/sqm` : `参考均价 ¥${avgPrice.toLocaleString()} 元/㎡`}</span>
          </div>

          <input type="range"
                 id="housing-area-input"
                 class="housing-area-slider"
                 min="30"
                 max="150"
                 step="5"
                 value="70"
                 data-avg-price="${avgPrice}"
                 data-median-income="${medianAnnualIncome}"
                 data-prov="${provName}" />

          <div class="housing-slider-labels">
            <span>30㎡</span>
            <span>50㎡</span>
            <span>70㎡</span>
            <span>90㎡</span>
            <span>120㎡</span>
            <span>150㎡</span>
          </div>

          <div class="housing-preset-strip">
            <button type="button" class="housing-preset-btn" data-area="30">${en ? '30㎡ Studio' : '30㎡ 极简'}</button>
            <button type="button" class="housing-preset-btn" data-area="50">${en ? '50㎡ Compact' : '50㎡ 紧凑'}</button>
            <button type="button" class="housing-preset-btn active" data-area="70">${en ? '70㎡ Starter' : '70㎡ 刚需'}</button>
            <button type="button" class="housing-preset-btn" data-area="90">${en ? '90㎡ Family' : '90㎡ 改善'}</button>
            <button type="button" class="housing-preset-btn" data-area="120">${en ? '120㎡ Spacious' : '120㎡ 宽适'}</button>
          </div>
        </div>

        <div class="affordability-metric-grid">
          <div class="isotype-metric">
            <span class="metric-label">${en ? 'Est. Home Price' : '测算总房款'}</span>
            <span class="metric-val tone-teal"><span class="housing-calc-price">¥${fmtWan(totalHomePriceWan)}</span>${wanUnit}</span>
            <span class="metric-sub">${en ? `Mean ¥${avgPrice.toLocaleString()}/㎡` : `均价 ¥${avgPrice.toLocaleString()}/㎡`}</span>
          </div>
          <div class="isotype-metric">
            <span class="metric-label">${en ? 'Median Annual Wage' : '年中位劳动收入'}</span>
            <span class="metric-val">${en ? `¥${(medianAnnualIncome / 1000).toFixed(1)}k RMB` : `¥${(medianAnnualIncome / 10000).toFixed(2)} 万元`}</span>
            <span class="metric-sub">${en ? `~¥${medianMonthlyIncome.toLocaleString()}/mo` : `月均 ¥${medianMonthlyIncome.toLocaleString()} 元`}</span>
          </div>
          <div class="isotype-metric">
            <span class="metric-label">${en ? 'Gross Work Years' : '纯劳动付出年限'}</span>
            <span class="metric-val ${isOverBurden ? 'tone-ochre' : 'tone-teal'}">
              <span class="housing-calc-years">${yearsNeeded}</span> ${en ? 'Yrs' : '年'}
            </span>
            <span class="metric-sub">
              <span class="housing-calc-months">${monthsNeeded}</span> ${en ? 'mos' : '月'} / <span class="housing-calc-hours">${totalLaborHours.toLocaleString()}</span> ${en ? 'hrs' : '工时'}
            </span>
          </div>
        </div>

        <div class="mini-house-visualizer">
          <div class="bricks-wall housing-calc-bricks">
            ${bricksHtml}
          </div>
          <div class="bricks-status-bar">
            <span class="housing-calc-un-tag">
              ${en
                ? (isOverBurden ? `Exceeds UN-Habitat 6-yr healthy ceiling by ${burdenMultiplier}×` : 'Within UN-Habitat 3-6 yr affordability range')
                : (isOverBurden ? `当前情景超出联合国人居署健康基准（6年）${burdenMultiplier} 倍` : '当前情景处于联合国人居署健康基准（3至6年）内')}
            </span>
          </div>
        </div>

        <div class="editorial-callout housing-mortgage-callout ${mortgage.ratioOfIncome > 50 ? 'warn' : ''}">
          <div>
            <strong>${en ? '30-Yr Amortized Mortgage Incl. Interest (30% Down, 70% Loan at 3.30% APR):' : '30 年商贷等额本息含息推算（首付三成，贷款七成，年利率 3.30%）：'}</strong>
            ${en ? 'Down payment ' : '首付 '}<strong class="font-mono">¥<span class="housing-calc-down">${fmtWan(mortgage.downPaymentWan)}</span>${wanUnit}</strong>${en ? ', loan ' : '，贷款 '}<strong class="font-mono">¥<span class="housing-calc-loan">${fmtWan(mortgage.loanWan)}</span>${wanUnit}</strong>${en ? '; monthly payment ~' : '；月供约 '}<strong class="font-mono">¥<span class="housing-calc-mortgage">${mortgage.monthlyMortgage.toLocaleString()}</span>${en ? '/mo' : ' 元'}</strong> (${en ? 'takes ~' : '占单人月中位收入约 '}<strong class="font-mono"><span class="housing-calc-mortgage-ratio">${mortgage.ratioOfIncome}</span>%</strong>${en ? ' of median monthly pay' : ''}).
          </div>
          <div>
            ${en ? '30-yr cumulative interest ~' : '30 年累计利息约 '}<strong class="font-mono">¥<span class="housing-calc-interest">${fmtWan(mortgage.interestWan)}</span>${wanUnit}</strong> (${en ? 'total cost incl. down + principal + interest ~' : '含息购房总成本约 '}<strong class="font-mono">¥<span class="housing-calc-total-cost">${fmtWan(mortgage.totalCostWan)}</span>${wanUnit}</strong>).
          </div>
          <div class="editorial-note">
            ${en
              ? 'Standard 30-year 3.30% equal-installment compound mortgage on provincial avg price (excludes deed tax & fit-out); city and HPF blended rates vary.'
              : '按全省商品住宅均价及 30 年期商业按揭年利率 3.30% 等额本息复利公式计算（不含契税及装修）；实际各城市与公积金组合利率存在差异。'}
          </div>
        </div>
      </section>
    `;
  }

  /**
   * 3. “放在同一把尺子上”：省份与全国收入五等份对比 (年 / 月 / 日切换)
   */
  static renderIncomeComparison(p) {
    const en = isEn();
    const provName = p.name;
    const provDisp = getProvinceShortName(provName);
    const l = p.livelihood || {};
    const annual = l.disposableIncome2025 || l.urbanIncome2024 || 43377;
    const natQuintiles = NATIONAL_INCOME_DATA.quintiles;
    const natMean = NATIONAL_INCOME_DATA.meanIncome;

    const defaultDivisor = 12;
    const defaultUnit = en ? 'Mo' : '月';

    const rows = [
      ...natQuintiles.map(q => ({ label: getQuintileLabel(q.label), value: q.value, kind: 'quintile' })),
      { label: en ? 'China All Residents' : '全国全体居民', value: natMean, kind: 'mean' },
      { label: en ? `${provDisp} Mean` : `${provName}全体居民`, value: annual, kind: 'selected' }
    ];

    const svgHtml = PictogramRenderer.generateComparisonSvg(rows, annual, defaultDivisor, defaultUnit);
    const ratioToNat = +(annual / natMean).toFixed(2);

    return `
      <section class="editorial-section comparison-story">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? `${provDisp} vs. National Income Quintiles (2025)` : `${provName}与全国收入五等份横向校准 (2025)`}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_2025_COMM">${t('sourceTag')}</button>
        </div>

        <div class="unit-switch" data-prov="${provName}" data-annual="${annual}">
          <button type="button" class="unit-switch-btn" data-unit="${en ? 'Yr' : '年'}" data-divisor="1">${en ? 'Yr' : '年'}</button>
          <button type="button" class="unit-switch-btn active" data-unit="${en ? 'Mo' : '月'}" data-divisor="12" aria-pressed="true">${en ? 'Mo' : '月'}</button>
          <button type="button" class="unit-switch-btn" data-unit="${en ? 'Day' : '日'}" data-divisor="365">${en ? 'Day' : '日'}</button>
        </div>

        <div class="comparison-headline">
          <strong class="comparison-headline-val">${Math.round(annual / defaultDivisor).toLocaleString()}</strong>
          <span class="comparison-headline-unit">${en ? `RMB / Person / ${defaultUnit}` : `元 / 人 / ${defaultUnit}`}</span>
        </div>

        <div class="comparison-chart-container">
          ${svgHtml}
        </div>

        <p class="editorial-note">
          <strong>${en ? `${provDisp} per-capita disposable income equals ${ratioToNat}× the national mean.` : `${provName}全体居民人均可支配收入约为全国均值的 ${ratioToNat} 倍。`}</strong>
          ${en
            ? 'Quintiles divide 160k surveyed households evenly into 20% brackets; monthly/daily values prorate annual totals.'
            : '五等份按家庭人均收入由低到高均分，月值与日值为年度数据的时间尺度折算，并非实测月薪或日薪。'}
        </p>
      </section>
    `;
  }

  /**
   * 生成同一把尺子 SVG
   */
  static generateComparisonSvg(rows, annual, divisor, unit) {
    const max = Math.max(110000, annual);
    const w = 420;
    const left = 112;
    const right = 352;
    const top = 26;
    const rowH = 28;
    const totalHeight = rows.length * rowH + 10;

    let gridLinesSvg = '';
    for (const v of [0, 50000, 100000]) {
      const x = left + (v / max) * (right - left);
      gridLinesSvg += `
        <line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="14" y2="${top + (rows.length - 1) * rowH + 6}" stroke="#E5E9F0" stroke-dasharray="${v ? '3 4' : 'none'}" stroke-width="1" />
        <text x="${x.toFixed(1)}" y="10" text-anchor="middle" fill="#64748B" font-size="9.5" font-family="var(--font-mono)">
          ${Math.round(v / divisor).toLocaleString()}
        </text>
      `;
    }

    let rowsSvg = '';
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      const x = left + (r.value / max) * (right - left);
      const isSelected = r.kind === 'selected';
      const isMean = r.kind === 'mean';
      const color = isSelected ? '#B45309' : isMean ? '#182B49' : '#0F6B5E';
      const lineWidth = isSelected ? 4 : isMean ? 2.5 : 1.8;
      const dotRadius = isSelected ? 5 : isMean ? 4 : 3.2;
      const valStr = Math.round(r.value / divisor).toLocaleString();

      rowsSvg += `
        <text x="0" y="${y + 4}" fill="${isSelected ? '#B45309' : '#2B303A'}" font-size="11" font-weight="${isSelected ? '700' : '400'}">
          ${r.label}
        </text>
        <line x1="${left}" x2="${x.toFixed(1)}" y1="${y}" y2="${y}" stroke="${color}" stroke-width="${lineWidth}" stroke-linecap="round" />
        <circle cx="${x.toFixed(1)}" cy="${y}" r="${dotRadius}" fill="${color}" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="414" y="${y + 4}" text-anchor="end" fill="${color}" font-size="11" font-family="var(--font-mono)" font-weight="${isSelected ? '700' : '500'}">
          ${valStr}
        </text>
      `;
    });

    return `
      <svg viewBox="0 0 ${w} ${totalHeight}" class="comparison-svg" role="img" aria-label="居民可支配收入横向对比，单位元/人/${unit}">
        ${gridLinesSvg}
        ${rowsSvg}
      </svg>
    `;
  }

  /**
   * 4. 基层低收入劳动者月度资产负债表与现金流扣减账本
   */
  static renderLivingCostBreakdown(p) {
    const l = p.livelihood || {};

    let monthlyWage = l.migrantWorkerAvg;
    if (!monthlyWage) {
      if (l.minimumWageMonthly) {
        const raw = String(l.minimumWageMonthly);
        // 优先提取 "(约合 7000 元/月)" 或 "约合人民币 6150 元/月" 等显式月薪折算值，避免把区间 "1810 ~ 2030" 拼接成 18102030
        const equivMatch = raw.match(/约合(?:人民币)?\s*(\d{3,5})/);
        let minNum = 0;
        if (equivMatch) {
          minNum = parseInt(equivMatch[1], 10);
        } else {
          const nums = (raw.match(/\d{3,5}/g) || []).map(n => parseInt(n, 10)).filter(n => n >= 1000 && n <= 15000);
          if (nums.length >= 2) {
            minNum = Math.round((nums[0] + nums[1]) / 2);
          } else if (nums.length === 1) {
            minNum = nums[0];
          }
        }
        monthlyWage = Math.round((minNum || 1800) * 1.7);
      } else {
        monthlyWage = Math.round((l.disposableIncome2025 || l.urbanIncome2024 || 42000) / 12 * 0.72);
      }
    }

    const rentPercent = l.rentBurdenPercent || 25;
    const rentCost = Math.round(monthlyWage * (rentPercent / 100));

    const foodPercent = Math.max(22, Math.min(32, +(30 - (monthlyWage > 6000 ? 5 : 0)).toFixed(0)));
    const foodCost = Math.round(monthlyWage * (foodPercent / 100));

    const essentialPercent = 15;
    const essentialCost = Math.round(monthlyWage * (essentialPercent / 100));

    const totalCosts = rentCost + foodCost + essentialCost;
    const netSavings = Math.max(0, monthlyWage - totalCosts);
    const savingsPercent = Math.max(0, 100 - rentPercent - foodPercent - essentialPercent);

    const rentCoins = Math.round(rentPercent / 10);
    const foodCoins = Math.round(foodPercent / 10);
    const essentialCoins = Math.round(essentialPercent / 10);
    const savingsCoins = Math.max(0, 10 - rentCoins - foodCoins - essentialCoins);

    const en = isEn();
    let coinsHtml = '';
    for (let i = 0; i < rentCoins; i++) {
      const lbl = en ? 'Rent & Utilities' : '房租水电';
      coinsHtml += `<span class="isotype-coin" title="${lbl}">${createCoinSvg('#B45309', 18, lbl)}</span>`;
    }
    for (let i = 0; i < foodCoins; i++) {
      const lbl = en ? 'Basic Meals' : '基本伙食';
      coinsHtml += `<span class="isotype-coin" title="${lbl}">${createCoinSvg('#C8922A', 18, lbl)}</span>`;
    }
    for (let i = 0; i < essentialCoins; i++) {
      const lbl = en ? 'Transit, Telecom & Medical' : '交通通讯医疗';
      coinsHtml += `<span class="isotype-coin" title="${lbl}">${createCoinSvg('#64748B', 18, lbl)}</span>`;
    }
    for (let i = 0; i < savingsCoins; i++) {
      const lbl = en ? 'Monthly Net Savings' : '月末净结余';
      coinsHtml += `<span class="isotype-coin" title="${lbl}">${createCoinSvg('#0F6B5E', 18, lbl)}</span>`;
    }

    let fragilityLabel = en ? 'Acute Fragility (thin emergency buffer)' : '极高脆弱度（抗突发冲击空间微弱）';
    let isFragileWarn = true;
    if (netSavings >= 1200) {
      fragilityLabel = en ? 'Basic Cash Buffer (modest savings headroom)' : '具备基础缓冲（可留存小额储蓄）';
      isFragileWarn = false;
    } else if (netSavings >= 600) {
      fragilityLabel = en ? 'Moderate Fragility (tight balance; medical/layoff risk)' : '中度脆弱（单月弱平衡，大病及停工风险高）';
      isFragileWarn = true;
    }

    const balAfterRent = monthlyWage - rentCost;
    const balAfterFood = balAfterRent - foodCost;
    const balAfterEssential = balAfterFood - essentialCost;

    return `
      <section class="editorial-section isotype-container living-cost-block">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'Frontline Worker Monthly Cashflow Ledger' : '基层劳动者月度收支与现金流账本'}</h3>
          <span class="editorial-note font-mono">${en ? '1 token = 10% pay' : '1 枚代币 = 10% 月入'}</span>
        </div>

        <div class="cost-baseline-banner">
          <div>
            <div class="baseline-role">${en ? 'Estimated Monthly Take-Home (Factory / Courier / Cleaner)' : '一线普工、快递骑手与保洁等劳动者月薪推算'}</div>
            <div class="editorial-note">${en ? 'Benchmarked to monitored migrant wages or 1.7× statutory floor' : '基于务工监测均薪或最低工资基数测算'}</div>
          </div>
          <div class="baseline-num">¥${monthlyWage.toLocaleString()}${en ? '/mo' : ' 元/月'}</div>
        </div>

        <div class="coins-strip" aria-label="${en ? 'Monthly expense allocation' : '月薪开支分配比例'}">
          ${coinsHtml}
        </div>

        <div class="waterfall-ledger">
          <div class="waterfall-row">
            <span>${en ? '1. Rent & Utilities (urban-village room / shared flat)' : '1. 居住与水电燃气（城中村单间或合租）'}</span>
            <span class="waterfall-amount ochre">-¥${rentCost.toLocaleString()} (${rentPercent}%) | ${en ? 'Left' : '余'} ¥${balAfterRent.toLocaleString()}</span>
          </div>
          <div class="waterfall-row">
            <span>${en ? '2. Basic Daily Meals' : '2. 一日三餐基础伙食'}</span>
            <span class="waterfall-amount ochre">-¥${foodCost.toLocaleString()} (${foodPercent}%) | ${en ? 'Left' : '余'} ¥${balAfterFood.toLocaleString()}</span>
          </div>
          <div class="waterfall-row">
            <span>${en ? '3. Commute, Phone & Out-of-Pocket Clinic Costs' : '3. 交通工具维保、通讯及小额自付医疗'}</span>
            <span class="waterfall-amount muted">-¥${essentialCost.toLocaleString()} (${essentialPercent}%) | ${en ? 'Left' : '余'} ¥${balAfterEssential.toLocaleString()}</span>
          </div>
          <div class="waterfall-row final">
            <span>${en ? '4. Month-End Net Surplus (Savings / Remittance)' : '4. 月末可支配净结余（抗险储蓄或汇回老家）'}</span>
            <span class="waterfall-amount teal">¥${netSavings.toLocaleString()}${en ? '/mo' : ' 元/月'} (${savingsPercent}%)</span>
          </div>
        </div>

        <div class="editorial-callout ${isFragileWarn ? 'warn' : ''}">
          <div><strong>${fragilityLabel}</strong> (${en ? `~¥${netSavings.toLocaleString()}/mo margin` : `月均缓冲约 ¥${netSavings.toLocaleString()} 元`})</div>
          <div>
            ${en
              ? (netSavings < 800
                ? `After rigid rent and food outlays, only ~¥${netSavings.toLocaleString()} remains monthly—leaving minimal cushion against layoffs or medical shocks.`
                : `Moderate rent and local prices allow frontline workers to save roughly ¥${netSavings.toLocaleString()}/month for family support.`)
              : (netSavings < 800
                ? `扣除刚性房租与伙食后，劳动者每月仅余约 ¥${netSavings.toLocaleString()} 元防风险底资，难以承受停工待岗或家庭成员突发疾病支出。`
                : `当地房租与日常物价处于相对可控区间，一线劳动者每月可留存约 ¥${netSavings.toLocaleString()} 元用于赡养及储蓄。`)}
          </div>
        </div>
      </section>
    `;
  }

  /**
   * 5. 全国居民五等份可支配收入基准 (POS-01 表格 + 年/月/日交互标尺)
   */
  static renderNationalIncomeBaseline(defaultDivisor = 12, defaultUnit = '月') {
    const en = isEn();
    const natQuintiles = NATIONAL_INCOME_DATA.quintiles;
    const natMean = NATIONAL_INCOME_DATA.meanIncome;

    const rows = [
      ...natQuintiles.map(q => ({ label: getQuintileLabel(q.label), value: q.value, kind: 'quintile' })),
      { label: en ? 'National Mean' : '全国全体居民均值', value: natMean, kind: 'selected' }
    ];

    const svgHtml = PictogramRenderer.generateComparisonSvg(rows, natMean, defaultDivisor, defaultUnit);
    const lowVal = natQuintiles[0]?.value || 10150;
    const highVal = natQuintiles[natQuintiles.length - 1]?.value || 103778;
    const highLowRatio = +(highVal / lowVal).toFixed(2);

    const tableRowsHtml = natQuintiles.map(q => {
      const monthly = Math.round(q.value / 12);
      const vsMean = (q.value / natMean).toFixed(2);
      return `
        <tr>
          <td class="key-col">${getQuintileLabel(q.label)}</td>
          <td class="num-col">${q.value.toLocaleString()}</td>
          <td class="num-col">${monthly.toLocaleString()}</td>
          <td class="num-col">${vsMean}×</td>
        </tr>
      `;
    }).join('');

    const yrU = en ? 'Yr' : '年';
    const moU = en ? 'Mo' : '月';
    const dayU = en ? 'Day' : '日';

    return `
      <section class="editorial-section comparison-story national-income-scale-card">
        <div class="editorial-section-head">
          <h3 class="editorial-section-title">${en ? 'National Income Quintiles Benchmark (2025)' : '全国居民五等份人均可支配收入基准 (2025)'}</h3>
          <button type="button" class="source-ref-btn" data-source-key="NBS_2025_COMM">${t('sourceTag')}</button>
        </div>

        <table class="editorial-table">
          <thead>
            <tr>
              <th>${en ? 'Income Bracket' : '收入分组'}</th>
              <th class="num-col">${en ? 'Annual (RMB)' : '年均可支配(元)'}</th>
              <th class="num-col">${en ? 'Monthly (RMB)' : '折算月均(元)'}</th>
              <th class="num-col">${en ? 'vs. Mean' : '均值比'}</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
            <tr class="highlight-row">
              <td class="key-col">${en ? 'National Mean' : '全国全体居民均值'}</td>
              <td class="num-col">${natMean.toLocaleString()}</td>
              <td class="num-col">${Math.round(natMean / 12).toLocaleString()}</td>
              <td class="num-col">1.00×</td>
            </tr>
          </tbody>
        </table>

        <div class="unit-switch" data-mode="national" data-annual="${natMean}">
          <button type="button" class="unit-switch-btn ${defaultUnit === yrU ? 'active' : ''}" data-unit="${yrU}" data-divisor="1">${yrU}</button>
          <button type="button" class="unit-switch-btn ${defaultUnit === moU ? 'active' : ''}" data-unit="${moU}" data-divisor="12" aria-pressed="${defaultUnit === moU}">${moU}</button>
          <button type="button" class="unit-switch-btn ${defaultUnit === dayU ? 'active' : ''}" data-unit="${dayU}" data-divisor="365">${dayU}</button>
        </div>

        <div class="comparison-headline">
          <strong class="comparison-headline-val">${Math.round(natMean / defaultDivisor).toLocaleString()}</strong>
          <span class="comparison-headline-unit">${en ? `RMB / Person / ${defaultUnit} (National Mean)` : `元 / 人 / ${defaultUnit}（全国全体居民平均）`}</span>
        </div>

        <div class="comparison-chart-container">
          ${svgHtml}
        </div>

        <p class="editorial-note">
          ${en
            ? `Top 20% households earn ${highVal.toLocaleString()} RMB/yr per capita—${highLowRatio}× the bottom 20% (${lowVal.toLocaleString()} RMB). Selecting any region plots its mean directly onto this axis.`
            : `高收入 20% 家庭人均年入 ${highVal.toLocaleString()} 元，为低收入 20% 家庭（${lowVal.toLocaleString()} 元）的 ${highLowRatio} 倍。选中任意省区后，该省均值将直接叠加至同轴标尺。`}
        </p>

        <details class="editorial-details">
          <summary>${en ? 'National quintile survey scope & time conversion' : '全国五等份住户调查口径与时间折算说明'}</summary>
          <div class="editorial-details-body">
            <div>${en ? '1. Quintiles rank ~160,000 NBS diary-survey households by per-capita disposable income into five equal 20% brackets.' : '1. 五等份按国家统计局 16 万户住户调查人均可支配收入排序均分为 5 组，每组占总人口 20%，并非职业或行政阶层划分。'}</div>
            <div>${en ? '2. Monthly = annual ÷ 12; daily = annual ÷ 365 for scale comparison.' : '2. 月值等于年值除以 12，日值等于年值除以 365，仅为全人口年度可支配收入的时间尺度折算。'}</div>
          </div>
        </details>
      </section>
    `;
  }
}

// ============================================================================
// 全局事件委托：响应面积滑块、预设按钮与时间单位切换
// ============================================================================
if (typeof document !== 'undefined') {
  document.addEventListener('input', e => {
    const slider = e.target.closest('.housing-area-slider');
    if (!slider) return;

    const block = slider.closest('.affordability-block');
    if (!block) return;

    const area = Number(slider.value);
    const avgPrice = Number(slider.dataset.avgPrice) || 8000;
    const medianAnnualIncome = Number(slider.dataset.medianIncome) || 45000;
    const medianMonthlyIncome = Math.round(medianAnnualIncome / 12);

    const totalHomePrice = avgPrice * area;
    const totalHomePriceWan = (totalHomePrice / 10000).toFixed(1);
    const yearsNeeded = +(totalHomePrice / medianAnnualIncome).toFixed(1);
    const monthsNeeded = Math.round(totalHomePrice / medianMonthlyIncome);
    const totalLaborHours = Math.round(yearsNeeded * 2200);

    const isOverBurden = yearsNeeded > 6.0;
    const burdenMultiplier = +(yearsNeeded / 6.0).toFixed(1);

    const en = isEn();
    const fmtWan = (wan) => en ? `${Math.round(Number(wan) * 10).toLocaleString()}k` : wan;

    block.querySelectorAll('.housing-calc-area').forEach(el => { el.textContent = area; });
    block.querySelectorAll('.housing-calc-price').forEach(el => { el.textContent = `¥${fmtWan(totalHomePriceWan)}`; });
    block.querySelectorAll('.housing-calc-years').forEach(el => {
      el.textContent = yearsNeeded;
      const metricVal = el.closest('.metric-val');
      if (metricVal) {
        metricVal.classList.toggle('tone-ochre', isOverBurden);
        metricVal.classList.toggle('tone-teal', !isOverBurden);
      }
    });
    block.querySelectorAll('.housing-calc-months').forEach(el => { el.textContent = monthsNeeded; });
    block.querySelectorAll('.housing-calc-hours').forEach(el => { el.textContent = totalLaborHours.toLocaleString(); });

    block.querySelectorAll('.housing-calc-un-tag').forEach(el => {
      el.textContent = en
        ? (isOverBurden ? `Exceeds UN-Habitat 6-yr healthy ceiling by ${burdenMultiplier}×` : 'Within UN-Habitat 3-6 yr affordability range')
        : (isOverBurden ? `当前情景超出联合国人居署健康基准（6年）${burdenMultiplier} 倍` : '当前情景处于联合国人居署健康基准（3至6年）内');
    });

    const mortgage = calculateMortgageMetrics(totalHomePrice, medianMonthlyIncome);
    block.querySelectorAll('.housing-calc-down').forEach(el => { el.textContent = fmtWan(mortgage.downPaymentWan); });
    block.querySelectorAll('.housing-calc-loan').forEach(el => { el.textContent = fmtWan(mortgage.loanWan); });
    block.querySelectorAll('.housing-calc-mortgage').forEach(el => {
      el.textContent = mortgage.monthlyMortgage.toLocaleString();
    });
    block.querySelectorAll('.housing-calc-mortgage-ratio').forEach(el => {
      el.textContent = mortgage.ratioOfIncome;
    });
    block.querySelectorAll('.housing-calc-interest').forEach(el => { el.textContent = fmtWan(mortgage.interestWan); });
    block.querySelectorAll('.housing-calc-total-cost').forEach(el => { el.textContent = fmtWan(mortgage.totalCostWan); });
    block.querySelectorAll('.housing-mortgage-callout').forEach(el => {
      el.classList.toggle('warn', mortgage.ratioOfIncome > 50);
    });

    block.querySelectorAll('.housing-preset-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.area) === area);
    });

    const bricksWall = block.querySelector('.housing-calc-bricks');
    if (bricksWall) {
      const displayBlocksCount = Math.min(32, Math.max(8, Math.ceil(yearsNeeded)));
      let bricksHtml = '';
      for (let yr = 1; yr <= displayBlocksCount; yr++) {
        let cls = 'healthy';
        if (yr > Math.ceil(yearsNeeded)) cls = 'future';
        else if (yr > 6) cls = 'over';
        bricksHtml += `<div class="affordability-brick ${cls}">${yr}</div>`;
      }
      bricksWall.innerHTML = bricksHtml;
    }
  });

  document.addEventListener('click', e => {
    const presetBtn = e.target.closest('.housing-preset-btn');
    if (!presetBtn) return;

    const block = presetBtn.closest('.affordability-block');
    if (!block) return;
    const slider = block.querySelector('.housing-area-slider');
    if (!slider) return;

    slider.value = presetBtn.dataset.area;
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  });

  document.addEventListener('click', e => {
    const unitBtn = e.target.closest('.unit-switch-btn');
    if (!unitBtn) return;

    const switchContainer = unitBtn.closest('.unit-switch');
    const storyContainer = unitBtn.closest('.comparison-story');
    if (!switchContainer || !storyContainer) return;

    const divisor = Number(unitBtn.dataset.divisor) || 12;
    const unit = unitBtn.dataset.unit || '月';
    const isNational = switchContainer.dataset.mode === 'national';
    const provName = switchContainer.dataset.prov || '';
    const annual = Number(switchContainer.dataset.annual) || 43377;

    switchContainer.querySelectorAll('.unit-switch-btn').forEach(btn => {
      const isSelected = btn === unitBtn;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    const headlineVal = storyContainer.querySelector('.comparison-headline-val');
    if (headlineVal) headlineVal.textContent = Math.round(annual / divisor).toLocaleString();

    const en = isEn();
    const headlineUnit = storyContainer.querySelector('.comparison-headline-unit');
    if (headlineUnit) {
      headlineUnit.textContent = en
        ? (isNational ? `RMB / Person / ${unit} (National Mean)` : `RMB / Person / ${unit}`)
        : (isNational ? `元 / 人 / ${unit}（全国全体居民平均）` : `元 / 人 / ${unit}`);
    }

    const chartContainer = storyContainer.querySelector('.comparison-chart-container');
    if (chartContainer) {
      const natQuintiles = NATIONAL_INCOME_DATA.quintiles;
      const natMean = NATIONAL_INCOME_DATA.meanIncome;
      const provDisp = getProvinceShortName(provName);
      const rows = isNational
        ? [
            ...natQuintiles.map(q => ({ label: getQuintileLabel(q.label), value: q.value, kind: 'quintile' })),
            { label: en ? 'National Mean' : '全国全体居民均值', value: natMean, kind: 'selected' }
          ]
        : [
            ...natQuintiles.map(q => ({ label: getQuintileLabel(q.label), value: q.value, kind: 'quintile' })),
            { label: en ? 'China All Residents' : '全国全体居民', value: natMean, kind: 'mean' },
            { label: en ? `${provDisp} Mean` : `${provName}全体居民`, value: annual, kind: 'selected' }
          ];
      chartContainer.innerHTML = PictogramRenderer.generateComparisonSvg(rows, annual, divisor, unit);
    }
  });
}
