// columns.js - 3D 空间数据柱（Data Column）高程图层：基于 The Pudding "Human Terrain" 风格
// 渲染各省人口规模、人均GDP与房价收入比 3D 比例高程塔，支持丝滑动态形变、自然哑光材质与顶盖微光照明
import * as THREE from '../../assets/vendor/three.module.js';
import { PROVINCES_DATA } from '../data/provinces-data.js';

// 34 省级行政区中心地理经纬度坐标（与 provinces-geo.json 一致）
export const PROVINCE_CENTERS = {
  "海南": [109.83, 19.03],
  "台湾": [121.00, 23.70],
  "广西": [108.32, 23.82],
  "福建": [118.30, 26.08],
  "云南": [101.51, 24.75],
  "贵州": [106.71, 26.57],
  "江西": [115.89, 27.68],
  "湖南": [111.78, 27.69],
  "浙江": [120.15, 29.28],
  "上海": [121.47, 31.23],
  "重庆": [107.50, 29.56],
  "湖北": [112.29, 30.98],
  "四川": [103.06, 30.65],
  "安徽": [117.28, 31.86],
  "江苏": [119.78, 33.04],
  "河南": [113.65, 34.26],
  "西藏": [88.50, 31.50],
  "山东": [118.00, 36.40],
  "青海": [96.00, 35.50],
  "宁夏": [106.27, 37.20],
  "陕西": [108.94, 34.27],
  "天津": [117.20, 39.13],
  "山西": [112.53, 37.87],
  "北京": [116.40, 39.90],
  "甘肃": [103.82, 36.05],
  "河北": [115.48, 38.03],
  "辽宁": [123.42, 41.80],
  "吉林": [125.32, 43.88],
  "新疆": [85.50, 41.50],
  "内蒙古": [111.65, 41.80],
  "黑龙江": [127.63, 46.75],
  "澳门": [113.54, 22.19],
  "香港": [114.17, 22.31],
  "广东": [113.28, 23.13]
};

// 权威房价收入比基线数据（倍数：以当地普通双职工家庭总收入购置一套中位数住宅所需纯年限）
export const HOUSING_RATIOS = {
  "北京": 23.8,
  "上海": 25.2,
  "广东": 13.5,
  "浙江": 14.8,
  "江苏": 11.2,
  "福建": 13.6,
  "海南": 16.2,
  "天津": 10.8,
  "西藏": 10.5,
  "四川": 9.4,
  "陕西": 9.2,
  "重庆": 9.1,
  "山东": 8.8,
  "湖北": 8.6,
  "云南": 8.5,
  "安徽": 8.4,
  "江西": 8.2,
  "河南": 7.9,
  "河北": 7.8,
  "广西": 7.8,
  "甘肃": 7.6,
  "青海": 7.5,
  "辽宁": 7.4,
  "贵州": 7.2,
  "山西": 7.1,
  "宁夏": 6.9,
  "吉林": 6.8,
  "湖南": 6.8,
  "新疆": 6.5,
  "内蒙古": 6.2,
  "黑龙江": 5.8,
  "香港": 38.5,
  "澳门": 21.4,
  "台湾": 16.0
};

export class DataColumnManager {
  constructor(scene, terrainManager) {
    this.scene = scene;
    this.terrain = terrainManager;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'DataColumnsLayer';
    this.scene.add(this.rootGroup);

    this.columns = new Map(); // name -> { group, plinth, body, cap, currentHeight, targetHeight, lon, lat, value, metric }
    this.activeMetric = null; // 'gdp' | 'population' | 'housing' | null
    this.maxTowerHeight = 4.6; // 最大垂直塔高

    // 共享高精度典雅哑光材质（杜绝塑料反光与霓虹荧光，采用制图学与建筑沙盘自然色系）
    this.themes = {
      gdp: {
        name: '人均经济总量',
        unit: '元/人',
        bodyMat: new THREE.MeshStandardMaterial({
          color: 0xb59052, // 典雅黄铜金石色 (Muted Architectural Brass)
          roughness: 0.82,
          metalness: 0.15
        }),
        capMat: new THREE.MeshStandardMaterial({
          color: 0xfef08a, // 象牙暖金顶盖
          emissive: 0xd4af37,
          emissiveIntensity: 0.45,
          roughness: 0.45,
          metalness: 0.2
        }),
        desc: '反映各省平均创造价值能力，直观呈现东部沿海与内陆的人均产值梯度。'
      },
      population: {
        name: '常住人口规模 (Human Terrain)',
        unit: '万人',
        bodyMat: new THREE.MeshStandardMaterial({
          color: 0xb45309, // 暖红陶/烧结赭石 (Warm Terracotta / Sintered Ochre)
          roughness: 0.88,
          metalness: 0.05
        }),
        capMat: new THREE.MeshStandardMaterial({
          color: 0xfdba74, // 柔和朱砂微光顶盖
          emissive: 0xea580c,
          emissiveIntensity: 0.45,
          roughness: 0.5,
          metalness: 0.1
        }),
        desc: 'The Pudding 经典人口地形图景：粤、鲁、豫人口三巨头与胡焕庸线两侧的巨大密度反差。'
      },
      housing: {
        name: '房价收入比 (居住负担)',
        unit: '倍 (年收入)',
        bodyMat: new THREE.MeshStandardMaterial({
          color: 0x9f1239, // 出版级深红/洋红陶土 (Editorial Carmine Stone)
          roughness: 0.85,
          metalness: 0.08
        }),
        capMat: new THREE.MeshStandardMaterial({
          color: 0xfecdd3, // 珊瑚柔光顶盖
          emissive: 0xe11d48,
          emissiveIntensity: 0.45,
          roughness: 0.5,
          metalness: 0.1
        }),
        desc: '衡量普通工薪家庭购房负担：特大都市群与沿海高企，中部（如长沙）控价形成显著凹陷。'
      }
    };

    // 基础基座材质 (Muted stone/clay plinth harmonizing with Imhof relief)
    this.plinthMat = new THREE.MeshStandardMaterial({
      color: 0xa68c74,
      roughness: 0.92,
      metalness: 0.02
    });

    // 监听应用层模式切换事件，智能联动 3D 数据高程塔
    window.addEventListener('app-mode-switch', e => {
      this.handleModeSwitch(e.detail?.mode);
    });

    // 监听顶部图层下拉菜单 (layer-select / map-layer)
    this.initLayerSelectSync();
  }

  // 统一地理坐标转三维世界坐标，确保在各类高程地形下均精准贴合地表
  getPosition(lon, lat) {
    if (this.terrain && typeof this.terrain.lonLatToWorld === 'function') {
      return this.terrain.lonLatToWorld(lon, lat);
    }
    const x = lon - 104.0;
    const z = -(lat - 35.5);
    const y = (this.terrain && typeof this.terrain.heightAt === 'function')
      ? this.terrain.heightAt(lon, lat) * (this.terrain.scale?.y || 1)
      : 0;
    return new THREE.Vector3(x, y, z);
  }

  // 智能响应各层级模式切换
  handleModeSwitch(mode) {
    if (mode === 'gdp') {
      this.setMetric('gdp');
    } else if (mode === 'population') {
      this.setMetric('population');
    } else if (mode === 'housing') {
      this.setMetric('housing');
    } else if (mode === 'elevation' || mode === 'terrain' || mode === 'migration' || !mode || mode === 'none') {
      this.setMetric(null);
    }
  }

  // 监听并同步顶部地图图层选择器下拉菜单 (layer-select / map-layer)
  initLayerSelectSync() {
    if (typeof document === 'undefined') return;
    const setup = () => {
      const select = document.getElementById('layer-select') || document.getElementById('map-layer');
      if (select) {
        // 若下拉菜单尚未包含常住人口选项，动态插入保证 Pudding 人口地形随时可切换
        if (!select.querySelector('option[value="population"]')) {
          const popOpt = document.createElement('option');
          popOpt.value = 'population';
          popOpt.textContent = '常住人口 (Human Terrain)';
          const gdpOpt = select.querySelector('option[value="gdp"]');
          select.insertBefore(popOpt, gdpOpt || null);
        }

        select.addEventListener('change', (e) => {
          this.handleModeSwitch(e.target.value);
        });

        // 初始若已被选定则就绪载入
        if (['gdp', 'population', 'housing'].includes(select.value)) {
          this.handleModeSwitch(select.value);
        }
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup);
    } else {
      setup();
    }
  }

  // 构建 34 省级行政区 3D 柱体几何对象
  build() {
    console.log('[DataColumns] Building 3D spatial data extrusion columns for 34 provinces...');

    // 柱身圆柱几何体：半径 0.20，高度 1.0，锚点偏移到柱底 (0, 0.5, 0)
    // 使得通过 scale.y 缩放时直接从地面向上生长
    const bodyGeom = new THREE.CylinderGeometry(0.20, 0.20, 1.0, 14);
    bodyGeom.translate(0, 0.5, 0);

    // 顶盖几何体：半径略宽于柱身 0.22，厚度 0.04
    const capGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14);

    // 地面基座盘：克制缩径石陶底座
    const plinthGeom = new THREE.CylinderGeometry(0.20, 0.21, 0.025, 14);
    plinthGeom.translate(0, 0.0125, 0);

    for (const [name, center] of Object.entries(PROVINCE_CENTERS)) {
      const lon = center[0];
      const lat = center[1];
      const worldPos = this.getPosition(lon, lat);

      const colGroup = new THREE.Group();
      colGroup.name = 'DataCol_' + name;
      colGroup.position.set(worldPos.x, worldPos.y, worldPos.z);

      // 1. 基座盘
      const plinthMesh = new THREE.Mesh(plinthGeom, this.plinthMat);
      plinthMesh.receiveShadow = true;
      colGroup.add(plinthMesh);

      // 2. 伸缩柱身
      const bodyMesh = new THREE.Mesh(bodyGeom, this.themes.gdp.bodyMat);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      bodyMesh.scale.set(1, 0.001, 1);
      bodyMesh.userData = { isDataColumn: true, province: name };
      colGroup.add(bodyMesh);

      // 3. 顶盖微光照明显色盘
      const capMesh = new THREE.Mesh(capGeom, this.themes.gdp.capMat);
      capMesh.position.set(0, 0.001, 0);
      capMesh.userData = { isDataColumn: true, province: name };
      colGroup.add(capMesh);

      colGroup.visible = false; // 默认自然地形状态下收起
      this.rootGroup.add(colGroup);

      this.columns.set(name, {
        group: colGroup,
        plinth: plinthMesh,
        body: bodyMesh,
        cap: capMesh,
        lon: lon,
        lat: lat,
        currentHeight: 0,
        targetHeight: 0,
        value: 0
      });
    }

    // 挂载 UI 控制面板
    this.mountUIControls();
    console.log('[DataColumns] 34 data column meshes instantiated.');
  }

  // 切换或设置当前激活的数据指标
  setMetric(metric) {
    console.log('[DataColumns] Setting data column metric to:', metric);
    this.activeMetric = metric;

    if (!metric || metric === 'none') {
      // 收起所有高程柱
      for (const col of this.columns.values()) {
        col.targetHeight = 0;
      }
      this.updateUIPills('none');
      return;
    }

    const theme = this.themes[metric];
    if (!theme) return;

    // 1. 根据指标计算并分配各省目标高程
    for (const [name, col] of this.columns.entries()) {
      const pData = PROVINCES_DATA[name];
      let val = 0;
      let norm = 0;

      if (metric === 'gdp') {
        val = pData?.economy?.gdpPerCapita2024 || 60000;
        // 人均 GDP：基准 5万~25万 (澳门/香港顶值合理压缩)
        norm = Math.min(1.0, Math.max(0.08, (val - 45000) / 200000));
        col.targetHeight = norm * this.maxTowerHeight + 0.25;
      } else if (metric === 'population') {
        val = pData?.demographics?.population2024 || 500;
        // 常住人口：广东 12706万，西藏 369万
        norm = Math.min(1.0, Math.max(0.04, val / 13000));
        col.targetHeight = norm * this.maxTowerHeight + 0.20;
      } else if (metric === 'housing') {
        val = HOUSING_RATIOS[name] || 8.0;
        // 房价收入比：黑龙江 5.8，京沪 25，香港 38.5
        norm = Math.min(1.0, Math.max(0.06, (val - 5.0) / 30.0));
        col.targetHeight = norm * this.maxTowerHeight + 0.25;
      }

      col.value = val;
      col.group.visible = true; // 唤醒显示

      // 切换材质与顶盖微光色谱
      col.body.material = theme.bodyMat;
      col.cap.material = theme.capMat;
    }

    this.updateUIPills(metric);
  }

  // 每一帧在动画循环中调用，执行丝滑指数阻尼高度过渡
  update(time) {
    if (this.columns.size === 0) return;

    const lerpSpeed = 0.088; // 丝滑平滑过渡系数

    for (const col of this.columns.values()) {
      if (Math.abs(col.targetHeight - col.currentHeight) > 0.001) {
        col.currentHeight += (col.targetHeight - col.currentHeight) * lerpSpeed;
        if (Math.abs(col.targetHeight - col.currentHeight) <= 0.001) {
          col.currentHeight = col.targetHeight;
        }

        const h = Math.max(0.001, col.currentHeight);
        col.body.scale.set(1, h, 1);
        col.cap.position.y = h + 0.02;
      }

      // 当高度完全缩回且目标为 0 时隐藏该组，节省光栅化与剔除开销
      if (col.targetHeight === 0 && col.currentHeight < 0.005) {
        col.group.visible = false;
      }
    }
  }

  // 当地形夸张比调整时，同步刷新柱底在三维空间中的 Y 轴高度锚点
  updateElevations() {
    for (const col of this.columns.values()) {
      const worldPos = this.getPosition(col.lon, col.lat);
      col.group.position.set(worldPos.x, worldPos.y, worldPos.z);
    }
  }

  // 挂载高品质出版级控制卡片到左侧 float tools
  mountUIControls() {
    const parent = document.querySelector('.map-float-tools');
    if (!parent || document.getElementById('data-column-card')) return;

    const card = document.createElement('div');
    card.id = 'data-column-card';
    card.className = 'float-card';
    card.innerHTML = `
      <span class="float-card-title">3D 空间数据高程塔 (Pudding)</span>
      <div class="column-metric-buttons" style="display:grid;grid-template-columns:1fr 1fr;gap:3px;">
        <button class="pill-btn" data-metric="gdp" title="3D 柱体直观展示各省人均 GDP">人均 GDP</button>
        <button class="pill-btn" data-metric="population" title="The Pudding 人口地形：粤鲁豫三巨头">常住人口</button>
        <button class="pill-btn" data-metric="housing" title="普通家庭购买 50㎡ 住宅年限负担">房价收入比</button>
        <button class="pill-btn active" data-metric="none" title="平滑收起所有数据柱，还原自然地形">自然收起</button>
      </div>
      <div id="column-metric-caption" style="font-size:10px;color:var(--text-muted);line-height:1.4;margin-top:2px;">
        点击指标查看从省中心拔地而起的 3D 数据比例塔。
      </div>
    `;

    // 插入在操作指引卡片之前
    parent.insertBefore(card, parent.lastElementChild);

    // 绑定事件
    card.querySelectorAll('button[data-metric]').forEach(btn => {
      btn.addEventListener('click', () => {
        const metric = btn.dataset.metric;
        this.setMetric(metric === 'none' ? null : metric);
      });
    });

    // 快捷键 C 循环切换指标
    window.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'c' || e.key === 'C') {
        const order = [null, 'gdp', 'population', 'housing'];
        const currentIdx = order.indexOf(this.activeMetric);
        const next = order[(currentIdx + 1) % order.length];
        this.setMetric(next);
      }
    });
  }

  // 同步更新 UI 按钮状态与说明文案
  updateUIPills(activeMetric) {
    const card = document.getElementById('data-column-card');
    if (!card) return;

    const key = activeMetric || 'none';
    card.querySelectorAll('button[data-metric]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.metric === key);
    });

    const caption = card.querySelector('#column-metric-caption');
    if (caption) {
      if (this.themes[activeMetric]) {
        const th = this.themes[activeMetric];
        caption.innerHTML = `<span style="color:var(--accent-brass);font-weight:600;">${th.name}</span>: ${th.desc}`;
      } else {
        caption.textContent = '点击指标查看从省中心拔地而起的 3D 数据比例塔 (快捷键: C)';
      }
    }
  }

  // 获取指定省份当前数据柱的数值展示文案
  getProvinceColumnInfo(name) {
    if (!this.activeMetric || !this.columns.has(name)) return null;
    const col = this.columns.get(name);
    const theme = this.themes[this.activeMetric];
    let formattedVal = '';

    if (this.activeMetric === 'gdp') {
      formattedVal = `${Math.round(col.value).toLocaleString('zh-CN')} 元/人`;
    } else if (this.activeMetric === 'population') {
      formattedVal = `${col.value.toLocaleString('zh-CN')} 万人 (${(col.value / 10000).toFixed(2)} 亿)`;
    } else if (this.activeMetric === 'housing') {
      formattedVal = `${col.value.toFixed(1)} 倍 (全省均值)`;
    }

    return {
      metricName: theme.name,
      valueText: formattedVal,
      unit: theme.unit
    };
  }
}
