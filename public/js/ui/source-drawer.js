// source-drawer.js - 权威数据源、查证时间、置信度评级与口径说明模态框
import { SOURCES_REGISTRY } from '../data/sources-data.js';
import { isEn, getLocalizedSource } from '../i18n/i18n.js';

const KEY_ALIASES = {
  NBS_2024_COMM: ['NBS_2024_COMM', 'NBS_2025_COMM', 'NBS_YB_GDP'],
  NBS_2025_COMM: ['NBS_2025_COMM', 'NBS_2024_COMM', 'NBS_YB_GDP'],
  MOF_FISCAL_2024: ['MOF_FISCAL_2024', 'NBS_YB_GDP'],
  MIIT_NBS_2024: ['MIIT_NBS_2024', 'NBS_YB_GDP']
};

export class SourceDrawer {
  constructor() {
    this.modal = document.getElementById('sources-modal');
    this.closeBtn = document.getElementById('close-sources-modal-btn');
    this.lastFocusKey = null;
    this.init();
  }

  init() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }

    if (this.modal) {
      this.modal.addEventListener('click', e => {
        if (e.target === this.modal) this.close();
      });
    }

    const openBtn = document.getElementById('btn-open-sources');
    if (openBtn) {
      openBtn.addEventListener('click', () => this.open());
    }

    const bottomSourceBtn = document.getElementById('btn-bottom-sources');
    if (bottomSourceBtn) {
      bottomSourceBtn.addEventListener('click', () => this.open());
    }

    // 全局委托：任何 [溯源] 触发器点击均直接定位至对应出处条目
    document.addEventListener('click', e => {
      const refBtn = e.target.closest('.source-ref-btn[data-source-key]');
      if (refBtn) {
        const key = refBtn.dataset.sourceKey || null;
        this.open(key);
      }
    });

    window.openSourceDrawer = focusKey => this.open(focusKey);

    if (typeof window !== 'undefined') {
      window.addEventListener('app-lang-change', () => {
        if (this.modal && this.modal.classList.contains('visible')) {
          this.renderContent(this.lastFocusKey);
        }
      });
    }
  }

  resolveFocusKey(focusKey) {
    if (!focusKey) return null;
    if (SOURCES_REGISTRY[focusKey]) return focusKey;
    const candidates = KEY_ALIASES[focusKey] || [];
    for (const k of candidates) {
      if (SOURCES_REGISTRY[k]) return k;
    }
    return null;
  }

  open(focusKey = null) {
    if (!this.modal) return;
    const resolvedKey = this.resolveFocusKey(focusKey);
    this.lastFocusKey = resolvedKey;
    this.renderContent(resolvedKey);
    this.modal.classList.add('visible');

    if (resolvedKey) {
      const targetCard = this.modal.querySelector(`.source-item-card[data-source-key="${resolvedKey}"]`);
      if (targetCard) {
        requestAnimationFrame(() => {
          targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    }
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('visible');
  }

  renderContent(focusKey = null) {
    const listContainer = document.getElementById('sources-list-container');
    if (!listContainer) return;

    const en = isEn();
    let html = '';
    for (const [key, rawItem] of Object.entries(SOURCES_REGISTRY)) {
      const item = getLocalizedSource(key, rawItem);
      const isFocused = focusKey && key === focusKey;
      html += `
        <article class="source-item-card${isFocused ? ' focused' : ''}" data-source-key="${key}">
          <div class="source-item-header">
            <span class="source-item-title">${item.title}</span>
            <span class="source-item-confidence">${item.confidence}</span>
          </div>
          <div class="source-item-meta">
            <span>${en ? 'Agency' : '发布机构'}：${item.agency}</span>
            <span>${en ? 'Period' : '覆盖年份'}：${item.years}</span>
            <span>${en ? 'Verified' : '最近查证'}：${item.verifiedDate}</span>
          </div>
          <p class="source-item-notes">${item.notes}</p>
          <div class="source-item-link">
            <a href="${item.url}" target="_blank" rel="noopener noreferrer">${en ? 'Official Source & Archive' : '查看原始出处与公报索引'}</a>
          </div>
        </article>
      `;
    }

    html += en ? `
      <div class="source-special-card warning">
        <h4>Why Subjective "Happiness Indexes" Are Excluded</h4>
        <p>
          This atlas omits commercial "happiness" and unreviewed city livability rankings, which often rely on small samples, leading survey phrasing, and opaque weights that preclude fair provincial comparison.
          Instead, it anchors living-cost views in verifiable NBS series: <strong>median per-capita disposable income</strong>, <strong>home price-to-income ratios</strong>, <strong>monthly migrant wages</strong>, and <strong>statutory minimum wages</strong>.
        </p>
      </div>

      <div class="source-special-card">
        <h4>Note on Administrative Boundaries, Vertical Relief Exaggeration & 3D Dioramas</h4>
        <p>
          1. <strong>Boundaries & Separate Frameworks</strong>: Base boundaries cover all 34 provincial-level regions for spatial reference only. Hong Kong, Macau, and Taiwan use their respective official statistical agencies converted at 2024 average exchange rates.<br>
          2. <strong>Vertical Relief Exaggeration (20× to 60×)</strong>: Under 35°N equirectangular approximation, slider 1.0 corresponds to ~<strong>20×</strong> physical elevation exaggeration and default 3.0 corresponds to ~<strong>60×</strong> to make basins, plateaus, and terrain steps legible. Onshore depressions (such as Turpan) retain negative values; ocean cells clamp to 0.<br>
          3. <strong>Procedural 3D Dioramas</strong>: Landmarks such as Canton Tower, Yantian cranes, giant pandas, Daqing pumpjacks, canyon bridges, Lujiazui, and Potala Palace are stylized procedural miniatures for spatial orientation rather than architectural 1:1 survey models.
        </p>
      </div>
    ` : `
      <div class="source-special-card warning">
        <h4>关于“幸福指数”与主观榜单指标的特别留白说明</h4>
        <p>
          本系统不收录未经独立同行评审或由商业机构发布的所谓“各省幸福指数”“宜居排行榜”。
          既有商业幸福感榜单普遍存在抽样样本偏小、问卷诱导性强与口径不透明问题，难以进行跨省科学比较。
          系统坚持采用国家统计局<strong>居民人均可支配收入中位数</strong>、<strong>房价收入比</strong>、<strong>农民工月均工资</strong>与<strong>最低工资标准</strong>等可核验客观指标，呈现劳动者真实处境。
        </p>
      </div>

      <div class="source-special-card">
        <h4>关于地图边界、垂直高程夸张与微缩示意模型的严谨声明</h4>
        <p>
          1. <strong>地图边界与统计体系</strong>：底图依据公开标准行政区划绘制全国 34 个省级行政区及南海诸岛边界；对香港、澳门、台湾单独标明特区或地方统计口径与汇率折算规则；存在历史争议的边界按实标明现状。<br>
          2. <strong>高程垂直夸张（20× 至 60×）</strong>：按 35°N 等距圆柱投影折算，滑块基准 1.0 对应约 <strong>20×</strong> 真实物理垂直夸张，默认 3.0 对应约 <strong>60×</strong> 视觉夸张（可调区间 20× 至 60×），旨在增强高原、盆地与阶梯地形的空间辨识度；吐鲁番盆地等陆地负高程保持实测负值采样，海域统一归零。<br>
          3. <strong>微缩示意模型</strong>：地图展示的广州塔、盐田港、大熊猫、抽油机、峡谷大桥、东方明珠、复兴号与布达拉宫等三维模型均为程序化艺术示意，用于建立地理空间直觉，不代表真实测绘比例。
        </p>
      </div>
    `;

    listContainer.innerHTML = html;
  }
}
