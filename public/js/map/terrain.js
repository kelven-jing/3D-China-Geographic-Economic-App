// terrain.js - 3D 真实中国地理地形网格、GPU 着色器高亮/筛选、负高程盆地保留与水系/分界线制图渲染
import * as THREE from '../../assets/vendor/three.module.js';
import { GEO_DIVIDERS_CONFIG } from '../data/dividers-config.js';
import {
  isEn,
  t,
  getRiverLabel,
  getLocalizedDividerMarker
} from '../i18n/i18n.js';

export class TerrainManager {
  constructor(scene) {
    this.scene = scene;
    this.terrainMesh = null;
    this.mesh = null; // 兼容外部代码属性引用
    this.rawElevations = null; // Int16Array (768 x 512 = 393216)
    this.regionGrid = null;    // Uint8Array (768 x 512 = 393216)
    this.originalColors = null; // Float32Array 原始自然分层设色缓存（同时作为 GPU 回退缓存）
    this.highlightedRegionId = null;

    // GPU 省区状态表 (0: 正常地貌, 1: 主选中陶土红, 2: 对比省/指标筛选命中松针青, -1: 未命中去饱和淡化)
    this.regionStates = new Float32Array(35);
    this.primaryRegionId = null;
    this.compareRegionId = null;
    this.filterMatchedIds = null;
    this.gpuHighlightReady = true;
    this.terrainUniforms = {
      uRegionState: { value: this.regionStates },
      uColorPrimary: { value: new THREE.Color('#8b491d') },
      uColorSecondary: { value: new THREE.Color('#0F6B5E') }
    };

    // 地理基准参数 (经度 72°~136°, 纬度 16°~55°)
    this.bounds = [72.0, 16.0, 136.0, 55.0];
    this.gridW = 768;
    this.gridH = 512;
    this.segX = 767;
    this.segZ = 511;

    // 投影常数：中国中心纬度 35°N 处的经线收缩因子 cos(35°)
    this.rad35 = (35.0 * Math.PI) / 180.0;
    this.cos35 = Math.cos(this.rad35); // ≈ 0.819152
    this.width = (this.bounds[2] - this.bounds[0]) * this.cos35; // 64 * cos(35°) ≈ 52.4257
    this.depth = this.bounds[3] - this.bounds[1];               // 39.0

    // 真实高程物理缩放因子：1° 纬度约 111.32km，故滑块 1.0× 已内含约 20× 物理垂直夸张，默认 3.0× 约合 60×
    this.heightScale = 0.00018;
    this.basePhysicalExag = 20;
    this.currentExaggeration = 3.0;

    // 水系图层
    this.riversGroup = null;
    this.rivers = null; // 兼容测试脚本检测
    this.riversData = null;
    this.riverLabels = [];
    this.riverLabelsLayer = null;
    this.riverLabelsVisible = true;

    // 地理分界线图层 (胡焕庸线、秦岭—淮河线、地势三大阶梯界线)
    this.dividersGroup = null;
    this.dividers = null; // 兼容属性
    this.dividersVisible = false; // 初始未激活 (aria-pressed="false")
    this.dividerMarkers = [];
    this.dividerLabelsLayer = null;

    if (typeof window !== 'undefined') {
      window.addEventListener('app-lang-change', () => this.refreshLanguage());
    }
  }

  async loadAndBuild() {
    console.log('[Terrain] Loading elevation.bin and region-grid.bin in parallel...');

    const [elevResp, gridResp] = await Promise.all([
      fetch('assets/data/elevation.bin'),
      fetch('assets/data/region-grid.bin')
    ]);

    if (!elevResp.ok) throw new Error('Failed to load elevation.bin: ' + elevResp.status);
    if (!gridResp.ok) throw new Error('Failed to load region-grid.bin: ' + gridResp.status);

    const [elevBuf, gridBuf] = await Promise.all([
      elevResp.arrayBuffer(),
      gridResp.arrayBuffer()
    ]);

    this.rawElevations = new Int16Array(elevBuf);
    this.regionGrid = new Uint8Array(gridBuf);
    console.log('[Terrain] Elevation and Region Grid loaded. Samples:', this.rawElevations.length);

    // 统一设置画布背景为典雅海雾色 (#dce8eb)
    this.scene.background = new THREE.Color('#dce8eb');
    this.scene.fog = null;

    // 清理可能遗留的旧光源
    const oldLights = [];
    this.scene.traverse(child => {
      if (child.isLight) oldLights.push(child);
    });
    oldLights.forEach(l => this.scene.remove(l));

    // 自然阳光与半球大气漫反射光照
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x536747, 2.0);
    hemiLight.name = 'CartoHemiLight';
    this.scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff6df, 2.7);
    sunLight.position.set(-40, 70, -30);
    sunLight.name = 'CartoSunLight';
    sunLight.castShadow = true;
    this.scene.add(sunLight);

    // 构建精确投影平面几何体（顶点按 1.0× 基准高度存储，运行期通过 mesh.scale.y 瞬时调整起伏）
    const geom = new THREE.PlaneGeometry(this.width, this.depth, this.segX, this.segZ);
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, 0, -0.5);

    const pos = geom.attributes.position;
    const count = pos.count;
    const colors = new Float32Array(count * 3);
    const regionIds = new Float32Array(count);
    this.originalColors = new Float32Array(count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const regId = this.regionGrid[i] || 0;
      const rawH = this.rawElevations[i] || 0;
      // 仅中国陆域格网 (regionGrid > 0) 保留负高程（如吐鲁番盆地），海面/境外置平为 0
      const h = regId > 0 ? rawH : 0;

      regionIds[i] = regId;
      pos.setY(i, h * this.heightScale);

      // 分层设色：h < 0 的内陆盆地安全钳位在沿海低地绿基调 (#a3b97e)，海面保持海沫浅青 (#b4d0db)
      let colHex;
      if (h > 4800) {
        colHex = '#dddcd3';
      } else if (h > 3000) {
        colHex = '#a99f79';
      } else if (h > 1400) {
        colHex = '#a7ad7e';
      } else if (h > 300) {
        colHex = '#819866';
      } else if (h > 0 || regId > 0) {
        colHex = '#a3b97e';
      } else {
        colHex = '#b4d0db';
      }

      c.set(colHex);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      this.originalColors[i * 3] = c.r;
      this.originalColors[i * 3 + 1] = c.g;
      this.originalColors[i * 3 + 2] = c.b;
    }

    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setAttribute('aRegionId', new THREE.Float32BufferAttribute(regionIds, 1));
    geom.computeVertexNormals();

    // 剔除境外纯海洋三角形，精确雕刻中国陆域轮廓
    const rawIndices = geom.index.array;
    const culledIndices = [];
    for (let k = 0; k < rawIndices.length; k += 3) {
      const a = rawIndices[k];
      const b = rawIndices[k + 1];
      const d = rawIndices[k + 2];
      if (this.regionGrid[a] || this.regionGrid[b] || this.regionGrid[d]) {
        culledIndices.push(a, b, d);
      }
    }
    geom.setIndex(culledIndices);
    console.log(`[Terrain] Carved China landmass mesh: kept ${culledIndices.length / 3} triangles (${Math.round((culledIndices.length / rawIndices.length) * 100)}%).`);

    // 哑光标准材质 + GPU 着色器省份状态覆色钩子 (0.01ms 零 CPU 遍历)
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1.0,
      metalness: 0.0,
      flatShading: false
    });
    material.customProgramCacheKey = () => 'china-terrain-region-v7';
    material.onBeforeCompile = shader => {
      try {
        shader.uniforms.uRegionState = this.terrainUniforms.uRegionState;
        shader.uniforms.uColorPrimary = this.terrainUniforms.uColorPrimary;
        shader.uniforms.uColorSecondary = this.terrainUniforms.uColorSecondary;

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            attribute float aRegionId;
            uniform float uRegionState[35];
            varying vec3 vRegionWeights;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            int regIdx = int(clamp(aRegionId + 0.5, 0.0, 34.0));
            float regState = uRegionState[regIdx];
            vRegionWeights = vec3(
              (regState > 0.5 && regState < 1.5) ? 1.0 : 0.0,
              (regState > 1.5) ? 1.0 : 0.0,
              (regState < -0.5) ? 1.0 : 0.0
            );`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform vec3 uColorPrimary;
            uniform vec3 uColorSecondary;
            varying vec3 vRegionWeights;`
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            if (vRegionWeights.z > 0.001) {
              float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              vec3 dimmedCol = mix(diffuseColor.rgb, vec3(lum * 0.85 + 0.10), 0.78);
              diffuseColor.rgb = mix(diffuseColor.rgb, dimmedCol, vRegionWeights.z);
            }
            if (vRegionWeights.x > 0.001) {
              diffuseColor.rgb = mix(diffuseColor.rgb, uColorPrimary, vRegionWeights.x * 0.42);
            }
            if (vRegionWeights.y > 0.001) {
              diffuseColor.rgb = mix(diffuseColor.rgb, uColorSecondary, vRegionWeights.y * 0.56);
            }`
          );

        this.gpuHighlightReady = true;
      } catch (err) {
        console.warn('[Terrain] GPU shader compile hook failed, activating CPU fallback:', err);
        this.gpuHighlightReady = false;
      }
    };

    this.terrainMesh = new THREE.Mesh(geom, material);
    this.terrainMesh.name = 'ChinaTerrain';
    this.terrainMesh.receiveShadow = true;
    this.terrainMesh.castShadow = true;
    this.terrainMesh.scale.y = this.currentExaggeration;
    this.mesh = this.terrainMesh;

    this.scene.add(this.terrainMesh);

    await this.loadRivers();
    this.setupRiverLabels();
    this.buildDividingLines();
    this.setupMapControls();

    console.log('[Terrain] 3D Carved China Terrain successfully built and added to scene.');
    return this.terrainMesh;
  }

  // 采样标准化 (u, v) 坐标处的真实高程 (米)：陆域保留负值（如吐鲁番盆地），海面置 0
  sampleElevation(u, v) {
    if (!this.rawElevations) return 0;
    const col = Math.round(u * (this.gridW - 1));
    const row = Math.round(v * (this.gridH - 1));
    const c = Math.max(0, Math.min(this.gridW - 1, col));
    const r = Math.max(0, Math.min(this.gridH - 1, row));
    const idx = r * this.gridW + c;
    if (this.regionGrid && this.regionGrid[idx] === 0) return 0;
    return this.rawElevations[idx] || 0;
  }

  isLandAt(u, v) {
    if (!this.regionGrid) return false;
    const col = Math.round(u * (this.gridW - 1));
    const row = Math.round(v * (this.gridH - 1));
    const c = Math.max(0, Math.min(this.gridW - 1, col));
    const r = Math.max(0, Math.min(this.gridH - 1, row));
    return this.regionGrid[r * this.gridW + c] > 0;
  }

  // 依据经纬度获取 1.0× 基准场景物理高度
  getHeightAt(lon, lat) {
    const u = (lon - this.bounds[0]) / (this.bounds[2] - this.bounds[0]);
    const v = (this.bounds[3] - lat) / (this.bounds[3] - this.bounds[1]);
    return this.sampleElevation(u, v) * this.heightScale;
  }

  // 将地理坐标 (经度 lon, 纬度 lat) 转换为 3D 世界坐标 (x, y, z)
  lonLatToWorld(lon, lat) {
    const x = (lon - 104.0) * this.cos35;
    const z = -(lat - 35.0);
    const y = this.getHeightAt(lon, lat) * this.currentExaggeration;
    return new THREE.Vector3(x, y, z);
  }

  // O(1) GPU 高程夸张切换：零顶点循环、零法线重算
  applyElevations(exaggeration) {
    const val = Number.isFinite(exaggeration) ? exaggeration : this.currentExaggeration;
    this.currentExaggeration = val;
    if (this.terrainMesh) {
      this.terrainMesh.scale.y = val;
    }
    this.updateRiversElevation();
    this.updateDividersElevation();
    this.updateExaggerationReadout(val);
  }

  updateExaggerationReadout(val) {
    const physX = Math.round(val * this.basePhysicalExag);
    const tag = document.getElementById('status-exag-tag');
    if (tag) {
      tag.textContent = t('statusExagTag', { x: physX });
    }
    const slider = document.getElementById('relief-strength');
    if (slider && Math.abs(parseFloat(slider.value) - val) > 0.01) {
      slider.value = String(val);
    }
    const exagSelect = document.getElementById('exaggeration-select');
    if (exagSelect) {
      const opt = Array.from(exagSelect.options).find(o => Math.abs(parseFloat(o.value) - val) < 0.05);
      if (opt) exagSelect.value = opt.value;
    }
  }

  // 同步 GPU 35 元状态数组（仅 35 次循环，< 0.01ms）
  syncRegionUniforms() {
    this.regionStates.fill(0);
    for (let id = 1; id <= 34; id++) {
      if (id === this.primaryRegionId) {
        this.regionStates[id] = 1.0;
      } else if (id === this.compareRegionId) {
        this.regionStates[id] = 2.0;
      } else if (this.filterMatchedIds !== null) {
        this.regionStates[id] = this.filterMatchedIds.has(id) ? 2.0 : -1.0;
      }
    }
    if (!this.gpuHighlightReady) {
      this._applyCpuColorFallback();
    }
  }

  _applyCpuColorFallback() {
    if (!this.terrainMesh || !this.originalColors || !this.regionGrid) return;
    const colorAttr = this.terrainMesh.geometry.attributes.color;
    const primary = this.terrainUniforms.uColorPrimary.value;
    const secondary = this.terrainUniforms.uColorSecondary.value;

    for (let i = 0; i < this.regionGrid.length; i++) {
      const regId = this.regionGrid[i];
      const state = regId <= 34 ? this.regionStates[regId] : 0;
      const origR = this.originalColors[i * 3];
      const origG = this.originalColors[i * 3 + 1];
      const origB = this.originalColors[i * 3 + 2];

      if (state > 0.5 && state < 1.5) {
        colorAttr.setXYZ(
          i,
          origR + (primary.r - origR) * 0.42,
          origG + (primary.g - origG) * 0.42,
          origB + (primary.b - origB) * 0.42
        );
      } else if (state > 1.5) {
        colorAttr.setXYZ(
          i,
          origR + (secondary.r - origR) * 0.56,
          origG + (secondary.g - origG) * 0.56,
          origB + (secondary.b - origB) * 0.56
        );
      } else if (state < -0.5) {
        const lum = origR * 0.299 + origG * 0.587 + origB * 0.114;
        const dim = lum * 0.85 + 0.10;
        colorAttr.setXYZ(
          i,
          origR + (dim - origR) * 0.78,
          origG + (dim - origG) * 0.78,
          origB + (dim - origB) * 0.78
        );
      } else {
        colorAttr.setXYZ(i, origR, origG, origB);
      }
    }
    colorAttr.needsUpdate = true;
  }

  // 选中主省份（1 = 陶土红 #8b491d）
  highlightProvince(regionId) {
    this.highlightedRegionId = regionId || null;
    this.primaryRegionId = regionId > 0 ? regionId : null;
    this.syncRegionUniforms();
  }

  // 双省同屏对比（primary = 1 陶土红，secondary = 2 松针青）
  setCompareRegions(primaryId, secondaryId) {
    this.primaryRegionId = primaryId > 0 ? primaryId : null;
    this.compareRegionId = secondaryId > 0 ? secondaryId : null;
    this.highlightedRegionId = this.primaryRegionId;
    this.syncRegionUniforms();
  }

  // 地图指标反控筛选（命中 = 2 松针青，未命中 = -1 淡化；null 清空筛选）
  setFilterRegions(matchedIdSetOrNull) {
    this.filterMatchedIds = matchedIdSetOrNull ? new Set(matchedIdSetOrNull) : null;
    this.syncRegionUniforms();
  }

  // 渲染真实矢量水系，并缓存 1.0× 基准高度以实现 <1ms 夸张更新
  async loadRivers() {
    try {
      const resp = await fetch('assets/data/rivers.json');
      if (!resp.ok) return;
      this.riversData = await resp.json();

      this.riversGroup = new THREE.Group();
      this.riversGroup.name = 'ChinaRiversLayer';
      this.rivers = this.riversGroup;

      const riverMat = new THREE.LineBasicMaterial({
        color: 0x397e97,
        transparent: true,
        opacity: 0.75
      });
      this.riverMat = riverMat;

      const pushSegment = (pts, baseYs) => {
        if (pts.length <= 1) return;
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(g, riverMat);
        line.userData = { baseHeights: new Float32Array(baseYs) };
        this.riversGroup.add(line);
      };

      for (const line of this.riversData.lines) {
        let pts = [];
        let baseYs = [];
        for (const [lon, lat] of line) {
          const col = Math.round(((lon - 72.0) / 64.0) * (this.gridW - 1));
          const row = Math.round(((55.0 - lat) / 39.0) * (this.gridH - 1));
          const inside = col >= 0 && col < this.gridW && row >= 0 && row < this.gridH && this.regionGrid[row * this.gridW + col];

          if (inside) {
            const baseY = this.getHeightAt(lon, lat);
            const x = (lon - 104.0) * this.cos35;
            const z = -(lat - 35.0);
            pts.push(new THREE.Vector3(x, baseY * this.currentExaggeration + 0.035, z));
            baseYs.push(baseY);
          } else if (pts.length > 0) {
            pushSegment(pts, baseYs);
            pts = [];
            baseYs = [];
          }
        }
        pushSegment(pts, baseYs);
      }

      this.scene.add(this.riversGroup);
      console.log(`[Terrain] Loaded ${this.riversGroup.children.length} river segments into ChinaRiversLayer.`);
    } catch (e) {
      console.warn('[Terrain] Failed to load vector rivers:', e);
    }
  }

  // 快速刷新河流顶点高度（保持距地表 0.035 恒定净空）
  updateRiversElevation() {
    if (!this.riversGroup) return;
    const ex = this.currentExaggeration;
    for (const child of this.riversGroup.children) {
      const baseHeights = child.userData?.baseHeights;
      const pos = child.geometry?.attributes?.position;
      if (!baseHeights || !pos) continue;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, baseHeights[i] * ex + 0.035);
      }
      pos.needsUpdate = true;
    }
  }

  setRiversVisible(visible) {
    if (this.riversGroup) {
      this.riversGroup.visible = !!visible;
    }
    this.setRiverLabelsVisible(visible);
  }

  // 构建并同步地图控制栏与右下角图例
  setupMapControls() {
    const container = document.getElementById('canvas-container');
    const toolbar = document.querySelector('.map-tools');
    if (!container || !toolbar) return;

    let legend = container.querySelector('.map-legend');
    if (!legend) {
      legend = document.createElement('div');
      legend.className = 'map-legend';
      container.appendChild(legend);
    }
    legend.textContent = t('mapLegend');

    const help = container.querySelector('.help');
    if (help) {
      help.textContent = t('mapHelp');
    }

    // 标准工具栏顺序:
    // [地区标签] [＋] [−] [物理夸张 20×~60× 滑块] [地图图层] [河流] [地理分界线] [微缩场景]
    toolbar.innerHTML = '';

    // A. 地区标签
    const toggleLabelsBtn = document.createElement('button');
    toggleLabelsBtn.id = 'btn-toggle-labels';
    toggleLabelsBtn.className = 'tool-btn';
    toggleLabelsBtn.textContent = t('toolRegionLabels');
    toggleLabelsBtn.setAttribute('aria-pressed', 'true');
    toggleLabelsBtn.onclick = () => {
      const isVisible = toggleLabelsBtn.getAttribute('aria-pressed') === 'true';
      const nextState = !isVisible;
      toggleLabelsBtn.setAttribute('aria-pressed', String(nextState));
      const labelsLayer = document.querySelector('.map-labels');
      if (labelsLayer) labelsLayer.hidden = !nextState;
      if (window.appInstance?.scenes?.setLabelsVisible) {
        window.appInstance.scenes.setLabelsVisible(nextState);
      }
    };
    toolbar.appendChild(toggleLabelsBtn);

    // B. [＋] 放大按钮
    const zoomInBtn = document.createElement('button');
    zoomInBtn.id = 'btn-zoom-in';
    zoomInBtn.className = 'tool-btn';
    zoomInBtn.textContent = '＋';
    zoomInBtn.setAttribute('aria-label', t('toolZoomIn'));
    zoomInBtn.onclick = () => this.zoomCamera(0.8);
    toolbar.appendChild(zoomInBtn);

    // C. [−] 缩小按钮
    const zoomOutBtn = document.createElement('button');
    zoomOutBtn.id = 'btn-zoom-out';
    zoomOutBtn.className = 'tool-btn';
    zoomOutBtn.textContent = '−';
    zoomOutBtn.setAttribute('aria-label', t('toolZoomOut'));
    zoomOutBtn.onclick = () => this.zoomCamera(1.25);
    toolbar.appendChild(zoomOutBtn);

    // D. 物理夸张 20× ~ 60× [滑动条]
    const reliefLabel = document.createElement('label');
    reliefLabel.htmlFor = 'relief-strength';
    reliefLabel.title = '基准 1.0 滑块对应约 20× 物理垂直夸张（1°≈111.3km 与 0.00018/m），默认 3.0 对应 60× 视觉夸张';
    const reliefText = document.createElement('span');
    reliefText.id = 'relief-strength-label';
    reliefText.textContent = t('toolExagLabel');
    reliefLabel.title = t('toolExagTitle');
    reliefLabel.appendChild(reliefText);

    const reliefSlider = document.createElement('input');
    reliefSlider.id = 'relief-strength';
    reliefSlider.type = 'range';
    reliefSlider.min = '1.0';
    reliefSlider.max = '3.0';
    reliefSlider.step = '0.1';
    reliefSlider.value = String(this.currentExaggeration);
    reliefSlider.title = t('toolExagTitle');
    reliefSlider.setAttribute('aria-label', t('toolExagAria'));

    const applyExagFromUI = val => {
      this.applyElevations(val);
      if (window.appInstance?.boundaries?.updateElevations) {
        window.appInstance.boundaries.updateElevations();
      }
      if (window.appInstance?.scenes?.updateElevations) {
        window.appInstance.scenes.updateElevations();
      }
      if (window.appInstance?.migration?.updateElevations) {
        window.appInstance.migration.updateElevations();
      }
    };

    reliefSlider.oninput = () => applyExagFromUI(parseFloat(reliefSlider.value));
    reliefLabel.appendChild(reliefSlider);
    toolbar.appendChild(reliefLabel);

    // 保留兼容用的隐藏 select (#exaggeration-select 1.0 / 3.0 / 5.0)
    const compatExagSelect = document.createElement('select');
    compatExagSelect.id = 'exaggeration-select';
    compatExagSelect.style.display = 'none';
    compatExagSelect.setAttribute('aria-label', '高程视觉夸张预设');
    compatExagSelect.innerHTML = `
      <option value="1.0">20× (1.0×基准)</option>
      <option value="3.0" selected>60× (3.0×默认)</option>
      <option value="5.0">100× (5.0×高强)</option>
    `;
    compatExagSelect.value = '3.0';
    compatExagSelect.onchange = e => applyExagFromUI(parseFloat(e.target.value));
    toolbar.appendChild(compatExagSelect);

    // E. 地图图层 [自然地形 ▾]
    const layerLabel = document.createElement('label');
    layerLabel.htmlFor = 'layer-select';
    const layerLabelSpan = document.createElement('span');
    layerLabelSpan.id = 'layer-select-label';
    layerLabelSpan.textContent = t('toolLayerLabel');
    layerLabel.appendChild(layerLabelSpan);

    const layerSelect = document.createElement('select');
    layerSelect.id = 'layer-select';
    layerSelect.className = 'layer-select';
    layerSelect.innerHTML = `
      <option value="elevation">${t('layerElevation')}</option>
      <option value="population">${t('layerPopulation')}</option>
      <option value="gdp">${t('layerGdp')}</option>
      <option value="housing">${t('layerHousing')}</option>
      <option value="migration">${t('layerMigration')}</option>
    `;
    layerSelect.onchange = () => {
      window.dispatchEvent(new CustomEvent('app-mode-switch', { detail: { mode: layerSelect.value } }));
    };
    layerLabel.appendChild(layerSelect);
    toolbar.appendChild(layerLabel);

    // F. [河流] 切换按钮
    const riversBtn = document.createElement('button');
    riversBtn.id = 'btn-toggle-rivers';
    riversBtn.className = 'tool-btn';
    riversBtn.textContent = t('toolRivers');
    riversBtn.setAttribute('aria-pressed', 'true');
    riversBtn.onclick = () => {
      const isVisible = this.riversGroup ? this.riversGroup.visible : true;
      const next = !isVisible;
      this.setRiversVisible(next);
      riversBtn.setAttribute('aria-pressed', String(next));
    };
    toolbar.appendChild(riversBtn);

    // F2. [地理分界线] 切换按钮 (严格位于 [河流] 与 [微缩场景] 之间)
    const dividersBtn = document.createElement('button');
    dividersBtn.id = 'btn-toggle-dividers';
    dividersBtn.className = 'map-btn';
    dividersBtn.textContent = t('toolDividers');
    dividersBtn.setAttribute('aria-pressed', String(this.dividersVisible));
    dividersBtn.onclick = () => {
      const isPressed = dividersBtn.getAttribute('aria-pressed') === 'true';
      this.setDividersVisible(!isPressed);
    };
    toolbar.appendChild(dividersBtn);

    // G. [微缩场景] 切换按钮
    const dioramasBtn = document.createElement('button');
    dioramasBtn.id = 'btn-toggle-dioramas';
    dioramasBtn.className = 'tool-btn';
    dioramasBtn.textContent = t('toolDioramas');
    dioramasBtn.setAttribute('aria-pressed', 'true');
    dioramasBtn.onclick = () => {
      const scenes = window.appInstance?.scenes;
      const curVisible = scenes?.rootGroup ? scenes.rootGroup.visible : true;
      const next = !curVisible;
      if (scenes?.setDioramasVisible) {
        scenes.setDioramasVisible(next);
      } else if (scenes?.rootGroup) {
        scenes.rootGroup.visible = next;
        scenes.dioramasVisible = next;
      }
      dioramasBtn.setAttribute('aria-pressed', String(next));
    };
    toolbar.appendChild(dioramasBtn);

    // 初始化底部物理夸张提示标签为 60×
    this.updateExaggerationReadout(this.currentExaggeration);
  }

  // 初始化 9 大著名水系微型标注 (长江、黄河、珠江等)
  setupRiverLabels() {
    this.riverDataList = [
      { name: '长江', lon: 114.06, lat: 30.09 },
      { name: '黄河', lon: 110.78, lat: 35.56 },
      { name: '珠江', lon: 111.55, lat: 23.31 },
      { name: '淮河', lon: 116.26, lat: 32.64 },
      { name: '松花江', lon: 128.39, lat: 45.97 },
      { name: '黑龙江', lon: 125.84, lat: 51.21 },
      { name: '塔里木河', lon: 83.55, lat: 40.99 },
      { name: '雅鲁藏布江', lon: 93.09, lat: 29.12 },
      { name: '澜沧江', lon: 100.38, lat: 24.06 }
    ];

    const container = document.getElementById('canvas-container') || document.body;
    let layer = document.getElementById('river-labels-layer');
    if (!layer && container) {
      layer = document.createElement('div');
      layer.id = 'river-labels-layer';
      layer.className = 'river-labels-layer';
      container.appendChild(layer);
    }
    this.riverLabelsLayer = layer;
    if (layer) layer.innerHTML = '';
    this.riverLabels = [];

    for (const r of this.riverDataList) {
      let el = null;
      if (layer) {
        el = document.createElement('div');
        el.className = 'river-label';
        el.textContent = getRiverLabel(r.name);
        el.title = isEn() ? `${getRiverLabel(r.name)} (Major River System)` : `${r.name}（中国重要水系）`;
        layer.appendChild(el);
      }
      this.riverLabels.push({
        id: `river_${r.name}`,
        name: r.name,
        lon: r.lon,
        lat: r.lat,
        yOffset: 0.04,
        priority: 40,
        isDivider: false,
        displayMode: 'block',
        element: el
      });
    }
  }

  refreshLanguage() {
    const legend = document.querySelector('#canvas-container .map-legend');
    if (legend) legend.textContent = t('mapLegend');
    const help = document.querySelector('#canvas-container .help');
    if (help) help.textContent = t('mapHelp');

    const toggleLabelsBtn = document.getElementById('btn-toggle-labels');
    if (toggleLabelsBtn) toggleLabelsBtn.textContent = t('toolRegionLabels');
    const zoomInBtn = document.getElementById('btn-zoom-in');
    if (zoomInBtn) zoomInBtn.setAttribute('aria-label', t('toolZoomIn'));
    const zoomOutBtn = document.getElementById('btn-zoom-out');
    if (zoomOutBtn) zoomOutBtn.setAttribute('aria-label', t('toolZoomOut'));
    const reliefSpan = document.getElementById('relief-strength-label');
    if (reliefSpan) reliefSpan.textContent = t('toolExagLabel');
    const reliefSlider = document.getElementById('relief-strength');
    if (reliefSlider) {
      reliefSlider.title = t('toolExagTitle');
      reliefSlider.setAttribute('aria-label', t('toolExagAria'));
    }
    const reliefParent = reliefSpan?.parentElement;
    if (reliefParent) reliefParent.title = t('toolExagTitle');

    const layerSpan = document.getElementById('layer-select-label');
    if (layerSpan) layerSpan.textContent = t('toolLayerLabel');
    const layerSelect = document.getElementById('layer-select');
    if (layerSelect) {
      const optMap = {
        elevation: 'layerElevation',
        population: 'layerPopulation',
        gdp: 'layerGdp',
        housing: 'layerHousing',
        migration: 'layerMigration'
      };
      for (const opt of layerSelect.options) {
        if (optMap[opt.value]) opt.textContent = t(optMap[opt.value]);
      }
    }

    const riversBtn = document.getElementById('btn-toggle-rivers');
    if (riversBtn) riversBtn.textContent = t('toolRivers');
    const dividersBtn = document.getElementById('btn-toggle-dividers');
    if (dividersBtn) dividersBtn.textContent = t('toolDividers');
    const dioramasBtn = document.getElementById('btn-toggle-dioramas');
    if (dioramasBtn) dioramasBtn.textContent = t('toolDioramas');

    this.updateExaggerationReadout(this.currentExaggeration);

    for (const r of this.riverLabels) {
      if (r.element) {
        r.element.textContent = getRiverLabel(r.name);
        r.element.title = isEn() ? `${getRiverLabel(r.name)} (Major River System)` : `${r.name}（中国重要水系）`;
      }
    }

    for (const m of this.dividerMarkers) {
      if (!m.element || !m.zhFallback) continue;
      const loc = getLocalizedDividerMarker(m.markerKey, m.zhFallback);
      if (m.isBadge) {
        m.element.innerHTML = `<span class="badge-dot"></span>${loc.label}`;
      } else {
        m.element.textContent = loc.text;
      }
      if (loc.title) m.element.title = loc.title;
    }
  }

  setRiverLabelsVisible(visible) {
    this.riverLabelsVisible = !!visible;
    if (this.riverLabelsLayer) {
      this.riverLabelsLayer.style.display = this.riverLabelsVisible ? '' : 'none';
    }
  }

  // 采样路径点并缓存 1.0× 基准高度，贴合三维地表并加上恒定 yOffset
  createDrapedLine(waypoints, stepsPerSegment = 6, yOffset = 0.05) {
    const pts = [];
    const baseYs = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const p1 = waypoints[i];
      const p2 = waypoints[i + 1];
      for (let s = 0; s < stepsPerSegment; s++) {
        const t = s / stepsPerSegment;
        const lon = p1[0] + (p2[0] - p1[0]) * t;
        const lat = p1[1] + (p2[1] - p1[1]) * t;
        const baseY = this.getHeightAt(lon, lat);
        const x = (lon - 104.0) * this.cos35;
        const z = -(lat - 35.0);
        pts.push(new THREE.Vector3(x, baseY * this.currentExaggeration + yOffset, z));
        baseYs.push(baseY);
      }
    }
    const last = waypoints[waypoints.length - 1];
    const lastBaseY = this.getHeightAt(last[0], last[1]);
    pts.push(new THREE.Vector3(
      (last[0] - 104.0) * this.cos35,
      lastBaseY * this.currentExaggeration + yOffset,
      -(last[1] - 35.0)
    ));
    baseYs.push(lastBaseY);
    return { points: pts, baseHeights: new Float32Array(baseYs) };
  }

  // 构建三大地理分界线（完全读取单一数据源 GEO_DIVIDERS_CONFIG）
  buildDividingLines() {
    this.dividersGroup = new THREE.Group();
    this.dividersGroup.name = 'GeographicDividersLayer';
    this.dividers = this.dividersGroup;
    this.dividersGroup.visible = this.dividersVisible;

    const container = document.getElementById('canvas-container') || document.body;
    let labelsLayer = document.getElementById('divider-labels-layer');
    if (!labelsLayer && container) {
      labelsLayer = document.createElement('div');
      labelsLayer.id = 'divider-labels-layer';
      labelsLayer.className = 'divider-labels-layer';
      labelsLayer.style.display = this.dividersVisible ? '' : 'none';
      container.appendChild(labelsLayer);
    }
    this.dividerLabelsLayer = labelsLayer;
    if (labelsLayer) labelsLayer.innerHTML = '';
    this.dividerMarkers = [];

    // 1. 胡焕庸线 (Hu Line)
    const huCfg = GEO_DIVIDERS_CONFIG.huLine;
    const huCasingMat = new THREE.LineDashedMaterial({
      color: huCfg.style.casingColor,
      dashSize: huCfg.style.dashSize,
      gapSize: huCfg.style.gapSize,
      linewidth: huCfg.style.casingLinewidth,
      transparent: true,
      opacity: huCfg.style.casingOpacity
    });
    const huCasingData = this.createDrapedLine(huCfg.waypoints, huCfg.stepsPerSegment, huCfg.casingYOffset);
    const huCasingLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(huCasingData.points), huCasingMat);
    huCasingLine.computeLineDistances();
    huCasingLine.userData = { baseHeights: huCasingData.baseHeights, yOffset: huCfg.casingYOffset };
    this.dividersGroup.add(huCasingLine);

    const huMat = new THREE.LineDashedMaterial({
      color: huCfg.style.color,
      dashSize: huCfg.style.dashSize,
      gapSize: huCfg.style.gapSize,
      linewidth: huCfg.style.linewidth,
      transparent: true,
      opacity: huCfg.style.opacity
    });
    const huData = this.createDrapedLine(huCfg.waypoints, huCfg.stepsPerSegment, huCfg.yOffset);
    const huLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(huData.points), huMat);
    huLine.name = 'huLine';
    huLine.computeLineDistances();
    huLine.userData = {
      isHuLine: true,
      lineName: 'huLine',
      type: 'huLine',
      baseHeights: huData.baseHeights,
      yOffset: huCfg.yOffset
    };
    this.dividersGroup.add(huLine);
    this.huLine = huLine;

    // 端点 3D 锚点圆盘 (黑河 & 腾冲)
    const discGeom = new THREE.CircleGeometry(0.11, 16);
    discGeom.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({ color: huCfg.style.color, side: THREE.DoubleSide });

    for (const ep of huCfg.endpoints) {
      const epBaseY = this.getHeightAt(ep.lon, ep.lat);
      const disc = new THREE.Mesh(discGeom, discMat);
      disc.position.set(
        (ep.lon - 104.0) * this.cos35,
        epBaseY * this.currentExaggeration + ep.yOffset,
        -(ep.lat - 35.0)
      );
      disc.userData = { baseY: epBaseY, yOffset: ep.yOffset };
      this.dividersGroup.add(disc);

      if (labelsLayer) {
        const epLoc = getLocalizedDividerMarker(ep.id, { label: ep.label, title: ep.title });
        const badge = document.createElement('div');
        badge.className = 'divider-badge hu-badge';
        badge.title = epLoc.title;
        badge.innerHTML = `<span class="badge-dot"></span>${epLoc.label}`;
        labelsLayer.appendChild(badge);
        this.dividerMarkers.push({
          id: `divider_${ep.id}`,
          markerKey: ep.id,
          isBadge: true,
          zhFallback: { label: ep.label, title: ep.title },
          lon: ep.lon,
          lat: ep.lat,
          yOffset: ep.yOffset,
          priority: 90,
          isDivider: true,
          displayMode: 'inline-flex',
          element: badge
        });
      }
    }

    if (labelsLayer) {
      const huTagLoc = getLocalizedDividerMarker('huTag', { text: huCfg.tagAnchor.text, title: huCfg.tagAnchor.title });
      const huTag = document.createElement('div');
      huTag.className = 'divider-line-tag hu-line-tag';
      huTag.title = huTagLoc.title;
      huTag.textContent = huTagLoc.text;
      labelsLayer.appendChild(huTag);
      this.dividerMarkers.push({
        id: 'divider_huTag',
        markerKey: 'huTag',
        zhFallback: { text: huCfg.tagAnchor.text, title: huCfg.tagAnchor.title },
        lon: huCfg.tagAnchor.lon,
        lat: huCfg.tagAnchor.lat,
        yOffset: huCfg.yOffset,
        priority: 90,
        isDivider: true,
        displayMode: 'block',
        element: huTag
      });
    }

    // 2. 秦岭—淮河线 (Qinling-Huaihe Line)
    const qhCfg = GEO_DIVIDERS_CONFIG.qinlingLine;
    const qhCasingMat = new THREE.LineDashedMaterial({
      color: qhCfg.style.casingColor,
      dashSize: qhCfg.style.dashSize,
      gapSize: qhCfg.style.gapSize,
      linewidth: qhCfg.style.casingLinewidth,
      transparent: true,
      opacity: qhCfg.style.casingOpacity
    });
    const qhCasingData = this.createDrapedLine(qhCfg.waypoints, qhCfg.stepsPerSegment, qhCfg.casingYOffset);
    const qhCasingLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(qhCasingData.points), qhCasingMat);
    qhCasingLine.computeLineDistances();
    qhCasingLine.userData = { baseHeights: qhCasingData.baseHeights, yOffset: qhCfg.casingYOffset };
    this.dividersGroup.add(qhCasingLine);

    const qhMat = new THREE.LineDashedMaterial({
      color: qhCfg.style.color,
      dashSize: qhCfg.style.dashSize,
      gapSize: qhCfg.style.gapSize,
      linewidth: qhCfg.style.linewidth,
      transparent: true,
      opacity: qhCfg.style.opacity
    });
    const qhData = this.createDrapedLine(qhCfg.waypoints, qhCfg.stepsPerSegment, qhCfg.yOffset);
    const qhLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(qhData.points), qhMat);
    qhLine.name = 'qinlingLine';
    qhLine.computeLineDistances();
    qhLine.userData = {
      isQinling: true,
      lineName: 'qinlingLine',
      type: 'qinlingLine',
      baseHeights: qhData.baseHeights,
      yOffset: qhCfg.yOffset
    };
    this.dividersGroup.add(qhLine);
    this.qinlingLine = qhLine;

    if (labelsLayer) {
      const qhTagLoc = getLocalizedDividerMarker('qhTag', { text: qhCfg.tagAnchor.text, title: qhCfg.tagAnchor.title });
      const qhTag = document.createElement('div');
      qhTag.className = 'divider-line-tag qh-line-tag';
      qhTag.title = qhTagLoc.title;
      qhTag.textContent = qhTagLoc.text;
      labelsLayer.appendChild(qhTag);
      this.dividerMarkers.push({
        id: 'divider_qhTag',
        markerKey: 'qhTag',
        zhFallback: { text: qhCfg.tagAnchor.text, title: qhCfg.tagAnchor.title },
        lon: qhCfg.tagAnchor.lon,
        lat: qhCfg.tagAnchor.lat,
        yOffset: qhCfg.yOffset,
        priority: 85,
        isDivider: true,
        displayMode: 'block',
        element: qhTag
      });
    }

    // 3. 地势三大阶梯界线
    const buildStaircase = (cfg, lineName, tagId, markerKey) => {
      const mat = new THREE.LineDashedMaterial({
        color: cfg.style.color,
        dashSize: cfg.style.dashSize,
        gapSize: cfg.style.gapSize,
        linewidth: cfg.style.linewidth,
        transparent: true,
        opacity: cfg.style.opacity
      });
      const data = this.createDrapedLine(cfg.waypoints, cfg.stepsPerSegment, cfg.yOffset);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(data.points), mat);
      line.name = lineName;
      line.computeLineDistances();
      line.userData = {
        isStaircase: true,
        type: 'staircase',
        baseHeights: data.baseHeights,
        yOffset: cfg.yOffset
      };
      this.dividersGroup.add(line);

      if (labelsLayer) {
        const tagLoc = getLocalizedDividerMarker(markerKey, { text: cfg.tagAnchor.text, title: cfg.tagAnchor.title });
        const tag = document.createElement('div');
        tag.className = 'divider-line-tag step-tag';
        tag.title = tagLoc.title;
        tag.textContent = tagLoc.text;
        labelsLayer.appendChild(tag);
        this.dividerMarkers.push({
          id: tagId,
          markerKey,
          zhFallback: { text: cfg.tagAnchor.text, title: cfg.tagAnchor.title },
          lon: cfg.tagAnchor.lon,
          lat: cfg.tagAnchor.lat,
          yOffset: cfg.yOffset,
          priority: 75,
          isDivider: true,
          displayMode: 'block',
          element: tag
        });
      }
      return line;
    };

    const step1Line = buildStaircase(GEO_DIVIDERS_CONFIG.staircase1, 'staircaseStep1', 'divider_step1Tag', 'staircase1Tag');
    const step2Line = buildStaircase(GEO_DIVIDERS_CONFIG.staircase2, 'staircaseStep2', 'divider_step2Tag', 'staircase2Tag');
    this.staircaseLines = [step1Line, step2Line];

    this.scene.add(this.dividersGroup);
    console.log('[Terrain] Geographic dividing lines built from GEO_DIVIDERS_CONFIG.');
  }

  // 快速更新地理分界线贴地高度
  updateDividersElevation() {
    if (!this.dividersGroup) return;
    const ex = this.currentExaggeration;
    this.dividersGroup.traverse(child => {
      if (child.isLine && child.userData?.baseHeights) {
        const pos = child.geometry?.attributes?.position;
        const baseHeights = child.userData.baseHeights;
        const yOffset = child.userData.yOffset || 0.052;
        if (pos) {
          for (let i = 0; i < pos.count; i++) {
            pos.setY(i, baseHeights[i] * ex + yOffset);
          }
          pos.needsUpdate = true;
          if (child.computeLineDistances) child.computeLineDistances();
        }
      } else if (child.userData && child.userData.baseY != null) {
        child.position.y = child.userData.baseY * ex + (child.userData.yOffset || 0.06);
      }
    });
  }

  setDividersVisible(visible) {
    this.dividersVisible = !!visible;
    if (this.dividersGroup) {
      this.dividersGroup.visible = this.dividersVisible;
    }
    if (this.dividerLabelsLayer) {
      this.dividerLabelsLayer.style.display = this.dividersVisible ? '' : 'none';
    }
    const btn = document.getElementById('btn-toggle-dividers');
    if (btn) {
      btn.setAttribute('aria-pressed', String(this.dividersVisible));
      btn.classList.toggle('active', this.dividersVisible);
    }
  }

  // 供 main.js 统一 LabelCollisionManager 读取所有水系与分界线标注项
  collectOverlayItems() {
    const items = [];
    const riversActive = (this.riversGroup ? this.riversGroup.visible : true) && this.riverLabelsVisible;
    for (const r of this.riverLabels) {
      if (!r.element) continue;
      items.push({
        id: r.id,
        element: r.element,
        lon: r.lon,
        lat: r.lat,
        yOffset: r.yOffset,
        priority: r.priority,
        isDivider: false,
        displayMode: r.displayMode,
        active: riversActive
      });
    }
    const dividersActive = !!this.dividersVisible;
    for (const d of this.dividerMarkers) {
      if (!d.element) continue;
      items.push({
        id: d.id,
        element: d.element,
        lon: d.lon,
        lat: d.lat,
        yOffset: d.yOffset,
        priority: d.priority,
        isDivider: true,
        displayMode: d.displayMode,
        active: dividersActive
      });
    }
    return items;
  }

  zoomCamera(factor) {
    const camera = window.appInstance?.camera;
    const controls = window.appInstance?.controls;
    if (!camera || !controls) return;
    const delta = camera.position.clone().sub(controls.target).multiplyScalar(factor);
    delta.clampLength(controls.minDistance || 5, controls.maxDistance || 120);
    camera.position.copy(controls.target).add(delta);
    controls.update();
  }
}
