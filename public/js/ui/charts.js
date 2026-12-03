// charts.js - 纯原生响应式 SVG 交互图表系统 (Mineral Editorial & FT/Reuters Standard)
import { isEn } from '../i18n/i18n.js';

function isFiniteNum(v) {
  return v !== null && v !== undefined && typeof v === 'number' && Number.isFinite(v);
}

function safeMax(arr, fallback = 1) {
  const valid = (arr || []).filter(isFiniteNum);
  return valid.length > 0 ? Math.max(...valid) : fallback;
}

function getFirstValid(arr) {
  for (let i = 0; i < (arr || []).length; i++) {
    if (isFiniteNum(arr[i])) return { idx: i, val: arr[i] };
  }
  return null;
}

function getLastValid(arr) {
  for (let i = (arr || []).length - 1; i >= 0; i--) {
    if (isFiniteNum(arr[i])) return { idx: i, val: arr[i] };
  }
  return null;
}

function buildSegmentedPath(arr, xScale, yScale) {
  let d = '';
  let drawing = false;
  (arr || []).forEach((val, i) => {
    if (isFiniteNum(val)) {
      const x = xScale(i).toFixed(1);
      const y = yScale(val).toFixed(1);
      d += drawing ? ` L ${x} ${y}` : `M ${x} ${y}`;
      drawing = true;
    } else {
      drawing = false;
    }
  });
  return d;
}

function buildAreaPath(arr, xScale, yScale, baselineY) {
  const validIndices = [];
  (arr || []).forEach((val, i) => {
    if (isFiniteNum(val)) validIndices.push(i);
  });
  if (validIndices.length < 2) return '';
  const firstIdx = validIndices[0];
  const lastIdx = validIndices[validIndices.length - 1];
  let d = `M ${xScale(firstIdx).toFixed(1)} ${baselineY.toFixed(1)}`;
  validIndices.forEach(i => {
    d += ` L ${xScale(i).toFixed(1)} ${yScale(arr[i]).toFixed(1)}`;
  });
  d += ` L ${xScale(lastIdx).toFixed(1)} ${baselineY.toFixed(1)} Z`;
  return d;
}

export class ChartRenderer {
  /**
   * 1. GDP 20年总量与人均时序轨迹 (2005-2024)
   */
  static renderGdpChart(containerId, gdpData, allYears = null) {
    const container = document.getElementById(containerId);
    if (!container || !gdpData) return;

    const years = allYears || gdpData.years || [];
    const { total = [], perCapita = [], censusRevisions = [2008, 2013, 2018], notes = '' } = gdpData;
    if (years.length === 0 || total.length === 0) return;

    const width = 460;
    const height = 210;
    const padding = { top: 30, right: 102, bottom: 26, left: 42 };

    const maxTotal = safeMax(total, 1000) * 1.12;
    const maxPerCapita = safeMax(perCapita, 10000) * 1.12;

    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const denom = Math.max(1, years.length - 1);
    const xScale = i => padding.left + (i / denom) * chartW;
    const yTotalScale = v => height - padding.bottom - (v / maxTotal) * chartH;
    const yPerCapitaScale = v => height - padding.bottom - (v / maxPerCapita) * chartH;

    const firstTotal = getFirstValid(total);
    const lastTotal = getLastValid(total);
    const firstPc = getFirstValid(perCapita);
    const lastPc = getLastValid(perCapita);

    const totalGrowthPct = firstTotal && lastTotal && firstTotal.val > 0
      ? Math.round(((lastTotal.val - firstTotal.val) / firstTotal.val) * 100)
      : 0;
    const pcGrowthPct = firstPc && lastPc && firstPc.val > 0
      ? Math.round(((lastPc.val - firstPc.val) / firstPc.val) * 100)
      : 0;

    const totalPath = buildSegmentedPath(total, xScale, yTotalScale);
    const perCapitaPath = buildSegmentedPath(perCapita, xScale, yPerCapitaScale);
    const totalArea = buildAreaPath(total, xScale, yTotalScale, height - padding.bottom);

    let gridSvg = '';
    for (let g = 0; g <= 4; g++) {
      const y = padding.top + (g / 4) * chartH;
      gridSvg += `<line x1="${padding.left}" y1="${y.toFixed(1)}" x2="${width - padding.right}" y2="${y.toFixed(1)}" stroke="#E5E9F0" stroke-dasharray="2 3" stroke-width="1" />`;
    }

    const en = isEn();
    let turnpointsSvg = '';
    const idx2008 = years.indexOf(2008);
    if (idx2008 !== -1) {
      const x08 = xScale(idx2008);
      turnpointsSvg += `
        <g class="chart-annotation-group">
          <line x1="${x08}" y1="${padding.top - 6}" x2="${x08}" y2="${height - padding.bottom}" stroke="rgba(180, 83, 9, 0.4)" stroke-dasharray="2 2" stroke-width="1" />
          <rect x="${x08 - 28}" y="${padding.top - 18}" width="56" height="13" rx="1" fill="#FBF5EC" stroke="#B45309" stroke-width="0.7" />
          <text x="${x08}" y="${padding.top - 9}" text-anchor="middle" fill="#B45309" font-size="8.5" font-family="var(--font-mono)" font-weight="600">${en ? '2008 GFC' : '2008 危机'}</text>
        </g>
      `;
    }

    const idx2020 = years.indexOf(2020);
    if (idx2020 !== -1) {
      const x20 = xScale(idx2020);
      turnpointsSvg += `
        <g class="chart-annotation-group">
          <line x1="${x20}" y1="${padding.top - 6}" x2="${x20}" y2="${height - padding.bottom}" stroke="rgba(180, 83, 9, 0.4)" stroke-dasharray="2 2" stroke-width="1" />
          <rect x="${x20 - 28}" y="${padding.top - 18}" width="56" height="13" rx="1" fill="#FBF5EC" stroke="#B45309" stroke-width="0.7" />
          <text x="${x20}" y="${padding.top - 9}" text-anchor="middle" fill="#B45309" font-size="8.5" font-family="var(--font-mono)" font-weight="600">${en ? '2020 Shock' : '2020 冲击'}</text>
        </g>
      `;
    }

    let revisionsSvg = '';
    censusRevisions.forEach(revYear => {
      const idx = years.indexOf(revYear);
      if (idx !== -1 && isFiniteNum(total[idx])) {
        const rx = xScale(idx);
        const ry = yTotalScale(total[idx]);
        revisionsSvg += `
          <circle cx="${rx}" cy="${ry}" r="3" fill="#B45309" stroke="#FFFFFF" stroke-width="1.5" />
          <text x="${rx}" y="${ry - 6}" text-anchor="middle" fill="#B45309" font-size="8" font-family="var(--font-mono)">${en ? 'Census' : '普查修'}</text>
        `;
      }
    });

    let directLabelsSvg = '';
    if (lastTotal && lastPc) {
      const lxTotal = xScale(lastTotal.idx);
      const lxPc = xScale(lastPc.idx);
      let yLabelTotal = yTotalScale(lastTotal.val);
      let yLabelPc = yPerCapitaScale(lastPc.val);

      if (Math.abs(yLabelTotal - yLabelPc) < 16) {
        if (yLabelTotal < yLabelPc) {
          yLabelTotal -= 8;
          yLabelPc += 8;
        } else {
          yLabelTotal += 8;
          yLabelPc -= 8;
        }
      }

      const lastTotalLabel = en
        ? `${(lastTotal.val / 10000).toFixed(2)}T (Total)`
        : `${(lastTotal.val / 10000).toFixed(2)}万亿 (总量)`;
      const lastPcLabel = en
        ? `${Math.round(lastPc.val / 1000)}k (PerCap)`
        : `${(lastPc.val / 10000).toFixed(1)}万 (人均)`;

      directLabelsSvg = `
        <circle cx="${lxTotal}" cy="${yTotalScale(lastTotal.val)}" r="3.5" fill="#0F6B5E" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${lxTotal + 6}" y="${yLabelTotal + 3}" fill="#0F6B5E" font-size="9.5" font-weight="700" font-family="var(--font-mono)">
          ${lastTotalLabel}
        </text>
        <circle cx="${lxPc}" cy="${yPerCapitaScale(lastPc.val)}" r="3.5" fill="#B45309" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${lxPc + 6}" y="${yLabelPc + 3}" fill="#B45309" font-size="9.5" font-weight="700" font-family="var(--font-mono)">
          ${lastPcLabel}
        </text>
      `;
    }

    let xLabelsSvg = '';
    const landmarkYearIndices = [0, years.indexOf(2008), years.indexOf(2013), years.indexOf(2018), years.indexOf(2021), years.length - 1]
      .filter(idx => idx >= 0);

    landmarkYearIndices.forEach(idx => {
      xLabelsSvg += `
        <text x="${xScale(idx)}" y="${height - 8}" text-anchor="middle" fill="#64748B" font-size="9.5" font-family="var(--font-mono)">
          ${years[idx]}
        </text>
      `;
    });

    container.innerHTML = `
      <div class="chart-header">
        <div class="chart-title">${en ? '20-Year GDP Trajectory & Census Revisions' : '地区生产总值（GDP）20年轨迹与经普修正'}</div>
        <div class="chart-unit">
          ${en ? '20-Yr Growth' : '20年扩张'} <strong class="tone-teal">+${totalGrowthPct}%</strong> | ${en ? 'Per Capita' : '人均'} <strong class="tone-ochre">+${pcGrowthPct}%</strong>
        </div>
      </div>

      <div class="chart-svg-container">
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="ftGdpGrad-${containerId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0F6B5E" stop-opacity="0.10" />
              <stop offset="100%" stop-color="#0F6B5E" stop-opacity="0.0" />
            </linearGradient>
          </defs>
          ${gridSvg}
          ${turnpointsSvg}
          ${totalArea ? `<path d="${totalArea}" fill="url(#ftGdpGrad-${containerId})" />` : ''}
          ${totalPath ? `<path d="${totalPath}" fill="none" stroke="#0F6B5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${perCapitaPath ? `<path d="${perCapitaPath}" fill="none" stroke="#B45309" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${revisionsSvg}
          ${directLabelsSvg}
          ${xLabelsSvg}
          <line id="${containerId}-crosshair" class="chart-crosshair" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" />
          <circle id="${containerId}-dot1" class="chart-hover-dot" cx="0" cy="0" r="4.5" fill="#0F6B5E" />
          <circle id="${containerId}-dot2" class="chart-hover-dot" cx="0" cy="0" r="4.5" fill="#B45309" />
        </svg>
        <div id="${containerId}-tooltip" class="chart-tooltip"></div>
      </div>

      <div class="chart-details-accordion">
        <button type="button" class="accordion-toggle" onclick="this.nextElementSibling.classList.toggle('open')">
          ${en ? 'View Official Scope & Economic Census Revision Notes' : '查看官方口径与三次全国经济普查回溯修正说明'}
        </button>
        <div class="accordion-body">
          <div>${notes || (en ? 'Sourced from China Statistical Yearbooks (NBS).' : '数据源自国家统计局各年度统计年鉴。')}</div>
          <div class="accordion-legend">
            ${en
              ? 'Teal line: Nominal total GDP (calibrated under 2008/2013/2018 Economic Censuses);<br>Ochre line: Per-capita GDP aligned with 2020 7th National Census population.'
              : '青绿线：GDP 总量（当年现价，2008/2013/2018 年因经济普查实施历史序列修订）；<br>赭黄线：折合常住人口人均 GDP（2020 年起无缝衔接第七次全国人口普查基准）。'}
          </div>
        </div>
      </div>
    `;

    ChartRenderer.bindHoverEvents(
      containerId,
      years,
      total,
      perCapita,
      en ? '×100M RMB (Total)' : '亿元(总量)',
      en ? 'RMB (PerCap)' : '元(人均)',
      xScale,
      yTotalScale,
      yPerCapitaScale,
      width,
      padding,
      en ? {
        2008: '2008 GFC stimulus & infrastructure investment cycle',
        2013: '3rd Economic Census raised tertiary service weights',
        2018: '4th Economic Census revised historical GDP series',
        2020: 'Q1 pandemic contraction followed by gradual recovery'
      } : {
        2008: '2008 年金融危机后启动扩内需与基础设施投资周期',
        2013: '第三次全国经济普查年度，第三产业增加值权重上修',
        2018: '第四次全国经济普查年度，历史 GDP 序列系统核准修订',
        2020: '公共卫生事件冲击导致一季度产出回落，随后逐步修复'
      }
    );
  }

  /**
   * 2. 城镇失业率统计口径切换 (2005-2024) + 私营/非私营年均工资双轨轨迹 (2005/2009-2024)
   */
  static renderEmploymentChart(containerId, empData, allYears = null) {
    const container = document.getElementById(containerId);
    if (!container || !empData) return;

    const years = allYears || empData.years || [];
    const {
      registeredUnemployment = [],
      surveyedUnemployment = [],
      methodBreakYear = 2018,
      avgWagePrivate = [],
      avgWageNonPrivate = [],
      notes = ''
    } = empData;

    if (years.length === 0) return;

    const width = 460;
    const height = 200;
    const padding = { top: 30, right: 102, bottom: 26, left: 40 };

    const maxRate = Math.max(8.0, safeMax([...registeredUnemployment, ...surveyedUnemployment], 6) * 1.15);
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const denom = Math.max(1, years.length - 1);

    const xScale = i => padding.left + (i / denom) * chartW;
    const yRateScale = v => height - padding.bottom - (v / maxRate) * chartH;

    const regPath = buildSegmentedPath(registeredUnemployment, xScale, yRateScale);
    const survPath = buildSegmentedPath(surveyedUnemployment, xScale, yRateScale);
    const lastReg = getLastValid(registeredUnemployment);
    const lastSurv = getLastValid(surveyedUnemployment);

    const en = isEn();
    const breakIdx = years.indexOf(methodBreakYear);
    let breakBandSvg = '';
    if (breakIdx !== -1) {
      const xBreak1 = xScale(Math.max(0, breakIdx - 1));
      const xBreak2 = xScale(breakIdx);
      breakBandSvg = `
        <g class="method-break-group">
          <rect x="${xBreak1}" y="${padding.top}" width="${Math.max(4, xBreak2 - xBreak1)}" height="${chartH}" fill="rgba(180, 83, 9, 0.08)" stroke="rgba(180, 83, 9, 0.35)" stroke-dasharray="2 2" stroke-width="1" />
          <line x1="${xBreak2}" y1="${padding.top - 8}" x2="${xBreak2}" y2="${height - padding.bottom}" stroke="#B45309" stroke-dasharray="3 2" stroke-width="1.2" />
          <rect x="${(xBreak1 + xBreak2) / 2 - 34}" y="${padding.top - 18}" width="68" height="13" rx="1" fill="#FBF5EC" stroke="#B45309" stroke-width="0.7" />
          <text x="${(xBreak1 + xBreak2) / 2}" y="${padding.top - 9}" text-anchor="middle" fill="#B45309" font-size="8.5" font-family="var(--font-mono)" font-weight="700">
            ${en ? '2018 Break' : '2018 口径并轨'}
          </text>
        </g>
      `;
    }

    let gridSvg = '';
    [0, 2, 4, 6].forEach(r => {
      const y = yRateScale(r);
      gridSvg += `
        <line x1="${padding.left}" y1="${y.toFixed(1)}" x2="${width - padding.right}" y2="${y.toFixed(1)}" stroke="#E5E9F0" stroke-dasharray="2 3" stroke-width="1" />
        <text x="${padding.left - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#64748B" font-size="9" font-family="var(--font-mono)">${r}%</text>
      `;
    });

    let directLabelsSvg = '';
    if (lastSurv) {
      const sx = xScale(lastSurv.idx);
      const sy = yRateScale(lastSurv.val);
      directLabelsSvg += `
        <circle cx="${sx}" cy="${sy}" r="3.5" fill="#0F6B5E" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${sx + 6}" y="${sy + 3}" fill="#0F6B5E" font-size="9.5" font-weight="700" font-family="var(--font-mono)">
          ${lastSurv.val}% (${en ? 'Surveyed' : '调查失业率'})
        </text>
      `;
    }
    if (lastReg) {
      const rx = xScale(lastReg.idx);
      const ry = yRateScale(lastReg.val);
      directLabelsSvg += `
        <circle cx="${rx}" cy="${ry}" r="3" fill="#64748B" stroke="#FFFFFF" stroke-width="1" />
        <text x="${rx - 6}" y="${ry - 6}" text-anchor="end" fill="#64748B" font-size="8.5" font-family="var(--font-mono)">
          ${en ? 'Reg.' : '登记失业率'} (${lastReg.val}%)
        </text>
      `;
    }

    let xLabelsSvg = '';
    [0, years.indexOf(2008), years.indexOf(2013), years.indexOf(2017), years.indexOf(2018), years.length - 1].forEach(idx => {
      if (idx >= 0 && years[idx]) {
        xLabelsSvg += `
          <text x="${xScale(idx)}" y="${height - 8}" text-anchor="middle" fill="#64748B" font-size="9.5" font-family="var(--font-mono)">
            ${years[idx]}
          </text>
        `;
      }
    });

    // 第二组子图：非私营 vs 私营单位年均工资（处理 2005-2008 年 avgWagePrivate === null 的情况）
    const lastNonPrivObj = getLastValid(avgWageNonPrivate);
    const lastPrivObj = getLastValid(avgWagePrivate);
    const firstPrivObj = getFirstValid(avgWagePrivate);
    const lastNonPriv = lastNonPrivObj ? lastNonPrivObj.val : null;
    const lastPriv = lastPrivObj ? lastPrivObj.val : null;
    const wageGapRatio = (lastNonPriv && lastPriv && lastPriv > 0)
      ? +(lastNonPriv / lastPriv).toFixed(1)
      : null;

    const wageHeight = 148;
    const wagePad = { top: 22, right: 102, bottom: 24, left: 40 };
    const wageChartH = wageHeight - wagePad.top - wagePad.bottom;
    const maxWage = safeMax([...avgWageNonPrivate, ...avgWagePrivate], 100000) * 1.14;
    const yWageScale = v => wageHeight - wagePad.bottom - (v / maxWage) * wageChartH;

    const nonPrivPath = buildSegmentedPath(avgWageNonPrivate, xScale, yWageScale);
    const privPath = buildSegmentedPath(avgWagePrivate, xScale, yWageScale);

    let wageGridSvg = '';
    for (let g = 0; g <= 2; g++) {
      const ratio = g / 2;
      const valK = Math.round((maxWage * ratio) / 1000);
      const y = wageHeight - wagePad.bottom - ratio * wageChartH;
      wageGridSvg += `
        <line x1="${wagePad.left}" y1="${y.toFixed(1)}" x2="${width - wagePad.right}" y2="${y.toFixed(1)}" stroke="#E5E9F0" stroke-dasharray="2 3" stroke-width="1" />
        <text x="${wagePad.left - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#64748B" font-size="8.5" font-family="var(--font-mono)">${valK}k</text>
      `;
    }

    let wageStartMarkSvg = '';
    if (firstPrivObj && firstPrivObj.idx > 0) {
      const startX = xScale(firstPrivObj.idx);
      const startYr = years[firstPrivObj.idx];
      wageStartMarkSvg = `
        <line x1="${startX}" y1="${wagePad.top - 4}" x2="${startX}" y2="${wageHeight - wagePad.bottom}" stroke="#94A3B8" stroke-dasharray="2 2" stroke-width="1" />
        <text x="${startX + 4}" y="${wagePad.top + 6}" fill="#64748B" font-size="8" font-family="var(--font-mono)">${en ? `Private ${startYr}+` : `私营 ${startYr} 年起统计`}</text>
      `;
    }

    let wageLabelsSvg = '';
    if (lastNonPrivObj && lastPrivObj) {
      const lx1 = xScale(lastNonPrivObj.idx);
      const lx2 = xScale(lastPrivObj.idx);
      let y1 = yWageScale(lastNonPrivObj.val);
      let y2 = yWageScale(lastPrivObj.val);
      if (Math.abs(y1 - y2) < 14) {
        if (y1 <= y2) { y1 -= 7; y2 += 7; } else { y1 += 7; y2 -= 7; }
      }
      const lbl1 = en ? `¥${Math.round(lastNonPrivObj.val / 1000)}k (Non-Priv)` : `¥${(lastNonPrivObj.val / 10000).toFixed(1)}万 (非私营)`;
      const lbl2 = en ? `¥${Math.round(lastPrivObj.val / 1000)}k (Private)` : `¥${(lastPrivObj.val / 10000).toFixed(1)}万 (私营)`;
      wageLabelsSvg = `
        <circle cx="${lx1}" cy="${yWageScale(lastNonPrivObj.val)}" r="3.2" fill="#182B49" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${lx1 + 6}" y="${y1 + 3}" fill="#182B49" font-size="9" font-weight="700" font-family="var(--font-mono)">
          ${lbl1}
        </text>
        <circle cx="${lx2}" cy="${yWageScale(lastPrivObj.val)}" r="3.2" fill="#0F6B5E" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${lx2 + 6}" y="${y2 + 3}" fill="#0F6B5E" font-size="9" font-weight="700" font-family="var(--font-mono)">
          ${lbl2}
        </text>
      `;
    }

    let wageXLabelsSvg = '';
    [0, years.indexOf(2009), years.indexOf(2015), years.indexOf(2020), years.length - 1].forEach(idx => {
      if (idx >= 0 && years[idx]) {
        wageXLabelsSvg += `
          <text x="${xScale(idx)}" y="${wageHeight - 7}" text-anchor="middle" fill="#64748B" font-size="9" font-family="var(--font-mono)">
            ${years[idx]}
          </text>
        `;
      }
    });

    container.innerHTML = `
      <div class="chart-header">
        <div class="chart-title">${en ? 'Urban Unemployment & Dual-Track Wages' : '城镇失业率与双轨工资轨迹'}</div>
        <div class="chart-unit">
          ${wageGapRatio
            ? (en ? `Non-Priv/Priv Ratio <strong class="tone-ochre">${wageGapRatio}x</strong>` : `体制内外薪酬比 <strong class="tone-ochre">${wageGapRatio} 倍</strong>`)
            : (en ? '2005–2024 Series' : '2005–2024 统计演进')}
        </div>
      </div>

      <div class="chart-svg-container" id="${containerId}-unemp-box">
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">
          ${gridSvg}
          ${breakBandSvg}
          ${regPath ? `<path d="${regPath}" fill="none" stroke="#64748B" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round" />` : ''}
          ${survPath ? `<path d="${survPath}" fill="none" stroke="#0F6B5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${directLabelsSvg}
          ${xLabelsSvg}
          <line id="${containerId}-crosshair" class="chart-crosshair" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" />
          <circle id="${containerId}-dot1" class="chart-hover-dot" cx="0" cy="0" r="4.5" fill="#0F6B5E" />
        </svg>
        <div id="${containerId}-tooltip" class="chart-tooltip"></div>
      </div>

      <div class="chart-sub-caption">
        <span><strong>${en ? 'Non-Private vs. Private Annual Wage' : '非私营与私营单位年均工资对比'}</strong> (${en ? 'RMB/yr' : '元/年'})</span>
        <span class="chart-sub-meta">${en ? 'Private wage series starts 2009' : '私营单位口径自 2009 年起发布'}</span>
      </div>

      <div class="chart-svg-container chart-svg-compact" id="${containerId}-wage-box">
        <svg viewBox="0 0 ${width} ${wageHeight}" class="chart-svg" preserveAspectRatio="xMidYMid meet">
          ${wageGridSvg}
          ${wageStartMarkSvg}
          ${nonPrivPath ? `<path d="${nonPrivPath}" fill="none" stroke="#182B49" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${privPath ? `<path d="${privPath}" fill="none" stroke="#0F6B5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${wageLabelsSvg}
          ${wageXLabelsSvg}
          <line id="${containerId}-wage-crosshair" class="chart-crosshair" x1="0" y1="${wagePad.top}" x2="0" y2="${wageHeight - wagePad.bottom}" />
          <circle id="${containerId}-wage-dot1" class="chart-hover-dot" cx="0" cy="0" r="4" fill="#182B49" />
          <circle id="${containerId}-wage-dot2" class="chart-hover-dot" cx="0" cy="0" r="4" fill="#0F6B5E" />
        </svg>
      </div>

      <div class="chart-details-accordion">
        <button type="button" class="accordion-toggle warn-toggle" onclick="this.nextElementSibling.classList.toggle('open')">
          ${en ? 'View 2018 Survey Break & 2009 Private-Wage Scope Notes' : '查看失业率 2018 年口径并轨与 2009 年私营工资起点说明'}
        </button>
        <div class="accordion-body">
          <div>${notes || (en ? '2018 introduced nationwide surveyed unemployment including migrant residents; private-unit wages begin in 2009.' : '2018 年起国家统计局推行全国统一城镇调查失业率制度，覆盖常住农民工等全口径就业人群；城镇私营单位就业人员平均工资统计自 2009 年起公布。')}</div>
          <div class="accordion-legend">
            <strong>${en ? '2024 Dual-Track Pay:' : '2024 年薪资双轨对比：'}</strong><br>
            ${en ? 'Non-private units (SOEs, public sector):' : '非私营单位（机关事业、国企、科研与大型机构）：'} <strong>${lastNonPriv ? `¥${lastNonPriv.toLocaleString()}${en ? '/yr' : ' 元/年'}` : (en ? 'N/A' : '暂无')}</strong><br>
            ${en ? 'Private units (private SMEs, factories):' : '私营单位（民营、中小微与基层制造业）：'} <strong>${lastPriv ? `¥${lastPriv.toLocaleString()}${en ? '/yr' : ' 元/年'}` : (en ? 'N/A' : '暂无')}</strong>
          </div>
        </div>
      </div>
    `;

    const svgCont = container.querySelector(`#${containerId}-unemp-box`);
    const wageCont = container.querySelector(`#${containerId}-wage-box`);
    const tooltip = container.querySelector(`#${containerId}-tooltip`);
    const crosshair = container.querySelector(`#${containerId}-crosshair`);
    const dot1 = container.querySelector(`#${containerId}-dot1`);
    const wageCrosshair = container.querySelector(`#${containerId}-wage-crosshair`);
    const wageDot1 = container.querySelector(`#${containerId}-wage-dot1`);
    const wageDot2 = container.querySelector(`#${containerId}-wage-dot2`);

    const updateEmploymentHover = (clientX, sourceRect) => {
      const scaleX = width / (sourceRect.width || width);
      const mouseX = (clientX - sourceRect.left) * scaleX;
      const t = (mouseX - padding.left) / chartW;
      const idx = Math.min(years.length - 1, Math.max(0, Math.round(t * (years.length - 1))));
      const yr = years[idx];
      const x = xScale(idx);

      if (crosshair) {
        crosshair.setAttribute('x1', x.toFixed(1));
        crosshair.setAttribute('x2', x.toFixed(1));
        crosshair.style.display = 'block';
      }
      if (wageCrosshair) {
        wageCrosshair.setAttribute('x1', x.toFixed(1));
        wageCrosshair.setAttribute('x2', x.toFixed(1));
        wageCrosshair.style.display = 'block';
      }

      let rateHtml = '';
      let yVal = null;
      if (yr < methodBreakYear) {
        const val = registeredUnemployment[idx];
        if (isFiniteNum(val)) yVal = yRateScale(val);
        rateHtml = `<div class="chart-tooltip-row muted">${en ? 'Registered Unemp:' : '城镇登记失业率：'}${isFiniteNum(val) ? `${val}%` : (en ? 'N/A' : '未公布')}</div>`;
      } else {
        const val = surveyedUnemployment[idx];
        if (isFiniteNum(val)) yVal = yRateScale(val);
        rateHtml = `<div class="chart-tooltip-row primary">${en ? 'Surveyed Unemp:' : '城镇调查失业率：'}${isFiniteNum(val) ? `${val}%` : (en ? 'N/A' : '未公布')}</div>`;
      }

      if (dot1) {
        if (yVal !== null) {
          dot1.setAttribute('cx', x.toFixed(1));
          dot1.setAttribute('cy', yVal.toFixed(1));
          dot1.setAttribute('fill', yr < methodBreakYear ? '#64748B' : '#0F6B5E');
          dot1.style.display = 'block';
        } else {
          dot1.style.display = 'none';
        }
      }

      const npVal = avgWageNonPrivate[idx];
      const pVal = avgWagePrivate[idx];
      if (wageDot1) {
        if (isFiniteNum(npVal)) {
          wageDot1.setAttribute('cx', x.toFixed(1));
          wageDot1.setAttribute('cy', yWageScale(npVal).toFixed(1));
          wageDot1.style.display = 'block';
        } else {
          wageDot1.style.display = 'none';
        }
      }
      if (wageDot2) {
        if (isFiniteNum(pVal)) {
          wageDot2.setAttribute('cx', x.toFixed(1));
          wageDot2.setAttribute('cy', yWageScale(pVal).toFixed(1));
          wageDot2.style.display = 'block';
        } else {
          wageDot2.style.display = 'none';
        }
      }

      const privW = isFiniteNum(pVal) ? `¥${pVal.toLocaleString()}` : (en ? 'N/A' : '未纳入统计');
      const nonPrivW = isFiniteNum(npVal) ? `¥${npVal.toLocaleString()}` : (en ? 'N/A' : '暂无');

      let contextNote = '';
      if (yr === 2008) contextNote = `<div class="chart-tooltip-note">${en ? 'Global financial crisis hit coastal export lines' : '全球金融危机冲击外向型沿海制造业就业'}</div>`;
      else if (yr === 2009) contextNote = `<div class="chart-tooltip-note">${en ? 'NBS started reporting private-sector wages in 2009' : '2009 年起国家统计局正式发布城镇私营单位平均工资'}</div>`;
      else if (yr === 2018) contextNote = `<div class="chart-tooltip-note">${en ? 'Break: surveyed unemployment adds migrant workers' : '统计口径切换：城镇调查失业率全面纳入常住外来务工人员'}</div>`;
      else if (yr === 2020) contextNote = `<div class="chart-tooltip-note">${en ? 'Pandemic shock on contact services & logistics' : '疫情冲击接触型服务业与餐饮物流就业'}</div>`;

      if (tooltip) {
        tooltip.innerHTML = `
          <div class="chart-tooltip-year">${en ? `${yr} Labor Snapshot` : `${yr} 年劳动力盘点`}</div>
          ${rateHtml}
          <div class="chart-tooltip-sub">${en ? `Non-Priv ${nonPrivW} | Private ${privW}` : `非私营 ${nonPrivW} | 私营 ${privW}`}</div>
          ${contextNote}
        `;
        tooltip.style.display = 'block';
      }
    };

    const clearEmploymentHover = () => {
      [crosshair, dot1, wageCrosshair, wageDot1, wageDot2, tooltip].forEach(el => {
        if (el) el.style.display = 'none';
      });
    };

    [svgCont, wageCont].forEach(box => {
      if (!box) return;
      box.addEventListener('mousemove', e => updateEmploymentHover(e.clientX, box.getBoundingClientRect()));
      box.addEventListener('mouseleave', clearEmploymentHover);
    });
  }

  /**
   * 3. 商品住宅销售均价与房价收入比 20 年轨迹 (2005-2024)
   */
  static renderHousingChart(containerId, housingData, allYears = null) {
    const container = document.getElementById(containerId);
    if (!container || !housingData) return;

    const years = allYears || housingData.years || [];
    const { avgPrice = [], priceToIncomeRatio = [], peakYear = 2021, notes = '' } = housingData;
    if (years.length === 0 || avgPrice.length === 0) return;

    const width = 460;
    const height = 210;
    const padding = { top: 30, right: 102, bottom: 26, left: 42 };

    const maxPrice = safeMax(avgPrice, 5000) * 1.15;
    const maxRatio = Math.max(12, safeMax(priceToIncomeRatio, 10) * 1.15);
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const denom = Math.max(1, years.length - 1);

    const xScale = i => padding.left + (i / denom) * chartW;
    const yPriceScale = v => height - padding.bottom - (v / maxPrice) * chartH;
    const yRatioScale = v => height - padding.bottom - (v / maxRatio) * chartH;

    const pricePath = buildSegmentedPath(avgPrice, xScale, yPriceScale);
    const ratioPath = buildSegmentedPath(priceToIncomeRatio, xScale, yRatioScale);

    const en = isEn();
    const yRatio3 = yRatioScale(3);
    const yRatio6 = yRatioScale(6);
    const unZoneSvg = `
      <g class="un-healthy-zone">
        <rect x="${padding.left}" y="${yRatio6}" width="${chartW}" height="${Math.max(2, yRatio3 - yRatio6)}" fill="rgba(15, 107, 94, 0.08)" />
        <line x1="${padding.left}" y1="${yRatio6}" x2="${width - padding.right}" y2="${yRatio6}" stroke="#0F6B5E" stroke-dasharray="3 2" stroke-width="1" />
        <text x="${padding.left + 4}" y="${yRatio6 - 3}" fill="#0F6B5E" font-size="8" font-family="var(--font-mono)">
          ${en ? 'UN Healthy Cap: 6x' : '联合国健康上限: 6倍'}
        </text>
      </g>
    `;

    const idx2015 = years.indexOf(2015);
    let pengGaiSvg = '';
    if (idx2015 !== -1) {
      const x15 = xScale(idx2015);
      pengGaiSvg = `
        <line x1="${x15}" y1="${padding.top - 6}" x2="${x15}" y2="${height - padding.bottom}" stroke="rgba(180, 83, 9, 0.4)" stroke-dasharray="2 2" stroke-width="1" />
        <rect x="${x15 - 28}" y="${padding.top - 18}" width="56" height="13" rx="1" fill="#FBF5EC" stroke="#B45309" stroke-width="0.7" />
        <text x="${x15}" y="${padding.top - 9}" text-anchor="middle" fill="#B45309" font-size="8.5" font-family="var(--font-mono)" font-weight="600">${en ? '2015 Shantytown' : '2015 棚改'}</text>
      `;
    }

    const peakIdx = years.indexOf(peakYear);
    let peakSvg = '';
    if (peakIdx !== -1 && isFiniteNum(avgPrice[peakIdx])) {
      const px = xScale(peakIdx);
      const pyPrice = yPriceScale(avgPrice[peakIdx]);
      peakSvg = `
        <g class="housing-peak-marker">
          <line x1="${px}" y1="${padding.top - 6}" x2="${px}" y2="${height - padding.bottom}" stroke="#B45309" stroke-dasharray="3 2" stroke-width="1.2" />
          <circle cx="${px}" cy="${pyPrice}" r="4" fill="#B45309" stroke="#FFFFFF" stroke-width="1.5" />
          <rect x="${px - 32}" y="${padding.top - 18}" width="64" height="13" rx="1" fill="#FBF5EC" stroke="#B45309" stroke-width="0.7" />
          <text x="${px}" y="${padding.top - 9}" text-anchor="middle" fill="#B45309" font-size="8.5" font-family="var(--font-mono)" font-weight="700">
            ${peakYear} ${en ? 'Peak' : '峰值'}
          </text>
        </g>
      `;
    }

    let gridSvg = '';
    for (let g = 0; g <= 4; g++) {
      const y = padding.top + (g / 4) * chartH;
      gridSvg += `<line x1="${padding.left}" y1="${y.toFixed(1)}" x2="${width - padding.right}" y2="${y.toFixed(1)}" stroke="#E5E9F0" stroke-dasharray="2 3" stroke-width="1" />`;
    }

    const lastPriceObj = getLastValid(avgPrice);
    const lastRatioObj = getLastValid(priceToIncomeRatio);
    let directLabelsSvg = '';
    if (lastPriceObj && lastRatioObj) {
      const lx1 = xScale(lastPriceObj.idx);
      const lx2 = xScale(lastRatioObj.idx);
      let yLabelPrice = yPriceScale(lastPriceObj.val);
      let yLabelRatio = yRatioScale(lastRatioObj.val);

      if (Math.abs(yLabelPrice - yLabelRatio) < 16) {
        if (yLabelPrice < yLabelRatio) {
          yLabelPrice -= 8;
          yLabelRatio += 8;
        } else {
          yLabelPrice += 8;
          yLabelRatio -= 8;
        }
      }

      directLabelsSvg = `
        <circle cx="${lx1}" cy="${yPriceScale(lastPriceObj.val)}" r="3.5" fill="#0F6B5E" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${lx1 + 6}" y="${yLabelPrice + 3}" fill="#0F6B5E" font-size="9.5" font-weight="700" font-family="var(--font-mono)">
          ¥${lastPriceObj.val.toLocaleString()} (${en ? 'Price' : '均价'})
        </text>
        <circle cx="${lx2}" cy="${yRatioScale(lastRatioObj.val)}" r="3.5" fill="#B45309" stroke="#FFFFFF" stroke-width="1.5" />
        <text x="${lx2 + 6}" y="${yLabelRatio + 3}" fill="#B45309" font-size="9.5" font-weight="700" font-family="var(--font-mono)">
          ${lastRatioObj.val}${en ? 'x (PIR)' : '倍 (收入比)'}
        </text>
      `;
    }

    let xLabelsSvg = '';
    [0, years.indexOf(2008), years.indexOf(2015), years.indexOf(2021), years.length - 1].forEach(idx => {
      if (idx >= 0 && years[idx]) {
        xLabelsSvg += `
          <text x="${xScale(idx)}" y="${height - 8}" text-anchor="middle" fill="#64748B" font-size="9.5" font-family="var(--font-mono)">
            ${years[idx]}
          </text>
        `;
      }
    });

    const peakPriceDisplay = (peakIdx !== -1 && isFiniteNum(avgPrice[peakIdx]))
      ? `¥${avgPrice[peakIdx].toLocaleString()}`
      : '-';

    container.innerHTML = `
      <div class="chart-header">
        <div class="chart-title">${en ? 'Commodity Housing Price & Price-to-Income Ratio' : '商品住宅销售均价与房价收入比轨迹'}</div>
        <div class="chart-unit">
          ${en ? 'Cycle Peak' : '历史峰值'} <strong class="tone-ochre">${peakPriceDisplay}</strong>
        </div>
      </div>

      <div class="chart-svg-container">
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">
          ${gridSvg}
          ${unZoneSvg}
          ${pengGaiSvg}
          ${peakSvg}
          ${pricePath ? `<path d="${pricePath}" fill="none" stroke="#0F6B5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${ratioPath ? `<path d="${ratioPath}" fill="none" stroke="#B45309" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          ${directLabelsSvg}
          ${xLabelsSvg}
          <line id="${containerId}-crosshair" class="chart-crosshair" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" />
          <circle id="${containerId}-dot1" class="chart-hover-dot" cx="0" cy="0" r="4.5" fill="#0F6B5E" />
          <circle id="${containerId}-dot2" class="chart-hover-dot" cx="0" cy="0" r="4.5" fill="#B45309" />
        </svg>
        <div id="${containerId}-tooltip" class="chart-tooltip"></div>
      </div>

      <div class="chart-details-accordion">
        <button type="button" class="accordion-toggle" onclick="this.nextElementSibling.classList.toggle('open')">
          ${en ? 'View Price Methodology & Dual-Earner Ratio Notes' : '查看房价计算口径、双职工家庭模型与空间结构差异'}
        </button>
        <div class="accordion-body">
          <div>${notes || (en ? 'Sourced from NBS commodity residential sales statistics.' : '数据源自国家统计局各省商品房销售统计。')}</div>
          <div class="accordion-legend">
            ${en
              ? 'Teal line: Avg commodity-flat selling price (sales revenue ÷ floor area sold);<br>Ochre line: Price-to-income ratio (90 sqm home ÷ dual-earner disposable income);<br>Shaded band: UN-Habitat 3–6x healthy affordability benchmark.'
              : '青绿线：商品住宅平均销售价格（全省商品住宅销售额除以销售面积）；<br>赭黄线：房价收入比（一套 90㎡ 总房款除以双职工家庭年均可支配收入）；<br>浅青底带：联合国人居署 3 至 6 倍健康合理家庭负担区间。'}
          </div>
        </div>
      </div>
    `;

    ChartRenderer.bindHoverEvents(
      containerId,
      years,
      avgPrice,
      priceToIncomeRatio,
      en ? 'RMB/sqm' : '元/㎡',
      en ? 'x (PIR)' : '倍(收入比)',
      xScale,
      yPriceScale,
      yRatioScale,
      width,
      padding,
      en ? {
        2008: 'GFC down-payment & mortgage rate relief',
        2015: 'Monetized shantytown redevelopment & destocking wave',
        2021: 'Transaction & price cycle peak before credit tightening',
        2024: 'Lower down-payment floors amid regional market divergence'
      } : {
        2008: '国际金融危机期间阶段性降低首置首付门槛与房贷利率',
        2015: '启动棚户区改造货币化安置与商品房去库存周期',
        2021: '商品房成交规模与均价迎来周期峰值与融资收紧拐点',
        2024: '首付比例与按揭利率降至低位，区域房地产进入存量分化期'
      }
    );
  }

  /**
   * 通用悬停交互绑定（自适应 viewBox 缩放与 null 点位安全保护）
   */
  static bindHoverEvents(containerId, years, series1, series2, unit1, unit2, xScale, yScale1, yScale2 = null, width = 460, padding = { left: 42, right: 102 }, turningNotes = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const svgCont = container.querySelector('.chart-svg-container');
    const tooltip = container.querySelector(`#${containerId}-tooltip`);
    const crosshair = container.querySelector(`#${containerId}-crosshair`);
    const dot1 = container.querySelector(`#${containerId}-dot1`);
    const dot2 = container.querySelector(`#${containerId}-dot2`);
    if (!svgCont || !tooltip || !crosshair) return;

    const chartW = width - padding.left - padding.right;

    svgCont.addEventListener('mousemove', e => {
      const rect = svgCont.getBoundingClientRect();
      const scaleX = width / (rect.width || width);
      const mouseX = (e.clientX - rect.left) * scaleX;
      const t = (mouseX - padding.left) / chartW;
      const idx = Math.min(years.length - 1, Math.max(0, Math.round(t * (years.length - 1))));
      const yr = years[idx];
      const x = xScale(idx);

      crosshair.setAttribute('x1', x.toFixed(1));
      crosshair.setAttribute('x2', x.toFixed(1));
      crosshair.style.display = 'block';

      if (dot1 && yScale1) {
        if (isFiniteNum(series1[idx])) {
          dot1.setAttribute('cx', x.toFixed(1));
          dot1.setAttribute('cy', yScale1(series1[idx]).toFixed(1));
          dot1.style.display = 'block';
        } else {
          dot1.style.display = 'none';
        }
      }
      if (dot2 && yScale2) {
        if (isFiniteNum(series2[idx])) {
          dot2.setAttribute('cx', x.toFixed(1));
          dot2.setAttribute('cy', yScale2(series2[idx]).toFixed(1));
          dot2.style.display = 'block';
        } else {
          dot2.style.display = 'none';
        }
      }

      const en = isEn();
      const val1 = isFiniteNum(series1[idx]) ? series1[idx].toLocaleString() : (en ? 'N/A' : '暂无');
      const val2 = isFiniteNum(series2[idx]) ? series2[idx].toLocaleString() : (en ? 'N/A' : '暂无');

      const turnNote = turningNotes[yr]
        ? `<div class="chart-tooltip-note">${turningNotes[yr]}</div>`
        : '';

      tooltip.innerHTML = `
        <div class="chart-tooltip-year">${en ? `${yr} Data` : `${yr} 年数据`}</div>
        <div class="chart-tooltip-row primary">${val1} ${unit1}</div>
        <div class="chart-tooltip-row secondary">${val2} ${unit2}</div>
        ${turnNote}
      `;
      tooltip.style.display = 'block';
    });

    svgCont.addEventListener('mouseleave', () => {
      crosshair.style.display = 'none';
      if (dot1) dot1.style.display = 'none';
      if (dot2) dot2.style.display = 'none';
      tooltip.style.display = 'none';
    });
  }
}
