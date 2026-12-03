// main.js - 应用主调度器、统一 2D 标签防重叠管线、图层配色缓存与交互路由
import * as THREE from '../assets/vendor/three.module.js';
import { OrbitControls } from '../assets/vendor/OrbitControls.js';

import { TerrainManager } from './map/terrain.js';
import { BoundaryManager } from './map/boundaries.js';
import { CameraController } from './map/camera.js';
import { SceneManager } from './map/scenes.js';
import { MigrationManager } from './map/migration.js';
import { HOUSING_RATIOS } from './map/columns.js';

import { PanelManager } from './ui/panel.js';
import { SourceDrawer } from './ui/source-drawer.js';
import { AccessibilityManager } from './ui/accessibility.js';
import { PROVINCES_DATA } from './data/provinces-data.js';
import { GEO_DIVIDERS_CONFIG, distToSegment, distToPolyline } from './data/dividers-config.js';
import {
  isEn,
  toggleLang,
  applyDocumentLang,
  t,
  getProvinceShortName,
  getProvinceFullName,
  getProvinceCapital
} from './i18n/i18n.js';

/**
 * 统一屏幕空间标签防碰撞调度器 (Read-Then-Write 批处理，零 AABB 重叠)
 * 优先级：Selected/Compare Province (100) > Hu Line Badges & Tag (90) > Qinling Tag (85) > Staircase Tags (75) > Province Badges (55) > River Micro-Labels (40)
 */
class LabelCollisionManager {
  constructor() {
    this._boxCache = new WeakMap();
    this._tempVec = new THREE.Vector3();
    this._nudges = [
      [0, -18],
      [0, 18],
      [24, 0],
      [-24, 0]
    ];
    this.padding = 6;
    this._allTracked = new Set();

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => this.invalidateCache());
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => this.invalidateCache());
    }
  }

  invalidateCache() {
    for (const el of this._allTracked) {
      const meta = this._boxCache.get(el);
      if (meta) {
        meta.w = 0;
        meta.h = 0;
      }
    }
  }

  update(items, camera, width, height, getWorldPosFn) {
    if (!items || items.length === 0 || !camera || width <= 0 || height <= 0) return;

    const toHide = [];
    const activeEntries = [];
    const needsMeasure = [];

    // Phase 1: 批量只读当前已可见元素的真实尺寸，仅对未缓存或状态变更项进行批处理测量
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const el = item.element;
      if (!el) continue;
      this._allTracked.add(el);

      let meta = this._boxCache.get(el);
      if (!meta) {
        meta = { w: 0, h: 0, lastSelected: false, lastVisible: false };
        this._boxCache.set(el, meta);
      }

      if (!item.active) {
        if (meta.lastVisible !== false) {
          toHide.push({ item, meta });
        }
        continue;
      }

      const isSel = !!item.isSelectedOrCompare;
      if (meta.lastVisible && meta.lastSelected === isSel && meta.w > 0) {
        const curW = el.offsetWidth;
        const curH = el.offsetHeight;
        if (curW > 0 && curH > 0) {
          meta.w = curW;
          meta.h = curH;
        }
      } else if (meta.w === 0 || meta.lastSelected !== isSel) {
        needsMeasure.push({ item, meta, isSel });
      }

      const worldPos = getWorldPosFn(item.lon, item.lat, item.yOffset || 0);
      this._tempVec.copy(worldPos);
      this._tempVec.project(camera);

      const inFront = this._tempVec.z < 1.0 && this._tempVec.z > -1.0;
      const sx = (this._tempVec.x * 0.5 + 0.5) * width;
      const sy = (-(this._tempVec.y * 0.5) + 0.5) * height;

      activeEntries.push({
        item,
        meta,
        idx: i,
        sx,
        sy,
        inFront
      });
    }

    if (needsMeasure.length > 0) {
      for (const m of needsMeasure) {
        m.item.element.style.visibility = 'hidden';
        m.item.element.style.display = m.item.displayMode || 'block';
      }
      for (const m of needsMeasure) {
        m.meta.w = m.item.element.offsetWidth || 44;
        m.meta.h = m.item.element.offsetHeight || 22;
        m.meta.lastSelected = m.isSel;
      }
    }

    // Phase 2: 纯数学优先级排序与严格 AABB 避让（零 DOM 访问）
    activeEntries.sort((a, b) => {
      const pDiff = b.item.priority - a.item.priority;
      return pDiff !== 0 ? pDiff : a.idx - b.idx;
    });

    const occupied = [];
    const pad = this.padding;
    const toShow = [];

    const tryFit = (cx, cy, w, h) => {
      const left = cx - w * 0.5;
      const right = cx + w * 0.5;
      const top = cy - h * 0.5;
      const bottom = cy + h * 0.5;

      if (left < 10 || right > width - 10 || top < 56 || bottom > height - 36) {
        return null;
      }
      for (let j = 0; j < occupied.length; j++) {
        const o = occupied[j];
        if (!(right + pad <= o.left || left >= o.right + pad || bottom + pad <= o.top || top >= o.bottom + pad)) {
          return null;
        }
      }
      return { left, right, top, bottom };
    };

    for (let i = 0; i < activeEntries.length; i++) {
      const entry = activeEntries[i];
      const { item, meta, sx, sy, inFront } = entry;

      if (!inFront) {
        toHide.push(entry);
        continue;
      }

      const baseX = Math.round(sx);
      const baseY = Math.round(sy);
      let outX = baseX;
      let outY = baseY;
      let box = tryFit(baseX, baseY, meta.w, meta.h);

      if (!box && (item.isDivider || item.priority >= 100)) {
        for (let n = 0; n < this._nudges.length; n++) {
          const nx = baseX + this._nudges[n][0];
          const ny = baseY + this._nudges[n][1];
          const cand = tryFit(nx, ny, meta.w, meta.h);
          if (cand) {
            box = cand;
            outX = nx;
            outY = ny;
            break;
          }
        }
      }

      if (box) {
        occupied.push(box);
        toShow.push({ item, meta, outX, outY });
      } else {
        toHide.push(entry);
      }
    }

    // Phase 3: 批量写入 DOM 样式
    for (let i = 0; i < toHide.length; i++) {
      const { item, meta } = toHide[i];
      const el = item.element;
      if (meta.lastVisible !== false || el.style.visibility === 'hidden') {
        el.style.display = 'none';
        el.style.visibility = '';
        meta.lastVisible = false;
      }
    }

    for (let i = 0; i < toShow.length; i++) {
      const { item, meta, outX, outY } = toShow[i];
      const el = item.element;
      const mode = item.displayMode || 'block';
      if (meta.lastVisible !== true || el.style.display !== mode) {
        el.style.display = mode;
      }
      if (el.style.visibility !== '') {
        el.style.visibility = '';
      }
      el.style.transform = 'translate(-50%, -50%)';
      el.style.left = `${outX}px`;
      el.style.top = `${outY}px`;
      meta.lastVisible = true;
    }
  }
}

export class App {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentMode = 'elevation'; // 'elevation' | 'population' | 'gdp' | 'housing' | 'migration'
    this.activeProvince = null;
    this.compareProvince = null;
    this.activeFilter = null;
    this.labelManager = new LabelCollisionManager();
    this.layerMaterials = this.initCachedLayerMaterials();

    this.initThree();
    this.initManagers();
    this.initUI();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // 预创建并缓存地图专题图层线条材质（矿石出版配色，避免切换图层时重复分配显存）
  initCachedLayerMaterials() {
    return {
      gdpHigh: new THREE.LineBasicMaterial({ color: 0x0f6b5e, linewidth: 2.5, transparent: true, opacity: 0.96 }),
      gdpMidHigh: new THREE.LineBasicMaterial({ color: 0x2c697e, linewidth: 2, transparent: true, opacity: 0.88 }),
      gdpMid: new THREE.LineBasicMaterial({ color: 0x475569, linewidth: 1.8, transparent: true, opacity: 0.78 }),
      gdpBase: new THREE.LineBasicMaterial({ color: 0x64748b, linewidth: 1.5, transparent: true, opacity: 0.60 }),
      housingHigh: new THREE.LineBasicMaterial({ color: 0x8b491d, linewidth: 2.5, transparent: true, opacity: 0.96 }),
      housingMid: new THREE.LineBasicMaterial({ color: 0xb45309, linewidth: 2, transparent: true, opacity: 0.80 }),
      housingBase: new THREE.LineBasicMaterial({ color: 0x64748b, linewidth: 1.5, transparent: true, opacity: 0.45 })
    };
  }

  initThree() {
    console.log('[App] Initializing WebGL Renderer...');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdce8eb); // 典雅海雾浅色背景，消除初始暗屏闪烁
    this.scene.fog = new THREE.FogExp2(0xdce8eb, 0.004);

    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.5, 300);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minDistance = 6.0;
    this.controls.maxDistance = 80.0;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x536747, 0.8);
    this.scene.add(hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6df, 1.4);
    this.sunLight.position.set(25, 40, -15);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 100;
    this.sunLight.shadow.camera.left = -35;
    this.sunLight.shadow.camera.right = 35;
    this.sunLight.shadow.camera.top = 30;
    this.sunLight.shadow.camera.bottom = -30;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  async initManagers() {
    this.terrain = new TerrainManager(this.scene);
    this.cameraController = new CameraController(this.camera, this.controls, this.terrain);
    this.boundaries = new BoundaryManager(this.scene, this.terrain);
    this.scenes = new SceneManager(this.scene, this.terrain, this.cameraController);
    this.migration = new MigrationManager(this.scene, this.terrain);

    this.panel = new PanelManager(this.cameraController);
    this.sourceDrawer = new SourceDrawer();
    this.accessibility = new AccessibilityManager(this);

    try {
      await this.terrain.loadAndBuild();
      await this.boundaries.loadAndBuild();
      this.scenes.buildAllScenes();
      this.migration.buildFlows(this.boundaries.geoData);
      this.populateRegionSelect();
      this.setupInteractions();
      console.log('[App] All subsystems initialized and ready.');
    } catch (err) {
      console.error('[App] Initialization error:', err);
      const loadingEl = document.getElementById('loading-overlay');
      if (loadingEl) {
        loadingEl.innerHTML = `<div style="color:#b91c1c;font-size:15px;">加载失败: ${err.message}</div>`;
      }
    }

    const loadingEl = document.getElementById('loading-overlay');
    if (loadingEl) {
      loadingEl.style.opacity = '0';
      setTimeout(() => loadingEl.remove(), 400);
    }
  }

  // 同步或从 boundaries.provinceMeshes 填充省区选择下拉框，彻底取代轮询脚本
  populateRegionSelect() {
    const regionSelect = document.getElementById('region-select');
    if (!regionSelect || !this.boundaries?.provinceMeshes) return;

    const locale = isEn() ? 'en-US' : 'zh-CN';
    const keys = Array.from(this.boundaries.provinceMeshes.keys()).sort((a, b) =>
      getProvinceShortName(a).localeCompare(getProvinceShortName(b), locale)
    );
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = t('regionSelectPlaceholder');
    regionSelect.innerHTML = '';
    regionSelect.appendChild(placeholder);

    for (const prov of keys) {
      const opt = document.createElement('option');
      opt.value = prov;
      const pData = PROVINCES_DATA[prov];
      const suffix = pData?.isDeep ? t('deepSuffix') : '';
      opt.textContent = `${getProvinceFullName(prov, pData)}${suffix}`;
      regionSelect.appendChild(opt);
    }

    if (!regionSelect._boundByApp) {
      regionSelect._boundByApp = true;
      regionSelect.addEventListener('change', e => {
        if (e.target.value) {
          this.selectProvince(e.target.value);
        } else {
          this.resetToNationalView();
        }
      });
    }
    regionSelect.value = this.activeProvince || '';
  }

  setupInteractions() {
    const canvas = this.renderer.domElement;
    const hoverCard = document.getElementById('hover-card');

    let hoverDwellTimer = null;
    let pendingProvince = null;
    let lastClientX = 0;
    let lastClientY = 0;
    const DWELL_DELAY_MS = 800;
    const MOVE_THRESHOLD_PX = 6;

    const hideHoverCard = () => {
      if (hoverDwellTimer) {
        clearTimeout(hoverDwellTimer);
        hoverDwellTimer = null;
      }
      pendingProvince = null;
      if (hoverCard && hoverCard.classList.contains('visible')) {
        hoverCard.classList.remove('visible');
      }
    };

    // 判定当前光标是否处于分界线走廊缓冲区或与高优先级 UI 互斥（读取共享 GEO_DIVIDERS_CONFIG）
    const shouldSuppressProvinceHover = (lon, lat, target) => {
      if (target && target.closest) {
        if (target.closest('.divider-badge, .divider-line-tag, .map-divider-tag, .geo-divider-callout, .diorama-marker, .river-label, .map-label, .map-tools, #detail-panel')) {
          return true;
        }
      }

      const calloutEl = document.getElementById('geo-divider-callout') || window.panelManager?.calloutElement;
      if (calloutEl && !calloutEl.classList.contains('hidden')) {
        return true;
      }

      if (this.terrain && this.terrain.dividersVisible && lon != null && lat != null) {
        const { huLine, qinlingLine, staircase1, staircase2 } = GEO_DIVIDERS_CONFIG;
        const [huStart, huEnd] = huLine.waypoints;
        if (distToSegment(lon, lat, huStart[0], huStart[1], huEnd[0], huEnd[1]) < huLine.bufferRadius) return true;
        if (distToPolyline(lon, lat, qinlingLine.waypoints) < qinlingLine.bufferRadius) return true;
        if (distToPolyline(lon, lat, staircase1.waypoints) < staircase1.bufferRadius) return true;
        if (distToPolyline(lon, lat, staircase2.waypoints) < staircase2.bufferRadius) return true;
      }

      return false;
    };

    const applySmartPosition = (clientX, clientY) => {
      if (!hoverCard) return;
      const cardW = 236;
      const cardH = 142;
      const mapRect = canvas.getBoundingClientRect();
      const rightReserved = document.getElementById('detail-panel')?.classList.contains('open') ? 480 : 80;

      let left = clientX + 20;
      if (left + cardW > window.innerWidth - rightReserved) {
        left = clientX - cardW - 20;
      }
      left = Math.max(mapRect.left + 16, Math.min(left, window.innerWidth - cardW - 16));

      let top = clientY - (cardH / 2);
      top = Math.max(mapRect.top + 76, Math.min(top, window.innerHeight - cardH - 45));

      hoverCard.style.left = `${Math.round(left)}px`;
      hoverCard.style.top = `${Math.round(top)}px`;
    };

    canvas.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      const hitInfo = this.boundaries.handlePointerMove(e, this.camera, rect);

      if (hitInfo && hitInfo.point) {
        document.getElementById('status-coords').textContent = isEn()
          ? `${hitInfo.lon.toFixed(2)}°E, ${hitInfo.lat.toFixed(2)}°N`
          : `经度 ${hitInfo.lon.toFixed(2)}°E, 纬度 ${hitInfo.lat.toFixed(2)}°N`;
        const u = (hitInfo.lon - 72.0) / 64.0;
        const v = (55.0 - hitInfo.lat) / 39.0;
        const elev = this.terrain.sampleElevation(u, v);
        const isLand = this.terrain.isLandAt ? this.terrain.isLandAt(u, v) : false;
        document.getElementById('status-elev').textContent =
          (elev !== 0 || isLand)
            ? (isEn() ? `${Math.round(elev)} m` : `${Math.round(elev)} 米`)
            : (isEn() ? 'Sea / Coast' : '海平面 / 沿海');
      }

      const suppress = hitInfo ? shouldSuppressProvinceHover(hitInfo.lon, hitInfo.lat, e.target) : true;
      if (suppress || !hitInfo || !hitInfo.province) {
        hideHoverCard();
        return;
      }

      const prov = hitInfo.province;
      const distMoved = Math.hypot(e.clientX - lastClientX, e.clientY - lastClientY);

      if (prov !== pendingProvince || distMoved > MOVE_THRESHOLD_PX) {
        hideHoverCard();
        pendingProvince = prov;
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        hoverDwellTimer = setTimeout(() => {
          const provData = PROVINCES_DATA[prov];
          if (!provData) return;

          const gdpVal = provData.economy?.gdp2024;
          const popVal = provData.demographics?.population2024;
          hoverCard.querySelector('.hover-name').textContent = getProvinceShortName(prov);
          hoverCard.querySelector('.hover-seat').textContent = isEn()
            ? `Seat: ${getProvinceCapital(prov, provData.capital)}`
            : `首府: ${provData.capital}`;
          hoverCard.querySelector('#hover-gdp').textContent = typeof gdpVal === 'number'
            ? (isEn() ? `${(gdpVal / 10).toLocaleString('en-US', { maximumFractionDigits: 0 })}B RMB` : `${gdpVal.toLocaleString('zh-CN')} 亿`)
            : (gdpVal || '-');
          hoverCard.querySelector('#hover-pop').textContent = typeof popVal === 'number'
            ? (isEn()
              ? (popVal >= 100 ? `${(popVal / 100).toFixed(2)}M` : `${(popVal * 10).toLocaleString('en-US', { maximumFractionDigits: 0 })}k`)
              : `${popVal.toLocaleString('zh-CN')} 万`)
            : (popVal || '-');

          const badgeEl = hoverCard.querySelector('#hover-badge');
          const colInfo = this.scenes?.dataColumns?.getProvinceColumnInfo(prov);
          if (colInfo) {
            badgeEl.textContent = isEn() ? `Bar: ${colInfo.valueText}` : `数据柱：${colInfo.valueText}`;
            badgeEl.style.display = 'inline-block';
          } else if (provData.isDeep) {
            badgeEl.textContent = isEn() ? 'Deep Dive (3D Diorama & 20-Yr Series)' : '深度探索区（微缩场景与20年曲线）';
            badgeEl.style.display = 'inline-block';
          } else if (provData.special) {
            badgeEl.textContent = isEn() ? t('hoverRegionBadge') : provData.special;
            badgeEl.style.display = 'inline-block';
          } else {
            badgeEl.style.display = 'none';
          }

          applySmartPosition(lastClientX, lastClientY);
          hoverCard.classList.add('visible');
        }, DWELL_DELAY_MS);
      }
    });

    canvas.addEventListener('pointerleave', hideHoverCard);
    canvas.addEventListener('pointerdown', hideHoverCard);
    canvas.addEventListener('wheel', hideHoverCard, { passive: true });
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') hideHoverCard();
    });

    canvas.addEventListener('click', e => {
      const rect = canvas.getBoundingClientRect();
      const hitInfo = this.boundaries.handlePointerMove(e, this.camera, rect);
      if (hitInfo && hitInfo.province) {
        this.selectProvince(hitInfo.province);
      }
    });

    this.scenes.onSelectSceneCallback = name => {
      this.selectProvince(name);
    };

    window.addEventListener('app-mode-switch', e => {
      if (e.detail?.mode) {
        this.setLayerMode(e.detail.mode);
      }
    });
  }

  selectProvince(name) {
    this.activeProvince = name;
    this.compareProvince = null;
    this.boundaries.setCompareProvinces(name, null);
    this.scenes.setCompareProvinces(name, null);

    if (this.currentMode === 'migration' && this.migration?.focusProvince) {
      this.migration.focusProvince(name);
    }

    const regionSelect = document.getElementById('region-select');
    if (regionSelect) regionSelect.value = name || '';

    const provData = PROVINCES_DATA[name];
    const geoEntry = this.boundaries.provinceMeshes.get(name);

    if (provData && geoEntry) {
      const center = geoEntry.props.center;
      this.cameraController.flyToProvince(name, center);
      this.panel.open(name);
      const displayFull = getProvinceFullName(name, provData);
      document.getElementById('status-province').textContent = displayFull;
      this.accessibility.announce(isEn() ? `Focused and opened ${displayFull} profile` : `已聚焦并展开 ${displayFull} 深度数据抽屉`);
    }
  }

  resetToNationalView() {
    this.activeProvince = null;
    this.compareProvince = null;
    this.boundaries.setCompareProvinces(null, null);
    this.scenes.setCompareProvinces(null, null);
    if (this.migration?.focusProvince) {
      this.migration.focusProvince(null);
    }

    const regionSelect = document.getElementById('region-select');
    if (regionSelect) regionSelect.value = '';

    this.panel.close();
    this.cameraController.resetToNationalView();
    document.getElementById('status-province').textContent = t('statusNational');
  }

  // 公开接口：双省同屏对比（primary: 陶土红 #8b491d，secondary: 松针青 #0F6B5E，自动调整取景覆盖两省）
  setCompareProvinces(primaryName, secondaryName) {
    const hadCompare = !!this.compareProvince;
    this.activeProvince = primaryName || null;
    this.compareProvince = (secondaryName && secondaryName !== primaryName) ? secondaryName : null;

    if (this.boundaries?.setCompareProvinces) {
      this.boundaries.setCompareProvinces(this.activeProvince, this.compareProvince);
    }
    if (this.scenes?.setCompareProvinces) {
      this.scenes.setCompareProvinces(this.activeProvince, this.compareProvince);
    }
    if (this.currentMode === 'migration' && this.migration?.focusProvince) {
      this.migration.focusProvince(this.activeProvince);
    }
    if (this.currentMode === 'gdp') {
      this.applyGdpLayer();
    } else if (this.currentMode === 'housing') {
      this.applyHousingLayer();
    }

    if (this.activeProvince && this.compareProvince && this.cameraController && this.boundaries?.provinceMeshes) {
      const entryA = this.boundaries.provinceMeshes.get(this.activeProvince);
      const entryB = this.boundaries.provinceMeshes.get(this.compareProvince);
      if (entryA?.props?.center && entryB?.props?.center) {
        const [lonA, latA] = entryA.props.center;
        const [lonB, latB] = entryB.props.center;
        const span = Math.hypot((lonA - lonB) * this.terrain.cos35, latA - latB);
        if (span >= 15.0) {
          this.cameraController.resetToNationalView();
        } else {
          const midLon = (lonA + lonB) / 2;
          const midLat = (latA + latB) / 2;
          const worldMid = this.terrain.lonLatToWorld(midLon, midLat);
          const dist = Math.max(12.5, span * 1.45 + 6.5);
          this.cameraController.endTarget.set(worldMid.x, worldMid.y, worldMid.z);
          this.cameraController.endPos.set(worldMid.x * 0.95, worldMid.y + dist * 0.85, worldMid.z + dist);
          this.cameraController.startAnimation();
        }
      }
    } else if (hadCompare && !this.compareProvince && this.activeProvince && this.cameraController && this.boundaries?.provinceMeshes) {
      const entryA = this.boundaries.provinceMeshes.get(this.activeProvince);
      if (entryA?.props?.center) {
        this.cameraController.flyToProvince(this.activeProvince, entryA.props.center);
      }
    }

    return { primary: this.activeProvince, compare: this.compareProvince };
  }

  // 公开接口：指标反控地图高亮筛选
  setMapFilter(filterKeyOrPredicate, label = null) {
    if (!filterKeyOrPredicate || filterKeyOrPredicate === 'reset' || filterKeyOrPredicate === 'none') {
      this.activeFilter = null;
      if (this.boundaries?.setFilterMatches) {
        this.boundaries.setFilterMatches(null);
      }
      return { matched: [], label: null };
    }

    let predicate = null;
    if (typeof filterKeyOrPredicate === 'function') {
      predicate = filterKeyOrPredicate;
    } else if (filterKeyOrPredicate === 'fiscal_low') {
      predicate = (_name, p) => (p.economy?.fiscalAutonomy ?? 100) < 40;
    } else if (filterKeyOrPredicate === 'aging_deep') {
      predicate = (_name, p) => (p.demographics?.agingRate60 ?? 0) >= 22;
    } else if (filterKeyOrPredicate === 'inflow_hub') {
      predicate = (_name, p) => {
        const status = p.demographics?.migrationStatus || '';
        const change = p.demographics?.popChange10y;
        return status.includes('净流入') || (typeof change === 'number' && change >= 12);
      };
    } else if (filterKeyOrPredicate === 'housing_high') {
      predicate = (name, p) => {
        const ratio = HOUSING_RATIOS[name] ?? (
          (p.livelihood?.housingPrice2024 && p.livelihood?.medianIncomeUrban)
            ? (p.livelihood.housingPrice2024 * 70) / (p.livelihood.medianIncomeUrban * 2)
            : 0
        );
        return ratio >= 14;
      };
    }

    const matched = [];
    if (predicate && this.boundaries?.provinceMeshes) {
      for (const name of this.boundaries.provinceMeshes.keys()) {
        const p = PROVINCES_DATA[name];
        if (p && predicate(name, p)) {
          matched.push(name);
        }
      }
    }

    this.activeFilter = { key: filterKeyOrPredicate, label: label || String(filterKeyOrPredicate), matched };
    if (this.boundaries?.setFilterMatches) {
      this.boundaries.setFilterMatches(new Set(matched));
    }

    return { matched, label: this.activeFilter.label };
  }

  // 公开接口：获取省份权威数据结构
  getProvinceData(name) {
    return PROVINCES_DATA[name] || null;
  }

  setLayerMode(mode) {
    if (this.currentMode === mode && mode !== 'migration') {
      // 同步外部下拉框即可
    }
    this.currentMode = mode;
    console.log('[App] Switching layer mode to:', mode);

    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    const layerSelect = document.getElementById('layer-select');
    if (layerSelect && layerSelect.value !== mode) {
      layerSelect.value = mode;
    }

    if (mode === 'migration') {
      this.migration.setVisible(true);
      if (this.migration.focusProvince) {
        this.migration.focusProvince(this.activeProvince);
      }
    } else {
      this.migration.setVisible(false);
    }

    if (mode === 'gdp') {
      this.applyGdpLayer();
      if (this.scenes?.setDataColumnMetric) this.scenes.setDataColumnMetric('gdp');
    } else if (mode === 'housing') {
      this.applyHousingLayer();
      if (this.scenes?.setDataColumnMetric) this.scenes.setDataColumnMetric('housing');
    } else if (mode === 'population') {
      this.resetLayerStyling();
      if (this.scenes?.setDataColumnMetric) this.scenes.setDataColumnMetric('population');
    } else {
      this.resetLayerStyling();
      if (this.scenes?.setDataColumnMetric) this.scenes.setDataColumnMetric(null);
    }
  }

  applyGdpLayer() {
    for (const [name, entry] of this.boundaries.provinceMeshes.entries()) {
      const p = PROVINCES_DATA[name];
      if (!p) continue;

      if (name === this.activeProvince) {
        this.boundaries.setProvinceState(name, 'selected');
        continue;
      }
      if (name === this.compareProvince) {
        this.boundaries.setProvinceState(name, 'compare');
        continue;
      }

      const gdp = p.economy.gdp2024;
      let mat = this.layerMaterials.gdpBase;
      if (gdp > 100000) mat = this.layerMaterials.gdpHigh;
      else if (gdp > 50000) mat = this.layerMaterials.gdpMidHigh;
      else if (gdp > 20000) mat = this.layerMaterials.gdpMid;

      entry.group.traverse(child => {
        if (child.isLine) {
          child.material = child.userData?.isCasing ? this.boundaries.matDefaultCasing : mat;
        }
      });
    }
  }

  applyHousingLayer() {
    for (const [name, entry] of this.boundaries.provinceMeshes.entries()) {
      const p = PROVINCES_DATA[name];
      if (!p) continue;

      if (name === this.activeProvince) {
        this.boundaries.setProvinceState(name, 'selected');
        continue;
      }
      if (name === this.compareProvince) {
        this.boundaries.setProvinceState(name, 'compare');
        continue;
      }

      const ratio = HOUSING_RATIOS[name] ?? 8.0;
      let mat = this.layerMaterials.housingBase;
      if (ratio >= 14) mat = this.layerMaterials.housingHigh;
      else if (ratio >= 9) mat = this.layerMaterials.housingMid;

      entry.group.traverse(child => {
        if (child.isLine) {
          child.material = child.userData?.isCasing ? this.boundaries.matDefaultCasing : mat;
        }
      });
    }
  }

  resetLayerStyling() {
    if (this.boundaries?.refreshBoundaryVisualStates) {
      this.boundaries.refreshBoundaryVisualStates();
    }
  }

  initUI() {
    applyDocumentLang();

    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => toggleLang());
    }

    window.addEventListener('app-lang-change', () => {
      applyDocumentLang();
      this.populateRegionSelect();
      const statusProvEl = document.getElementById('status-province');
      if (statusProvEl) {
        statusProvEl.textContent = this.activeProvince
          ? getProvinceFullName(this.activeProvince, PROVINCES_DATA[this.activeProvince])
          : t('statusNational');
      }
      this.labelManager.invalidateCache();
    });

    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setLayerMode(btn.dataset.mode);
      });
    });

    const resetBtn = document.getElementById('btn-reset-view');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetToNationalView());
    }

    document.querySelectorAll('.exaggeration-buttons .pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.exaggeration-buttons .pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const ex = parseFloat(btn.dataset.ex);
        this.terrain.applyElevations(ex);
        if (this.boundaries?.updateElevations) this.boundaries.updateElevations();
        if (this.scenes?.updateElevations) this.scenes.updateElevations();
        if (this.migration?.updateElevations) this.migration.updateElevations();
        this.accessibility.announce(isEn()
          ? `Terrain vertical exaggeration set to ${Math.round(ex * 20)}x`
          : `已将地形垂直夸张比例设置为 ${Math.round(ex * 20)} 倍`);
      });
    });
  }

  onWindowResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelManager.invalidateCache();
  }

  // 统一单帧 2D 标签防重叠投影入口（地标浮标 + 地理分界线 + 水系微标签）
  updateUnifiedLabels(camera = this.camera, width = this.container.clientWidth, height = this.container.clientHeight) {
    if (!this.terrain || !this.scenes) return;
    const items = [
      ...(this.scenes.collectMarkerItems ? this.scenes.collectMarkerItems() : []),
      ...(this.terrain.collectOverlayItems ? this.terrain.collectOverlayItems() : [])
    ];
    this.labelManager.update(items, camera, width, height, (lon, lat, yOffset) => {
      const pos = this.terrain.lonLatToWorld(lon, lat);
      pos.y += yOffset;
      return pos;
    });
  }

  animate(time) {
    requestAnimationFrame(this.animate);

    this.controls.update();
    this.cameraController.update();
    this.scenes.update(time);
    this.migration.update();

    this.updateUnifiedLabels();

    this.renderer.render(this.scene, this.camera);
  }
}

function startApp() {
  if (!window.appInstance) {
    console.log('[App] Bootstrapping China GeoEcon Pulse...');
    window.appInstance = new App();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
