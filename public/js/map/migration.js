// migration.js - 第七次全国人口普查全国 34 省级行政区跨省人口流动廊道 3D 贝塞尔光线与粒子流动系统
// 严谨学术制图风格：松针绿/苍翠翡翠线弧与陶土红高容量/流入指示，配备平滑光子粒子与流动方向锥形标识
import * as THREE from '../../assets/vendor/three.module.js';
import { MIGRATION_FLOWS } from '../data/migration-data.js';
import { PROVINCE_CENTERS } from './columns.js';
import { t } from '../i18n/i18n.js';

const COLOR_TERRACOTTA = 0xc2410c; // 高流量 / 净流入目的地方向
const COLOR_TEAL = 0x0d9488;       // 常规廊道
const COLOR_PINE_TEAL = 0x0f6b5e;  // 选中省区流出方向

export class MigrationManager {
  constructor(scene, terrainManager) {
    this.scene = scene;
    this.terrain = terrainManager;
    this.flowGroup = new THREE.Group();
    this.flowGroup.name = 'MigrationFlowArcs';
    this.scene.add(this.flowGroup);

    this.curves = [];
    this.particles = [];
    this.flowItems = []; // 保留图元引用，支持高程夸张联动刷新
    this.visible = false; // Enabled in 'migration' layer mode or on toggle
    this.flowGroup.visible = false;
    this.selectedProvince = null;
    this._lastUpdateTime = 0;

    // 监听全局图层模式与省区选择切换
    window.addEventListener('app-mode-switch', e => {
      const mode = e.detail?.mode;
      this.setVisible(mode === 'migration');
    });

    window.addEventListener('province-selected', e => {
      this.selectedProvince = e.detail?.name || null;
      if (this.visible) {
        this.filterByProvince(this.selectedProvince);
      }
    });

    this.initLayerSelectSync();
  }

  // 统一地理坐标转三维世界坐标，确保贴合当前地形高程
  getPosition(lon, lat) {
    if (this.terrain && typeof this.terrain.lonLatToWorld === 'function') {
      return this.terrain.lonLatToWorld(lon, lat);
    }
    const cos35 = Math.cos(35 * Math.PI / 180);
    const x = (lon - 104.0) * cos35;
    const z = -(lat - 35.0);
    let y = 0;
    if (this.terrain) {
      const h = typeof this.terrain.getHeightAt === 'function'
        ? this.terrain.getHeightAt(lon, lat)
        : (typeof this.terrain.heightAt === 'function' ? this.terrain.heightAt(lon, lat) : 0);
      const scaleY = this.terrain.currentExaggeration ?? this.terrain.scale?.y ?? 1;
      y = h * scaleY;
    }
    return new THREE.Vector3(x, y, z);
  }

  // 监听并同步顶部地图图层选择器下拉菜单 (layer-select / map-layer)
  initLayerSelectSync() {
    if (typeof document === 'undefined') return;
    const setup = () => {
      const select = document.getElementById('layer-select') || document.getElementById('map-layer');
      if (select) {
        const migOpt = select.querySelector('option[value="migration"]');
        if (migOpt) {
          migOpt.textContent = t('layerMigration');
        }

        select.addEventListener('change', (e) => {
          this.setVisible(e.target.value === 'migration');
        });

        if (select.value === 'migration') {
          this.setVisible(true);
        }
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup);
    } else {
      setup();
    }
  }

  // 构建全部跨省人口流动弧线与动态光点粒子
  buildFlows(provincesGeo) {
    console.log(`[Migration] Building 3D population flow arcs for ${MIGRATION_FLOWS.length} inter-provincial corridors...`);
    this.clearFlows();

    // 建立省份中心坐标哈希，优先读取 geojson，回落至内置高精 PROVINCE_CENTERS
    const centers = {};
    if (provincesGeo && provincesGeo.features) {
      for (const f of provincesGeo.features) {
        if (f.properties && f.properties.name && f.properties.center) {
          centers[f.properties.name] = f.properties.center;
        }
      }
    }

    // 共享方向箭头圆锥几何体 (尖端默认朝前沿 Z 轴)
    const coneGeom = new THREE.ConeGeometry(0.08, 0.28, 8);
    coneGeom.rotateX(Math.PI / 2);

    MIGRATION_FLOWS.forEach((flow, _i) => {
      const fromCenter = centers[flow.from] || PROVINCE_CENTERS[flow.from];
      const toCenter = centers[flow.to] || PROVINCE_CENTERS[flow.to];
      if (!fromCenter || !toCenter) return;

      const p1 = this.getPosition(fromCenter[0], fromCenter[1]);
      const p2 = this.getPosition(toCenter[0], toCenter[1]);
      p1.y += 0.08;
      p2.y += 0.08;

      // 弧线最高拱顶高度与两省距离和流动量成正比
      const dist = p1.distanceTo(p2);
      const midX = (p1.x + p2.x) / 2;
      const midZ = (p1.z + p2.z) / 2;
      const apexY = Math.max(p1.y, p2.y) + Math.min(4.8, Math.max(1.5, dist * 0.28 + flow.volume * 0.003));
      const pMid = new THREE.Vector3(midX, apexY, midZ);

      const curve = new THREE.QuadraticBezierCurve3(p1, pMid, p2);
      const points = curve.getPoints(48);
      const geom = new THREE.BufferGeometry().setFromPoints(points);

      // 全国总览分层透明度：高流量主干 (>=200万) 0.72 陶土红，一级通道 (>=120万) 0.50 松针绿，次级区域通道 (<120万) 0.28 柔化显示
      const isHighVolume = flow.volume >= 200;
      const isPrimary = flow.volume >= 120;
      const arcColor = isHighVolume ? COLOR_TERRACOTTA : COLOR_TEAL;
      const baseOpacity = isHighVolume ? 0.72 : (isPrimary ? 0.50 : 0.28);
      const baseArrowOpacity = isHighVolume ? 0.85 : (isPrimary ? 0.72 : 0.45);

      const arcMat = new THREE.LineBasicMaterial({
        color: arcColor,
        transparent: true,
        opacity: baseOpacity,
        linewidth: 1.5,
        depthTest: true
      });

      const arcLine = new THREE.Line(geom, arcMat);
      arcLine.renderOrder = 8;
      this.flowGroup.add(arcLine);

      // 在弧线 85% 处放置流向指示箭头圆锥 (指向目的地)
      const arrowPoint = curve.getPoint(0.85);
      const arrowTangent = curve.getTangent(0.85).normalize();
      const arrowMat = new THREE.MeshBasicMaterial({
        color: arcColor,
        transparent: true,
        opacity: baseArrowOpacity
      });
      const arrowMesh = new THREE.Mesh(coneGeom, arrowMat);
      arrowMesh.position.copy(arrowPoint);
      arrowMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), arrowTangent);
      arrowMesh.renderOrder = 9;
      this.flowGroup.add(arrowMesh);

      // 沿弧线流动的高亮金色光子小球
      const particleRadius = 0.06 + Math.min(0.06, flow.volume * 0.00025);
      const particleGeom = new THREE.SphereGeometry(particleRadius, 8, 8);
      const particleMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24, // 温暖明亮流光金
        transparent: true,
        opacity: 0.95
      });
      const particleMesh = new THREE.Mesh(particleGeom, particleMat);
      const initialT = Math.random();
      particleMesh.position.copy(curve.getPoint(initialT));
      particleMesh.renderOrder = 10;
      this.flowGroup.add(particleMesh);

      const speed = 0.0025 + Math.min(0.005, (flow.volume / 300) * 0.0035);

      const itemRecord = {
        flow,
        fromCenter,
        toCenter,
        curve,
        arcLine,
        arrowMesh,
        particleMesh,
        particleSpeed: speed,
        t: initialT,
        baseColor: arcColor,
        baseOpacity,
        baseArrowOpacity,
        isHighVolume,
        isPrimary
      };

      this.flowItems.push(itemRecord);
      this.curves.push(curve);
      this.particles.push({
        item: itemRecord,
        mesh: particleMesh,
        curve,
        speed,
        t: initialT
      });
    });

    if (this.selectedProvince) {
      this.filterByProvince(this.selectedProvince);
    }

    console.log(`[Migration] Built ${this.flowItems.length} migration arcs with animated pulses.`);
  }

  // 清除所有现有弧线与光点
  clearFlows() {
    for (const item of this.flowItems) {
      if (item.arcLine) {
        item.arcLine.geometry.dispose();
        item.arcLine.material.dispose();
        this.flowGroup.remove(item.arcLine);
      }
      if (item.arrowMesh) {
        item.arrowMesh.material.dispose();
        this.flowGroup.remove(item.arrowMesh);
      }
      if (item.particleMesh) {
        item.particleMesh.geometry.dispose();
        item.particleMesh.material.dispose();
        this.flowGroup.remove(item.particleMesh);
      }
    }
    this.flowItems = [];
    this.curves = [];
    this.particles = [];
  }

  // 当高程夸张比例变化时，刷新全部流动弧线高度与粒子位置
  updateElevations() {
    if (this.flowItems.length === 0) return;
    for (const item of this.flowItems) {
      const p1 = this.getPosition(item.fromCenter[0], item.fromCenter[1]);
      const p2 = this.getPosition(item.toCenter[0], item.toCenter[1]);
      p1.y += 0.08;
      p2.y += 0.08;

      const dist = p1.distanceTo(p2);
      const midX = (p1.x + p2.x) / 2;
      const midZ = (p1.z + p2.z) / 2;
      const apexY = Math.max(p1.y, p2.y) + Math.min(4.8, Math.max(1.5, dist * 0.28 + item.flow.volume * 0.003));
      const pMid = new THREE.Vector3(midX, apexY, midZ);

      item.curve.v0.copy(p1);
      item.curve.v1.copy(pMid);
      item.curve.v2.copy(p2);

      const points = item.curve.getPoints(48);
      item.arcLine.geometry.setFromPoints(points);
      item.arcLine.geometry.attributes.position.needsUpdate = true;

      const arrowPoint = item.curve.getPoint(0.85);
      const arrowTangent = item.curve.getTangent(0.85).normalize();
      item.arrowMesh.position.copy(arrowPoint);
      item.arrowMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), arrowTangent);
    }

    for (const p of this.particles) {
      p.mesh.position.copy(p.curve.getPoint(p.t));
    }
  }

  // 按选中省份过滤或高亮流动关系
  filterByProvince(provinceName) {
    if (!provinceName) {
      for (const item of this.flowItems) {
        item.arcLine.visible = true;
        item.arrowMesh.visible = true;
        item.particleMesh.visible = true;
        item.arcLine.material.color.setHex(item.baseColor);
        item.arrowMesh.material.color.setHex(item.baseColor);
        item.arcLine.material.opacity = item.baseOpacity;
        item.arrowMesh.material.opacity = item.baseArrowOpacity;
      }
      return;
    }

    for (const item of this.flowItems) {
      const isOutbound = item.flow.from === provinceName;
      const isInbound = item.flow.to === provinceName;
      if (isOutbound || isInbound) {
        // 流出本省采用松针绿 (#0f6b5e)，流入本省采用陶土红 (#c2410c)，清晰区分流向
        const dirColor = isOutbound ? COLOR_PINE_TEAL : COLOR_TERRACOTTA;
        item.arcLine.visible = true;
        item.arrowMesh.visible = true;
        item.particleMesh.visible = true;
        item.arcLine.material.color.setHex(dirColor);
        item.arrowMesh.material.color.setHex(dirColor);
        item.arcLine.material.opacity = 0.95;
        item.arrowMesh.material.opacity = 0.95;
      } else {
        item.arcLine.visible = true;
        item.arrowMesh.visible = false;
        item.particleMesh.visible = false;
        item.arcLine.material.color.setHex(item.baseColor);
        item.arcLine.material.opacity = 0.08;
      }
    }
  }

  // 选中省份时在人口流动模式下高亮进出廊道、淡化无关流向
  focusProvince(nameOrNull) {
    this.selectedProvince = nameOrNull || null;
    if (this.visible) {
      this.filterByProvince(this.selectedProvince);
    }
  }

  // 兼容 china-relief-atlas 的 set(active, name) 接口
  set(active, selectedProvince = null) {
    this.selectedProvince = selectedProvince || null;
    this.setVisible(active);
  }

  setVisible(visible) {
    this.visible = !!visible;
    this.flowGroup.visible = this.visible;
    if (this.visible) {
      this._lastUpdateTime = performance.now();
      this.filterByProvince(this.selectedProvince);
    }
  }

  update() {
    if (!this.visible) return;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = this._lastUpdateTime > 0
      ? Math.min(0.05, Math.max(0.001, (now - this._lastUpdateTime) / 1000))
      : 0.016;
    this._lastUpdateTime = now;
    const stepScale = dt / 0.016;

    for (const p of this.particles) {
      p.t += p.speed * stepScale;
      if (p.t >= 1.0) p.t -= 1.0;
      p.item.t = p.t;
      if (p.mesh.visible !== p.item.particleMesh.visible) {
        p.mesh.visible = p.item.particleMesh.visible;
      }
      if (p.mesh.visible) {
        p.mesh.position.copy(p.curve.getPoint(p.t));
      }
    }
  }
}
