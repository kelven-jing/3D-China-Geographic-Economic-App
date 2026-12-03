// boundaries.js - 中国 34 省级行政区三维边界渲染、双省对比/指标筛选样式与射线拾取交互
import * as THREE from '../../assets/vendor/three.module.js';

export class BoundaryManager {
  constructor(scene, terrainManager) {
    this.scene = scene;
    this.terrain = terrainManager;
    this.geoData = null;
    this.rootGroup = null;
    this.provinceMeshes = new Map(); // name -> { group, props, polygons, regionId, ringLinePairs }
    this.regionIdToName = new Map();
    this.nameToRegionId = new Map();
    this.hoveredProvince = null;
    this.selectedProvince = null;
    this.compareProvince = null;
    this.filterMatchedSet = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    // 1. 默认常态：典雅自然松针绿 (#304c42) + 象牙白晕轮轮廓 (#f5f5e9)
    this.matDefault = new THREE.LineBasicMaterial({
      color: 0x304c42,
      transparent: true,
      opacity: 0.92,
      linewidth: 2
    });
    this.matDefaultCasing = new THREE.LineBasicMaterial({
      color: 0xf5f5e9,
      transparent: true,
      opacity: 0.85,
      linewidth: 4
    });

    // 2. 悬停状态：沉稳墨绿 (#476a59)
    this.matHover = new THREE.LineBasicMaterial({
      color: 0x476a59,
      transparent: true,
      opacity: 1.0,
      linewidth: 2.5
    });
    this.matHoverCasing = new THREE.LineBasicMaterial({
      color: 0xfafaf9,
      transparent: true,
      opacity: 0.90,
      linewidth: 4.5
    });

    // 3. 主选中状态：温润陶土红 (#8b491d) + 暖琥珀衬底 (#fef3c7)
    this.matSelected = new THREE.LineBasicMaterial({
      color: 0x8b491d,
      transparent: true,
      opacity: 1.0,
      linewidth: 3.5
    });
    this.matSelectedCasing = new THREE.LineBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.95,
      linewidth: 5.5
    });

    // 4. 对比省 / 指标筛选命中状态：松针青 (#0F6B5E) + 浅矿白绿衬底 (#ecfdf5)
    this.matCompare = new THREE.LineBasicMaterial({
      color: 0x0f6b5e,
      transparent: true,
      opacity: 0.96,
      linewidth: 2.2
    });
    this.matCompareCasing = new THREE.LineBasicMaterial({
      color: 0xd1fae5,
      transparent: true,
      opacity: 0.95,
      linewidth: 4.5
    });

    // 5. 指标筛选未命中淡化状态
    this.matDimmed = new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.16,
      linewidth: 1.5
    });
    this.matDimmedCasing = new THREE.LineBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.12,
      linewidth: 2.0
    });

    this.scsDashLines = [];
    this.onHoverCallback = null;
    this.onSelectCallback = null;
  }

  async loadAndBuild() {
    console.log('[Boundaries] Loading provinces-geo.json...');
    const resp = await fetch('assets/data/provinces-geo.json');
    if (!resp.ok) throw new Error('Failed to load provinces-geo.json: ' + resp.status);
    this.geoData = await resp.json();

    const rootGroup = new THREE.Group();
    rootGroup.name = 'ProvinceBoundaries';
    this.rootGroup = rootGroup;

    let featIndex = 0;
    for (const feature of this.geoData.features) {
      const props = feature.properties;
      const geom = feature.geometry;
      const name = props.name;
      const regionId = featIndex + 1; // 1~34 严格对应 region-grid.bin
      featIndex++;

      this.regionIdToName.set(regionId, name);
      this.nameToRegionId.set(name, regionId);

      const provGroup = new THREE.Group();
      provGroup.name = 'Boundary_' + name;
      provGroup.userData = { province: name, regionId: regionId };

      const polygons = this.extractPolygons(geom);
      const ringLinePairs = [];

      polygons.forEach(ring => {
        if (ring.length < 2) return;

        const casingData = this.buildRingData(ring, 0.038);
        let casingLine = null;
        if (casingData.points.length > 1) {
          const casingGeom = new THREE.BufferGeometry().setFromPoints(casingData.points);
          casingLine = new THREE.Line(casingGeom, this.matDefaultCasing);
          casingLine.userData = { isCasing: true, isLine: true, baseHeights: casingData.baseHeights, yOffset: 0.038 };
          provGroup.add(casingLine);
        }

        const centerData = this.buildRingData(ring, 0.046);
        let centerLine = null;
        if (centerData.points.length > 1) {
          const centerGeom = new THREE.BufferGeometry().setFromPoints(centerData.points);
          centerLine = new THREE.Line(centerGeom, this.matDefault);
          centerLine.userData = { isPrimary: true, isLine: true, baseHeights: centerData.baseHeights, yOffset: 0.046 };
          provGroup.add(centerLine);
        }

        if (casingLine && centerLine) {
          ringLinePairs.push({ ring, casingLine, centerLine });
        }
      });

      rootGroup.add(provGroup);
      this.provinceMeshes.set(name, {
        group: provGroup,
        props: props,
        polygons: polygons,
        regionId: regionId,
        ringLinePairs: ringLinePairs
      });
    }

    this.buildSouthChinaSeaLines(rootGroup);
    this.scene.add(rootGroup);
    console.log(`[Boundaries] Loaded ${this.provinceMeshes.size} provincial boundaries.`);
    return this.provinceMeshes;
  }

  buildRingData(ring, yOffset = 0.046) {
    const points = [];
    const baseHeights = new Float32Array(ring.length);
    const ex = this.terrain.currentExaggeration || 1.0;
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const baseY = this.terrain.getHeightAt(lon, lat);
      baseHeights[i] = baseY;
      const x = (lon - 104.0) * this.terrain.cos35;
      const z = -(lat - 35.0);
      points.push(new THREE.Vector3(x, baseY * ex + yOffset, z));
    }
    return { points, baseHeights };
  }

  extractPolygons(geom) {
    if (geom.type === 'Polygon') {
      return geom.coordinates;
    } else if (geom.type === 'MultiPolygon') {
      return geom.coordinates.flat(1);
    }
    return [];
  }

  buildSouthChinaSeaLines(parentGroup) {
    const dashes = [
      [[117.5, 22.0], [118.2, 21.0]],
      [[119.0, 19.5], [119.5, 18.2]],
      [[118.8, 16.0], [118.2, 14.5]],
      [[116.5, 12.0], [115.5, 10.5]],
      [[113.0, 8.5], [111.5, 7.5]],
      [[109.5, 6.8], [108.5, 7.5]],
      [[107.5, 9.0], [108.0, 10.5]],
      [[108.5, 13.0], [109.2, 14.5]],
      [[109.8, 17.0], [109.5, 18.5]],
      [[122.5, 25.0], [122.8, 24.0]]
    ];

    const dashMat = new THREE.LineDashedMaterial({
      color: 0x304c42,
      dashSize: 0.28,
      gapSize: 0.16,
      transparent: true,
      opacity: 0.85
    });

    const dashCasingMat = new THREE.LineDashedMaterial({
      color: 0xf5f5e9,
      dashSize: 0.28,
      gapSize: 0.16,
      transparent: true,
      opacity: 0.85
    });

    dashes.forEach(d => {
      const ptsUnder = d.map(([lon, lat]) => {
        const pt = this.terrain.lonLatToWorld(lon, lat);
        pt.y += 0.038;
        return pt;
      });
      const geomUnder = new THREE.BufferGeometry().setFromPoints(ptsUnder);
      const lineUnder = new THREE.Line(geomUnder, dashCasingMat);
      lineUnder.computeLineDistances();
      parentGroup.add(lineUnder);

      const pts = d.map(([lon, lat]) => {
        const pt = this.terrain.lonLatToWorld(lon, lat);
        pt.y += 0.048;
        return pt;
      });
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geom, dashMat);
      line.computeLineDistances();
      parentGroup.add(line);
    });
  }

  setProvinceState(name, state) {
    const entry = this.provinceMeshes.get(name);
    if (!entry) return;

    let primaryMat = this.matDefault;
    let casingMat = this.matDefaultCasing;
    if (state === 'selected') {
      primaryMat = this.matSelected;
      casingMat = this.matSelectedCasing;
    } else if (state === 'compare' || state === 'filter-match') {
      primaryMat = this.matCompare;
      casingMat = this.matCompareCasing;
    } else if (state === 'hover') {
      primaryMat = this.matHover;
      casingMat = this.matHoverCasing;
    } else if (state === 'dimmed') {
      primaryMat = this.matDimmed;
      casingMat = this.matDimmedCasing;
    }

    entry.group.traverse(child => {
      if (child.isLine) {
        child.material = child.userData?.isCasing ? casingMat : primaryMat;
      }
    });
  }

  getResolvedProvinceState(name) {
    if (name === this.selectedProvince) return 'selected';
    if (name === this.compareProvince) return 'compare';
    if (this.filterMatchedSet !== null) {
      if (this.filterMatchedSet.has(name)) return 'filter-match';
      if (name === this.hoveredProvince) return 'hover';
      return 'dimmed';
    }
    if (name === this.hoveredProvince) return 'hover';
    return 'default';
  }

  refreshBoundaryVisualStates() {
    for (const name of this.provinceMeshes.keys()) {
      this.setProvinceState(name, this.getResolvedProvinceState(name));
    }
  }

  // 快速更新所有边界线高度（复用了缓存的 baseHeights）
  updateElevations() {
    const ex = this.terrain.currentExaggeration || 1.0;
    for (const entry of this.provinceMeshes.values()) {
      if (!entry.ringLinePairs) continue;
      for (const pair of entry.ringLinePairs) {
        const updateLine = line => {
          const baseHeights = line?.userData?.baseHeights;
          const pos = line?.geometry?.attributes?.position;
          const yOffset = line?.userData?.yOffset || 0.046;
          if (!baseHeights || !pos) return;
          for (let i = 0; i < pos.count; i++) {
            pos.setY(i, baseHeights[i] * ex + yOffset);
          }
          pos.needsUpdate = true;
        };
        updateLine(pair.casingLine);
        updateLine(pair.centerLine);
      }
    }
    if (this.terrain && this.terrain.updateDividersElevation) {
      this.terrain.updateDividersElevation();
    }
  }

  setDividersVisible(visible) {
    if (this.terrain && this.terrain.setDividersVisible) {
      this.terrain.setDividersVisible(visible);
    }
  }

  handlePointerMove(event, camera, canvasRect) {
    if (!this.terrain || !this.terrain.terrainMesh) return null;

    const x = ((event.clientX - canvasRect.left) / canvasRect.width) * 2 - 1;
    const y = -((event.clientY - canvasRect.top) / canvasRect.height) * 2 + 1;
    this.mouse.set(x, y);

    this.raycaster.setFromCamera(this.mouse, camera);

    let hitProvince = null;
    let hitPoint = null;
    let lon = 0;
    let lat = 0;

    const colGroup = this.scene.getObjectByName('DataColumnsLayer');
    if (colGroup && colGroup.children.length > 0) {
      const colIntersects = this.raycaster.intersectObjects(colGroup.children, true);
      for (const hit of colIntersects) {
        if (hit.object.userData && hit.object.userData.province) {
          hitProvince = hit.object.userData.province;
          hitPoint = hit.point;
          lon = hitPoint.x / this.terrain.cos35 + 104.0;
          lat = 35.0 - hitPoint.z;
          break;
        }
      }
    }

    if (!hitProvince) {
      const intersects = this.raycaster.intersectObject(this.terrain.terrainMesh);
      if (intersects.length > 0) {
        hitPoint = intersects[0].point;
        lon = hitPoint.x / this.terrain.cos35 + 104.0;
        lat = 35.0 - hitPoint.z;
        hitProvince = this.findProvinceAt(lon, lat);
      }
    }

    if (hitProvince) {
      if (hitProvince !== this.hoveredProvince) {
        const prevHover = this.hoveredProvince;
        this.hoveredProvince = hitProvince;
        if (prevHover) this.setProvinceState(prevHover, this.getResolvedProvinceState(prevHover));
        this.setProvinceState(hitProvince, this.getResolvedProvinceState(hitProvince));

        if (this.onHoverCallback) {
          const provData = this.provinceMeshes.get(hitProvince)?.props || null;
          this.onHoverCallback(hitProvince, event, provData, hitPoint);
        }
      }
      return { province: hitProvince, point: hitPoint, lon, lat };
    } else {
      if (this.hoveredProvince) {
        const prevHover = this.hoveredProvince;
        this.hoveredProvince = null;
        this.setProvinceState(prevHover, this.getResolvedProvinceState(prevHover));
        if (this.onHoverCallback) this.onHoverCallback(null, event, null, null);
      }
      return null;
    }
  }

  findProvinceAt(lon, lat) {
    if (this.terrain && this.terrain.regionGrid) {
      const col = Math.round(((lon - 72.0) / 64.0) * (this.terrain.gridW - 1));
      const row = Math.round(((55.0 - lat) / 39.0) * (this.terrain.gridH - 1));
      if (col >= 0 && col < this.terrain.gridW && row >= 0 && row < this.terrain.gridH) {
        const regId = this.terrain.regionGrid[row * this.terrain.gridW + col];
        if (regId > 0 && this.regionIdToName.has(regId)) {
          return this.regionIdToName.get(regId);
        }
      }
    }

    for (const [name, entry] of this.provinceMeshes.entries()) {
      const bbox = entry.props.bbox;
      if (bbox && (lon < bbox[0] || lon > bbox[2] || lat < bbox[1] || lat > bbox[3])) {
        continue;
      }
      for (const ring of entry.polygons) {
        if (this.pointInPolygon(lon, lat, ring)) {
          return name;
        }
      }
    }

    let closestName = null;
    let minDist = 0.55;
    for (const [name, entry] of this.provinceMeshes.entries()) {
      const center = entry.props.center;
      if (!center) continue;
      const d = Math.hypot(lon - center[0], lat - center[1]);
      if (d < minDist) {
        minDist = d;
        closestName = name;
      }
    }
    return closestName;
  }

  pointInPolygon(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  selectProvince(name) {
    this.selectedProvince = name || null;
    this.refreshBoundaryVisualStates();
    const regionId = name ? (this.nameToRegionId.get(name) || null) : null;
    if (this.terrain?.highlightProvince) {
      this.terrain.highlightProvince(regionId);
    }
  }

  // 双省对比边界与地表 GPU 联动（primary: 陶土红，secondary: 松针青）
  setCompareProvinces(primaryName, secondaryName) {
    this.selectedProvince = primaryName || null;
    this.compareProvince = (secondaryName && secondaryName !== primaryName) ? secondaryName : null;
    this.refreshBoundaryVisualStates();
    const primaryId = this.selectedProvince ? (this.nameToRegionId.get(this.selectedProvince) || null) : null;
    const compareId = this.compareProvince ? (this.nameToRegionId.get(this.compareProvince) || null) : null;
    if (this.terrain?.setCompareRegions) {
      this.terrain.setCompareRegions(primaryId, compareId);
    }
  }

  // 指标反控筛选联动（matchedNamesSetOrNull: Set<string> | null）
  setFilterMatches(matchedNamesSetOrNull) {
    this.filterMatchedSet = matchedNamesSetOrNull ? new Set(matchedNamesSetOrNull) : null;
    this.refreshBoundaryVisualStates();
    if (this.terrain?.setFilterRegions) {
      if (this.filterMatchedSet) {
        const ids = new Set();
        for (const name of this.filterMatchedSet) {
          const rid = this.nameToRegionId.get(name);
          if (rid) ids.add(rid);
        }
        this.terrain.setFilterRegions(ids);
      } else {
        this.terrain.setFilterRegions(null);
      }
    }
  }
}
