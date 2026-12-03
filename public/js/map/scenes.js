// scenes.js - 全国 22 大核心省区程序化 3D 精致微缩场景（Diorama）模型群与地标
import * as THREE from '../../assets/vendor/three.module.js';
import { LANDMARKS_DATA, getAllLandmarks } from '../data/landmarks-data.js';
import { DataColumnManager } from './columns.js';
import {
  isEn,
  getProvinceShortName,
  getLocalizedLandmark
} from '../i18n/i18n.js';

export class SceneManager {
  constructor(scene, terrainManager, cameraController) {
    this.scene = scene;
    this.terrain = terrainManager;
    this.camera = cameraController;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'MiniatureDioramas';
    this.scene.add(this.rootGroup);

    this.animatedObjects = []; // Animated elements in render loop
    this.markers = []; // 2D floating HTML markers
    this.dioramas = []; // 22 组微缩场景对象引用与地理坐标，支持地表高程夸张联动
    this.onSelectSceneCallback = null;
    this.selectedProvince = null;
    this.compareProvince = null;
    this.labelsVisible = true;
    this.dioramasVisible = true;

    // 3D 空间数据柱（Data Column）高程图层：The Pudding 风格空间数据塔
    this.dataColumns = new DataColumnManager(this.scene, this.terrain);

    if (typeof window !== 'undefined') {
      window.addEventListener('app-lang-change', () => this.refreshMarkersLanguage());
    }

    // 监听应用层模式切换事件，智能联动 3D 数据高程塔
    window.addEventListener('app-mode-switch', e => {
      const mode = e.detail?.mode;
      if (mode === 'gdp') {
        this.setDataColumnMetric('gdp');
      } else if (mode === 'housing') {
        this.setDataColumnMetric('housing');
      } else if (mode === 'population') {
        this.setDataColumnMetric('population');
      } else if (mode === 'elevation' || mode === 'migration' || mode === 'terrain') {
        this.setDataColumnMetric(null);
      }
    });

    // 监听省份选中与取消选中事件，联动地标标签选中高亮与展开
    window.addEventListener('province-selected', e => {
      this.setSelectedProvince(e.detail?.name || null);
    });

    // 注入典雅手绘学术级地标样式与地图工具栏全局控制
    this.ensureMarkerStyles();
    this.initLabelsToggle();
    this.initDioramaToggle();

    // Shared material library to minimize WebGL state changes and draw call overhead
    // Tuned for museum-grade architectural maquettes / dioramas (matte stone, wood, ceramic, unpolished alloy)
    this.materials = this.initSharedMaterials();
  }

  // 统一地理坐标转三维世界坐标，确保在各类高程地形下均精准贴合地表
  getWorldPos(lon, lat) {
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

  // Unified shared materials palette across all 22 regional dioramas
  // Eliminates synthetic neon glows and plastic sheen, delivering tactile natural cartographic finishes
  initSharedMaterials() {
    return {
      white: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82, metalness: 0.05 }),
      whitePlaster: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92, metalness: 0.02 }),
      slateDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.1 }),
      slateMedium: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.80, metalness: 0.1 }),
      slateLight: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78, metalness: 0.12 }),
      metalSteel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65, metalness: 0.35 }),
      glassCyan: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, metalness: 0.2 }),
      glassBlue: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.70, metalness: 0.2 }),
      goldImperial: new THREE.MeshStandardMaterial({ color: 0xb89660, roughness: 0.72, metalness: 0.25 }),
      redImperial: new THREE.MeshStandardMaterial({ color: 0x8f2929, roughness: 0.85, metalness: 0.04 }),
      redCrimson: new THREE.MeshStandardMaterial({ color: 0xa33232, roughness: 0.82, metalness: 0.06 }),
      orangeBridge: new THREE.MeshStandardMaterial({ color: 0xb0623c, roughness: 0.82, metalness: 0.1 }),
      brickAncient: new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92, metalness: 0.02 }),
      loessSoil: new THREE.MeshStandardMaterial({ color: 0xa68c74, roughness: 0.94, metalness: 0.0 }),
      stonePlinth: new THREE.MeshStandardMaterial({ color: 0xd8d2c7, roughness: 0.92, metalness: 0.02 }),
      clayPlinth: new THREE.MeshStandardMaterial({ color: 0xa68c74, roughness: 0.92, metalness: 0.02 }),
      rockGrey: new THREE.MeshStandardMaterial({ color: 0x57606a, roughness: 0.92, metalness: 0.04 }),
      rockRed: new THREE.MeshStandardMaterial({ color: 0x8c553b, roughness: 0.92, metalness: 0.02 }),
      woodDark: new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.85, metalness: 0.02 }),
      woodLight: new THREE.MeshStandardMaterial({ color: 0x785536, roughness: 0.82, metalness: 0.02 }),
      bambooGreen: new THREE.MeshStandardMaterial({ color: 0x2e5b3e, roughness: 0.85, metalness: 0.02 }),
      teaGreen: new THREE.MeshStandardMaterial({ color: 0x1f4728, roughness: 0.88, metalness: 0.02 }),
      fieldWheat: new THREE.MeshStandardMaterial({ color: 0xc49c48, roughness: 0.92, metalness: 0.0 }),
      fieldCotton: new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.95, metalness: 0.0 }),
      waterMirror: new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.4 }),
      waterDeep: new THREE.MeshStandardMaterial({ color: 0x0f2438, roughness: 0.60, metalness: 0.3 }),
      snowWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88, metalness: 0.02 }),
      yellowDelivery: new THREE.MeshStandardMaterial({ color: 0xb88635, roughness: 0.80, metalness: 0.06 }),
      solarBlue: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.25 }),
      pinkPearl: new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.78, metalness: 0.15 }),
      trainGreen: new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.75, metalness: 0.15 }),
      yakFur: new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.98, metalness: 0.0 }),
      copperRoof: new THREE.MeshStandardMaterial({ color: 0x115e59, roughness: 0.72, metalness: 0.25 })
    };
  }

  // Build all 22 regional dioramas
  buildAllScenes() {
    console.log('[Scenes] Building procedural 3D dioramas for 22 representative regions across China...');
    const allLandmarks = getAllLandmarks();

    const builders = {
      "广东": this.buildGuangdongScene.bind(this),
      "四川": this.buildSichuanScene.bind(this),
      "黑龙江": this.buildHeilongjiangScene.bind(this),
      "贵州": this.buildGuizhouScene.bind(this),
      "新疆": this.buildXinjiangScene.bind(this),
      "上海": this.buildShanghaiScene.bind(this),
      "河南": this.buildHenanScene.bind(this),
      "西藏": this.buildTibetScene.bind(this),
      "北京": this.buildBeijingScene.bind(this),
      "陕西": this.buildShaanxiScene.bind(this),
      "湖北": this.buildHubeiScene.bind(this),
      "山东": this.buildShandongScene.bind(this),
      "浙江": this.buildZhejiangScene.bind(this),
      "江苏": this.buildJiangsuScene.bind(this),
      "内蒙古": this.buildInnerMongoliaScene.bind(this),
      "重庆": this.buildChongqingScene.bind(this),
      "福建": this.buildFujianScene.bind(this),
      "云南": this.buildYunnanScene.bind(this),
      "广西": this.buildGuangxiScene.bind(this),
      "甘肃": this.buildGansuScene.bind(this),
      "安徽": this.buildAnhuiScene.bind(this),
      "河北": this.buildHebeiScene.bind(this)
    };

    allLandmarks.forEach(item => {
      const fn = builders[item.province];
      if (fn) {
        fn(item);
      }
    });

    // 记录全部 22 组微缩场景对象与其经纬度坐标，确保地形夸张变化时高程无缝对齐
    this.dioramas = allLandmarks.map(item => {
      const normalized = item.id.toLowerCase().replace(/_/g, '');
      const g = this.rootGroup.children.find(c => c.name && c.name.toLowerCase().replace(/_/g, '') === `diorama${normalized}`);
      return { group: g, lon: item.lon, lat: item.lat, province: item.province };
    }).filter(d => !!d.group);

    // Build 3D spatial data columns for all 34 provinces
    if (this.dataColumns) {
      this.dataColumns.build();
    }

    console.log(`[Scenes] Successfully built ${allLandmarks.length} procedural 3D miniature scenes.`);
  }

  // 1. 广东: 广州塔双曲细腰 + 盐田港龙门吊与集装箱货轮 + 城中村握手楼
  buildGuangdongScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Guangdong';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 广州塔 (Canton Tower)
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 1.3, 16), this.materials.metalSteel);
    tower.position.set(0, 0.65, 0);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.015, 0.45, 8), this.materials.slateLight);
    spire.position.set(0, 1.45, 0);
    group.add(tower, spire);

    // Summit flashing beacon - gentle warm amber signal light
    const beacon = new THREE.PointLight(0xd97706, 0.35, 1.0);
    beacon.position.set(0, 1.68, 0);
    group.add(beacon);
    this.animatedObjects.push({ type: 'beacon', light: beacon });

    // 盐田港集装箱码头与龙门吊 (Quayside Crane & Containers)
    const wharf = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.5), this.materials.slateDark);
    wharf.position.set(0.45, 0.03, 0.25);
    const crane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.25, 0.15), this.materials.redCrimson);
    crane.position.set(0.45, 0.16, 0.4);
    group.add(wharf, crane);

    // Container stacks
    const cColors = [this.materials.glassBlue, this.materials.bambooGreen, this.materials.orangeBridge, this.materials.redCrimson];
    for (let i = 0; i < 6; i++) {
      const cBox = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.05), cColors[i % cColors.length]);
      cBox.position.set(0.28 + (i % 3) * 0.12, 0.07 + Math.floor(i / 3) * 0.045, 0.22);
      group.add(cBox);
    }

    // 远洋集装箱货轮 (Freighter)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.07, 0.12), this.materials.slateDark);
    hull.position.set(0.55, 0.02, 0.65);
    group.add(hull);
    this.animatedObjects.push({ type: 'bobbing', mesh: hull, speed: 0.002, amp: 0.006, offset: 0 });

    // 城中村密集握手楼 (Dense Handshake Urban Village)
    for (let u = 0; u < 4; u++) {
      const h = 0.18 + (u % 3) * 0.08;
      const villageBlock = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), this.materials.whitePlaster);
      villageBlock.position.set(-0.35 + (u % 2) * 0.1, h / 2, 0.1 + Math.floor(u / 2) * 0.1);
      group.add(villageBlock);
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 2. 四川: 大熊猫生境 + 乐山大佛壁龛 + 金沙江水电站大坝 + 茶山茶陇
  buildSichuanScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Sichuan';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 大熊猫 (Panda)
    const pandaGroup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), this.materials.white);
    body.position.set(0, 0.12, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), this.materials.white);
    head.position.set(0, 0.23, 0.05);
    pandaGroup.add(body, head);

    const ear1 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), this.materials.slateDark);
    ear1.position.set(0.065, 0.31, 0.04);
    const ear2 = ear1.clone();
    ear2.position.set(-0.065, 0.31, 0.04);
    pandaGroup.add(ear1, ear2);

    // Bamboo stalks
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.35 + i * 0.05, 6), this.materials.bambooGreen);
      b.position.set(-0.18 + i * 0.08, 0.18, -0.08);
      pandaGroup.add(b);
    }
    pandaGroup.position.set(-0.25, 0.05, 0.2);
    group.add(pandaGroup);

    // 乐山大佛红砂岩壁龛 (Leshan Buddha Red Cliff)
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 0.25), this.materials.rockRed);
    cliff.position.set(0.25, 0.22, -0.15);
    const buddha = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.32, 8), this.materials.loessSoil);
    buddha.position.set(0.25, 0.2, -0.04);
    group.add(cliff, buddha);

    // 水电站拱坝 (Curved Dam)
    const dam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.18, 12, 1, false, 0, Math.PI * 0.6), this.materials.slateLight);
    dam.position.set(0.05, 0.09, -0.4);
    dam.rotation.y = 0.5;
    group.add(dam);

    // 川西层叠梯田茶山 (Terraced Tea Slopes)
    for (let t = 0; t < 3; t++) {
      const terrace = new THREE.Mesh(new THREE.CylinderGeometry(0.18 - t * 0.04, 0.22 - t * 0.04, 0.04, 8), this.materials.teaGreen);
      terrace.position.set(-0.1, 0.02 + t * 0.04, 0.4);
      group.add(terrace);
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 3. 黑龙江: 大庆油田抽油机 + 现代化高耸粮仓 + 万亩麦浪与收割机
  buildHeilongjiangScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Heilongjiang';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 现代化粮仓群 (Modern Silos)
    for (let i = 0; i < 3; i++) {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.32, 12), this.materials.whitePlaster);
      silo.position.set(-0.25 + i * 0.18, 0.16, 0.1);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.08, 12), this.materials.fieldWheat);
      cone.position.set(-0.25 + i * 0.18, 0.36, 0.1);
      group.add(silo, cone);
    }

    // 金黄麦田 (Golden Wheat Field)
    const field = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.35), this.materials.fieldWheat);
    field.position.set(-0.1, 0.01, 0.35);
    group.add(field);

    // 联合收割机 (Harvester)
    const harvester = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.08), this.materials.redCrimson);
    harvester.position.set(-0.15, 0.05, 0.35);
    group.add(harvester);

    // 大庆油田磕头机 (Animated Pumpjack)
    const pumpGroup = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.28, 6), this.materials.loessSoil);
    post.position.set(0.3, 0.14, -0.15);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), this.materials.loessSoil);
    beam.position.set(0.3, 0.28, -0.15);
    const horsehead = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.03), this.materials.loessSoil);
    horsehead.position.set(0.15, 0.26, -0.15);
    pumpGroup.add(post, beam, horsehead);
    group.add(pumpGroup);

    this.animatedObjects.push({ type: 'pumpjack', beam: beam, horsehead: horsehead });

    // 雪原松木木屋 (Snow Cabin)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), this.materials.redImperial);
    cabin.position.set(0.2, 0.05, 0.25);
    const cRoof = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.09, 4), this.materials.snowWhite);
    cRoof.position.set(0.2, 0.14, 0.25);
    cRoof.rotation.y = Math.PI / 4;
    group.add(cabin, cRoof);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 4. 贵州: 喀斯特峰林 + 北盘江悬索大桥 + 贵安华为云数据中心
  buildGuizhouScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Guizhou';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 喀斯特孤峰锥山 (Karst Peaks)
    for (let i = 0; i < 4; i++) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.12 + (i % 2) * 0.04, 0.45 + i * 0.08, 6), this.materials.rockGrey);
      peak.position.set(-0.35 + (i % 2) * 0.22, 0.25, -0.2 + i * 0.18);
      group.add(peak);
    }

    // 北盘江高墩悬索大桥 (Suspension Bridge)
    const bridgeGroup = new THREE.Group();
    const pylon1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.65, 0.08), this.materials.orangeBridge);
    pylon1.position.set(-0.15, 0.35, 0.05);
    const pylon2 = pylon1.clone();
    pylon2.position.set(0.25, 0.35, 0.05);
    bridgeGroup.add(pylon1, pylon2);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.06), this.materials.slateMedium);
    deck.position.set(0.05, 0.25, 0.05);
    bridgeGroup.add(deck);

    const cablePts = [
      new THREE.Vector3(-0.35, 0.1, 0.05),
      new THREE.Vector3(-0.15, 0.65, 0.05),
      new THREE.Vector3(0.05, 0.27, 0.05),
      new THREE.Vector3(0.25, 0.65, 0.05),
      new THREE.Vector3(0.45, 0.1, 0.05)
    ];
    const cableLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(cablePts),
      new THREE.LineBasicMaterial({ color: 0xfef08a })
    );
    bridgeGroup.add(cableLine);
    group.add(bridgeGroup);

    // 贵安大数据中心机房 (Big Data Dome)
    const dataDome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), this.materials.glassBlue);
    dataDome.position.set(-0.1, 0.07, 0.32);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.4), this.materials.white);
    dish.position.set(-0.1, 0.23, 0.32);
    dish.rotation.x = -0.5;
    group.add(dataDome, dish);
    this.animatedObjects.push({ type: 'rotateY', mesh: dish, speed: 0.005 });

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 5. 新疆: 天山雪峰 + 达坂城旋转风机 + 戈壁光伏 + 洁白棉田
  buildXinjiangScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Xinjiang';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 天山积雪角峰 (Tianshan Snow Peaks)
    for (let i = 0; i < 3; i++) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.28 + i * 0.06, 0.75 + i * 0.12, 5), this.materials.slateMedium);
      peak.position.set(-0.35 + i * 0.32, 0.4, -0.3);
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.16 + i * 0.03, 0.35, 5), this.materials.snowWhite);
      snowCap.position.set(-0.35 + i * 0.32, 0.68, -0.3);
      group.add(peak, snowCap);
    }

    // 达坂城风机 (Wind Turbines with Animation)
    for (let k = 0; k < 2; k++) {
      const tGroup = new THREE.Group();
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.55, 8), this.materials.white);
      mast.position.set(0, 0.275, 0);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), this.materials.white);
      hub.position.set(0, 0.55, 0.02);
      tGroup.add(mast, hub);

      const bladesGroup = new THREE.Group();
      bladesGroup.position.set(0, 0.55, 0.03);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.24, 0.005), this.materials.white);
        blade.position.set(0, 0.11, 0);
        const bladeArm = new THREE.Group();
        bladeArm.rotation.z = b * (Math.PI * 2 / 3);
        bladeArm.add(blade);
        bladesGroup.add(bladeArm);
      }
      tGroup.add(bladesGroup);
      tGroup.position.set(0.1 + k * 0.28, 0.05, 0.15);
      group.add(tGroup);

      this.animatedObjects.push({ type: 'windmill', rotor: bladesGroup, speed: 0.04 + k * 0.01 });
    }

    // 戈壁光伏矩阵板 (Solar PV Grid)
    for (let p = 0; p < 3; p++) {
      const pvPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.005, 0.08), this.materials.solarBlue);
      pvPanel.position.set(0.15 + p * 0.12, 0.02, -0.05);
      pvPanel.rotation.x = -0.35;
      group.add(pvPanel);
    }

    // 洁白棉田地块 (Cotton Field)
    const cField = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.28), this.materials.fieldCotton);
    cField.position.set(-0.25, 0.02, 0.35);
    group.add(cField);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 6. 上海: 东方明珠 + 陆家嘴天际摩天楼 + 外卖骑手电动车 + 洋山码头
  buildShanghaiScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Shanghai';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 东方明珠塔 (Oriental Pearl)
    const pearlGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.35, 6), this.materials.slateLight);
      leg.position.set(Math.cos(i * 2.1) * 0.08, 0.17, Math.sin(i * 2.1) * 0.08);
      pearlGroup.add(leg);
    }
    const sphere1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), this.materials.pinkPearl);
    sphere1.position.set(0, 0.35, 0);
    const midCol = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), this.materials.slateLight);
    midCol.position.set(0, 0.55, 0);
    const sphere2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), this.materials.pinkPearl);
    sphere2.position.set(0, 0.75, 0);
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.015, 0.5, 6), this.materials.slateLight);
    needle.position.set(0, 1.05, 0);
    pearlGroup.add(sphere1, midCol, sphere2, needle);
    pearlGroup.position.set(-0.15, 0.02, 0.05);
    group.add(pearlGroup);

    // 上海中心大厦 (Shanghai Tower)
    const centerTower = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 1.45, 12), this.materials.glassCyan);
    centerTower.position.set(0.12, 0.72, -0.08);
    group.add(centerTower);

    // 金茂大厦阶梯造型 (Jin Mao Tower)
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.13 - s * 0.02, 0.18, 0.13 - s * 0.02), this.materials.slateMedium);
      step.position.set(0.02, 0.09 + s * 0.18, -0.22);
      group.add(step);
    }

    // 外卖电动车 (Delivery Scooter)
    const scooterGroup = new THREE.Group();
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.015, 8), this.materials.slateDark);
    w1.rotation.z = Math.PI / 2;
    w1.position.set(-0.03, 0.02, 0);
    const w2 = w1.clone();
    w2.position.set(0.03, 0.02, 0);
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.025), this.materials.yellowDelivery);
    sBody.position.set(0, 0.035, 0);
    const dBox = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), this.materials.yellowDelivery);
    dBox.position.set(-0.02, 0.065, 0);
    scooterGroup.add(w1, w2, sBody, dBox);
    scooterGroup.position.set(0.25, 0.02, 0.2);
    group.add(scooterGroup);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 7. 河南: 中原粮仓麦田 + 郑州东站复兴号高铁 + 富士康工业厂房
  buildHenanScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Henan';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 金黄麦浪 (Wheat Field)
    const wheatField = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.4), this.materials.fieldWheat);
    wheatField.position.set(-0.2, 0.01, 0.25);
    group.add(wheatField);

    // 高铁桥梁与复兴号 (High-Speed Train)
    const trainGroup = new THREE.Group();
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.02, 0.08), this.materials.slateLight);
    bridge.position.set(0.05, 0.12, -0.05);
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.045), this.materials.white);
    carriage.position.set(0.05, 0.155, -0.05);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.008, 0.047), this.materials.redCrimson);
    stripe.position.set(0.05, 0.155, -0.05);
    trainGroup.add(bridge, carriage, stripe);
    group.add(trainGroup);

    // 现代化流水线厂区 (Foxconn Industrial Plants)
    for (let f = 0; f < 2; f++) {
      const plant = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.16), this.materials.glassBlue);
      plant.position.set(0.25, 0.05, 0.22 + f * 0.18);
      group.add(plant);
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 8. 西藏: 布达拉宫阶梯红白宫殿 + 青藏高原天路列车 + 牦牛与经幡
  buildTibetScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Tibet';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 布达拉宫 (Potala Palace)
    const potalaGroup = new THREE.Group();
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.26), this.materials.stonePlinth);
    base1.position.set(0, 0.08, 0);
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.21), this.materials.stonePlinth);
    base2.position.set(0, 0.22, 0);
    const redCenter = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.22), this.materials.redImperial);
    redCenter.position.set(0, 0.35, 0);
    potalaGroup.add(base1, base2, redCenter);

    for (let r = 0; r < 3; r++) {
      const gRoof = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.035, 4), this.materials.goldImperial);
      gRoof.position.set(-0.05 + r * 0.05, 0.56, 0);
      gRoof.rotation.y = Math.PI / 4;
      potalaGroup.add(gRoof);
    }
    potalaGroup.position.set(0, 0.02, 0);
    group.add(potalaGroup);

    // 青藏铁路绿皮天路列车 (Plateau Train)
    const pTrain = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.035, 0.04), this.materials.trainGreen);
    pTrain.position.set(-0.35, 0.05, -0.25);
    pTrain.rotation.y = 0.4;
    group.add(pTrain);

    // 高山牦牛 (Highland Yak)
    const yak = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), this.materials.yakFur);
    yak.position.set(0.3, 0.04, 0.25);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6), this.materials.slateLight);
    pole.position.set(0.22, 0.11, 0.25);
    group.add(yak, pole);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 9. 北京: 故宫太和殿双层飞檐 + 天坛祈年殿三层蓝顶 + 中关村高科技方块 + 快递三轮
  buildBeijingScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Beijing';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 故宫太和殿 (Forbidden City Imperial Hall)
    const palaceGroup = new THREE.Group();
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.22), this.materials.stonePlinth);
    terrace.position.set(0, 0.035, 0);
    const hallWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.18), this.materials.redImperial);
    hallWall.position.set(0, 0.13, 0);
    // Double eaved golden hip roofs
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.06, 4), this.materials.goldImperial);
    lowerRoof.position.set(0, 0.19, 0);
    lowerRoof.rotation.y = Math.PI / 4;
    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.07, 4), this.materials.goldImperial);
    upperRoof.position.set(0, 0.24, 0);
    upperRoof.rotation.y = Math.PI / 4;
    palaceGroup.add(terrace, hallWall, lowerRoof, upperRoof);
    palaceGroup.position.set(-0.2, 0.02, -0.05);
    group.add(palaceGroup);

    // 天坛祈年殿 (Temple of Heaven)
    const tiantanGroup = new THREE.Group();
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.035, 16), this.materials.stonePlinth);
    tBase.position.set(0, 0.0175, 0);
    for (let c = 0; c < 3; c++) {
      const eave = new THREE.Mesh(new THREE.ConeGeometry(0.15 - c * 0.035, 0.045, 16), this.materials.glassBlue);
      eave.position.set(0, 0.05 + c * 0.05, 0);
      tiantanGroup.add(eave);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), this.materials.goldImperial);
    crown.position.set(0, 0.21, 0);
    tiantanGroup.add(tBase, crown);
    tiantanGroup.position.set(0.2, 0.02, -0.15);
    group.add(tiantanGroup);

    // 中关村科技写字楼 (Zhongguancun Tech Glass Cubes)
    for (let b = 0; b < 2; b++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28 + b * 0.08, 0.12), this.materials.glassCyan);
      cube.position.set(0.15 + b * 0.14, (0.28 + b * 0.08) / 2, 0.2);
      group.add(cube);
    }

    // 穿行胡同的快递配送三轮车 (Courier Delivery Tricycle)
    const trike = new THREE.Group();
    const cart = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.04), this.materials.slateDark);
    cart.position.set(0, 0.03, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 0.035), this.materials.redCrimson);
    cab.position.set(0.04, 0.035, 0);
    trike.add(cart, cab);
    trike.position.set(-0.15, 0.02, 0.28);
    group.add(trike);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 10. 陕西: 大雁塔七层方锥砖塔 + 黄土高原窑洞群 + 兵马俑方阵台基 + 苹果林
  buildShaanxiScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Shaanxi';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 大雁塔 (Giant Wild Goose Pagoda - 7 tiers)
    const pagodaGroup = new THREE.Group();
    for (let l = 0; l < 7; l++) {
      const s = 0.22 - l * 0.022;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(s, 0.065, s), this.materials.brickAncient);
      tier.position.set(0, 0.032 + l * 0.065, 0);
      pagodaGroup.add(tier);
    }
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.05, 4), this.materials.brickAncient);
    tip.position.set(0, 0.48, 0);
    tip.rotation.y = Math.PI / 4;
    pagodaGroup.add(tip);
    pagodaGroup.position.set(-0.18, 0.02, 0.05);
    group.add(pagodaGroup);

    // 黄土高原崖壁与半圆拱窑洞 (Loess Slope & Cave Dwellings)
    const loessSlope = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.25), this.materials.loessSoil);
    loessSlope.position.set(0.2, 0.11, -0.15);
    group.add(loessSlope);

    // 3 Cave arched openings
    for (let c = 0; c < 3; c++) {
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 8, 1, false, 0, Math.PI), this.materials.woodDark);
      arch.rotation.x = Math.PI / 2;
      arch.position.set(0.08 + c * 0.1, 0.1, -0.02);
      group.add(arch);
    }

    // 兵马俑台基方阵 (Muted Clay Plinth)
    const pitPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.025, 0.15), this.materials.clayPlinth);
    pitPlinth.position.set(0.18, 0.0125, 0.22);
    group.add(pitPlinth);

    // 陕北红苹果果园 (Apple Trees & Orchard Crates)
    for (let a = 0; a < 3; a++) {
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.08, 6), this.materials.woodLight);
      treeTrunk.position.set(-0.35 + a * 0.08, 0.04, 0.28);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), this.materials.bambooGreen);
      crown.position.set(-0.35 + a * 0.08, 0.1, 0.28);
      group.add(treeTrunk, crown);
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 11. 湖北: 三峡大坝混凝土重力坝 + 五级船闸货船 + 武汉光谷未来科技球
  buildHubeiScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Hubei';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 三峡混凝土重力大坝 (Three Gorges Concrete Dam)
    const damGroup = new THREE.Group();
    const damWall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.12), this.materials.slateLight);
    damWall.position.set(0, 0.175, 0);
    // Spillway slots
    for (let w = 0; w < 4; w++) {
      const chute = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.03), this.materials.waterMirror);
      chute.position.set(-0.12 + w * 0.08, 0.13, 0.06);
      damGroup.add(chute);
    }
    damGroup.add(damWall);
    damGroup.position.set(-0.1, 0.02, -0.15);
    group.add(damGroup);

    // 五级船闸航道与内河集装箱货船 (Ship Locks & Inland Cargo Vessel)
    const lockCanal = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.15), this.materials.slateDark);
    lockCanal.position.set(0.3, 0.02, -0.15);
    const riverBoat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.06), this.materials.white);
    riverBoat.position.set(0.3, 0.045, -0.15);
    group.add(lockCanal, riverBoat);
    this.animatedObjects.push({ type: 'bobbing', mesh: riverBoat, speed: 0.003, amp: 0.005, offset: 1.0 });

    // 武汉光谷高科光雕球 (Optics Valley Tech Sphere)
    const techBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.10, 12), this.materials.stonePlinth);
    techBase.position.set(0.15, 0.05, 0.25);
    const techSphere = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), this.materials.glassCyan);
    techSphere.position.set(0.15, 0.18, 0.25);
    group.add(techBase, techSphere);

    // 长江悬索大桥单主塔 (Yangtze Bridge Pylon)
    const bridgeTower = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.04), this.materials.orangeBridge);
    bridgeTower.position.set(-0.25, 0.24, 0.2);
    group.add(bridgeTower);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 12. 山东: 胶东深海养殖网箱平台 + 寿光蔬菜玻璃温室 + 青岛港无人AGV
  buildShandongScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Shandong';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 深远海养殖桁架平台 (Offshore Aquaculture Platform Truss)
    const aquaPlatform = new THREE.Group();
    for (let c = 0; c < 4; c++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 6), this.materials.orangeBridge);
      leg.position.set(Math.cos(c * Math.PI / 2) * 0.14, 0.125, Math.sin(c * Math.PI / 2) * 0.14);
      aquaPlatform.add(leg);
    }
    const penRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 6, 16), this.materials.metalSteel);
    penRing.rotation.x = Math.PI / 2;
    penRing.position.set(0, 0.18, 0);
    aquaPlatform.add(penRing);
    aquaPlatform.position.set(0.28, 0.02, 0.15);
    group.add(aquaPlatform);

    // 寿光现代化拱形联栋温室 (Shouguang Arched Greenhouses)
    for (let g = 0; g < 3; g++) {
      const greenhouse = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.35, 12, 1, false, 0, Math.PI),
        this.materials.glassCyan
      );
      greenhouse.rotation.z = Math.PI / 2;
      greenhouse.position.set(-0.15, 0.04, -0.15 + g * 0.14);
      group.add(greenhouse);
    }

    // 青岛自动化码头 AGV 平板车 (Automated Guided Vehicle)
    const agvGroup = new THREE.Group();
    const agvBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.06), this.materials.redCrimson);
    agvBody.position.set(0, 0.02, 0);
    const agvBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.05), this.materials.glassBlue);
    agvBox.position.set(0, 0.05, 0);
    agvGroup.add(agvBody, agvBox);
    agvGroup.position.set(-0.25, 0.01, 0.28);
    group.add(agvGroup);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 13. 浙江: 未来科技城云仓 + 乌镇江南石拱桥 + 摇橹乌篷船 + 龙井茶陇
  buildZhejiangScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Zhejiang';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 未来科技城智能云仓园区 (Future Sci-Tech City Cloud HQ)
    const cloudHQ = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.18), this.materials.glassCyan);
    cloudHQ.position.set(0.15, 0.11, -0.2);
    const warehouse = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.22), this.materials.whitePlaster);
    warehouse.position.set(0.3, 0.05, -0.05);
    group.add(cloudHQ, warehouse);

    // 乌镇江南石拱桥与水网 (Stone Arched Bridge & Waterway)
    const canal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.16), this.materials.waterDeep);
    canal.position.set(-0.05, 0.01, 0.12);
    group.add(canal);

    const bridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12, 1, false, 0, Math.PI),
      this.materials.brickAncient
    );
    bridge.rotation.x = Math.PI / 2;
    bridge.position.set(-0.05, 0.05, 0.12);
    group.add(bridge);

    // 乌篷船 (Black-awning boat)
    const boat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.035), this.materials.woodDark);
    boat.position.set(0.1, 0.025, 0.12);
    const awning = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 8, 1, false, 0, Math.PI), this.materials.slateDark);
    awning.rotation.z = Math.PI / 2;
    awning.position.set(0.1, 0.045, 0.12);
    group.add(boat, awning);
    this.animatedObjects.push({ type: 'bobbing', mesh: boat, speed: 0.003, amp: 0.004, offset: 0.5 });

    // 龙井茶陇阶梯 (Terraced Longjing Tea Slope)
    for (let l = 0; l < 3; l++) {
      const teaRow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.05), this.materials.teaGreen);
      teaRow.position.set(-0.25, 0.03 + l * 0.035, 0.3 + l * 0.06);
      group.add(teaRow);
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 14. 江苏: 半导体晶圆智造厂 + 苏州古典飞檐水榭 + 大运河集装箱驳船队
  buildJiangsuScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Jiangsu';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 半导体洁净厂房 (Semiconductor Cleanroom Fab)
    const fabBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.22), this.materials.whitePlaster);
    fabBody.position.set(-0.15, 0.09, -0.15);
    // Rooftop cleanroom scrubbers & HVAC ducts
    for (let p = 0; p < 3; p++) {
      const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), this.materials.metalSteel);
      duct.position.set(-0.25 + p * 0.08, 0.22, -0.15);
      group.add(duct);
    }
    group.add(fabBody);

    // 苏州古典园林飞檐水榭 (Classical Suzhou Garden Pavilion)
    const pavGroup = new THREE.Group();
    const pond = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.24), this.materials.waterMirror);
    pond.position.set(0, 0.01, 0);
    const pavPillars = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), this.materials.woodLight);
    pavPillars.position.set(0, 0.07, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.06, 4), this.materials.slateDark);
    roof.position.set(0, 0.16, 0);
    roof.rotation.y = Math.PI / 4;
    pavGroup.add(pond, pavPillars, roof);
    pavGroup.position.set(0.22, 0.02, -0.12);
    group.add(pavGroup);

    // 大运河拖轮与多节驳船编队 (Grand Canal Barge Convoy)
    const canalWater = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.18), this.materials.waterDeep);
    canalWater.position.set(0.05, 0.01, 0.25);
    group.add(canalWater);

    for (let b = 0; b < 2; b++) {
      const barge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.08), this.materials.slateMedium);
      barge.position.set(-0.12 + b * 0.28, 0.03, 0.25);
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.06), this.materials.glassBlue);
      cargo.position.set(-0.12 + b * 0.28, 0.06, 0.25);
      group.add(barge, cargo);
      this.animatedObjects.push({ type: 'bobbing', mesh: barge, speed: 0.002, amp: 0.004, offset: b * 0.8 });
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 15. 内蒙古: 呼伦贝尔草原蒙古包 + 库布齐沙漠光伏 + 露天煤矿百吨矿卡
  buildInnerMongoliaScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_InnerMongolia';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 传统白色蒙古包 (Traditional Mongolian Yurt)
    const yurtGroup = new THREE.Group();
    const yurtWall = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 14), this.materials.white);
    yurtWall.position.set(0, 0.045, 0);
    const yurtRoof = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.07, 14), this.materials.white);
    yurtRoof.position.set(0, 0.125, 0);
    const yurtCrown = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), this.materials.redCrimson);
    yurtCrown.position.set(0, 0.165, 0);
    yurtGroup.add(yurtWall, yurtRoof, yurtCrown);
    yurtGroup.position.set(-0.25, 0.02, -0.15);
    group.add(yurtGroup);

    // 沙漠光伏长城矩阵 (Solar PV Arrays)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const pv = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.005, 0.07), this.materials.solarBlue);
        pv.position.set(0.08 + c * 0.14, 0.03 + r * 0.02, -0.2 + r * 0.1);
        pv.rotation.x = -0.3;
        group.add(pv);
      }
    }

    // 露天煤矿巨型百吨级矿卡 (Open-Pit 100t Heavy Dump Truck)
    const truckGroup = new THREE.Group();
    const dumpBed = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.12), this.materials.goldImperial);
    dumpBed.position.set(0, 0.09, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), this.materials.white);
    cab.position.set(0.12, 0.07, 0.03);
    truckGroup.add(dumpBed, cab);
    // 4 Big Wheels
    for (let w = 0; w < 4; w++) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8), this.materials.slateDark);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set((w % 2 === 0 ? -0.06 : 0.08), 0.035, (w < 2 ? -0.07 : 0.07));
      truckGroup.add(wheel);
    }
    truckGroup.position.set(0.15, 0.02, 0.25);
    group.add(truckGroup);

    // 草原漫步白羊群 (Flock of Sheep)
    for (let s = 0; s < 3; s++) {
      const sheep = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), this.materials.white);
      sheep.position.set(-0.35 + s * 0.07, 0.02, 0.15 + (s % 2) * 0.06);
      group.add(sheep);
    }

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 16. 重庆: 李子坝轻轨穿楼 + 朝天门来福士弧帆 + 吊脚楼与九宫格火锅
  buildChongqingScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Chongqing';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 穿楼大厦 (Building with transit hole)
    const tallBldg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.55, 0.2), this.materials.whitePlaster);
    tallBldg.position.set(-0.15, 0.275, 0);
    group.add(tallBldg);

    // 轻轨轨道穿透楼体 (Monorail Track & Train through building)
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.03), this.materials.slateLight);
    track.position.set(0.05, 0.26, 0.02);
    const monorail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.035), this.materials.glassCyan);
    monorail.position.set(-0.05, 0.285, 0.02);
    group.add(track, monorail);

    // 来福士风帆超高层建筑群 (Raffles City Curved Towers)
    for (let c = 0; c < 3; c++) {
      const sail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.6 + c * 0.08, 8, 1, false, 0, Math.PI), this.materials.glassBlue);
      sail.rotation.y = Math.PI / 2;
      sail.position.set(0.22 + c * 0.08, (0.6 + c * 0.08) / 2, -0.2);
      group.add(sail);
    }

    // 街角九宫格火锅八仙桌 (Chongqing Hotpot Table)
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 8), this.materials.woodDark);
    table.position.set(0.18, 0.03, 0.25);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.02, 8), this.materials.redCrimson);
    pot.position.set(0.18, 0.05, 0.25);
    group.add(table, pot);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 17. 福建: 南靖客家圆土楼 + 宁德时代锂电超级灯塔 + 沿海渔排
  buildFujianScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Fujian';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 南靖客家圆土楼 (Round Hakka Tulou with Courtyard)
    const tulouGroup = new THREE.Group();
    const ringWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 0.18, 16, 1, true),
      this.materials.loessSoil
    );
    ringWall.position.set(0, 0.09, 0);
    const tiledRoof = new THREE.Mesh(
      new THREE.TorusGeometry(0.21, 0.025, 4, 16),
      this.materials.slateDark
    );
    tiledRoof.rotation.x = Math.PI / 2;
    tiledRoof.position.set(0, 0.18, 0);
    const courtyardHall = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 8), this.materials.woodLight);
    courtyardHall.position.set(0, 0.03, 0);
    tulouGroup.add(ringWall, tiledRoof, courtyardHall);
    tulouGroup.position.set(-0.2, 0.02, -0.15);
    group.add(tulouGroup);

    // 宁德锂电灯塔工厂 (CATL Gigafactory)
    const batteryPlant = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), this.materials.whitePlaster);
    batteryPlant.position.set(0.2, 0.06, -0.1);
    const solarRoof = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.01, 0.2), this.materials.solarBlue);
    solarRoof.position.set(0.2, 0.125, -0.1);
    group.add(batteryPlant, solarRoof);

    // 沿海生蚝鲍鱼网格渔排 (Offshore Floating Aquaculture Raft)
    const raftGroup = new THREE.Group();
    for (let r = 0; r < 4; r++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.01, 0.02), this.materials.woodLight);
      plank.position.set(0, 0.015, -0.06 + r * 0.04);
      raftGroup.add(plank);
    }
    const sampan = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.04), this.materials.woodDark);
    sampan.position.set(0.18, 0.02, 0);
    raftGroup.add(sampan);
    raftGroup.position.set(0.05, 0.01, 0.25);
    group.add(raftGroup);
    this.animatedObjects.push({ type: 'bobbing', mesh: sampan, speed: 0.003, amp: 0.004, offset: 0.3 });

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 18. 云南: 元阳镜面梯田 + 斗南鲜花大棚 + 雨林大象与竹楼
  buildYunnanScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Yunnan';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 元阳哈尼镜面梯田 (Cascading Mirror Water Terraces)
    for (let m = 0; m < 4; m++) {
      const terrace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26 - m * 0.045, 0.3 - m * 0.045, 0.03, 10),
        this.materials.waterMirror
      );
      terrace.position.set(-0.15, 0.02 + m * 0.032, -0.15);
      group.add(terrace);
    }

    // 斗南花卉现代联栋温室 (Dounan Flower Greenhouse)
    const flowerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.18), this.materials.glassCyan);
    flowerGlass.position.set(0.2, 0.06, -0.05);
    const flowerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.06, 4), this.materials.pinkPearl);
    flowerRoof.position.set(0.2, 0.15, -0.05);
    flowerRoof.rotation.y = Math.PI / 4;
    group.add(flowerGlass, flowerRoof);

    // 西双版纳竹楼 (Bamboo Stilt House)
    const bambooHouse = new THREE.Group();
    for (let s = 0; s < 4; s++) {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 6), this.materials.woodLight);
      stilt.position.set((s % 2 === 0 ? -0.05 : 0.05), 0.04, (s < 2 ? -0.05 : 0.05));
      bambooHouse.add(stilt);
    }
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.12), this.materials.woodLight);
    hBody.position.set(0, 0.1, 0);
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.05, 4), this.materials.bambooGreen);
    hRoof.position.set(0, 0.15, 0);
    hRoof.rotation.y = Math.PI / 4;
    bambooHouse.add(hBody, hRoof);
    bambooHouse.position.set(-0.25, 0.02, 0.25);
    group.add(bambooHouse);

    // 亚洲象体块雕塑 (Wild Asian Elephant)
    const elephant = new THREE.Group();
    const eBody = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), this.materials.slateMedium);
    eBody.position.set(0, 0.05, 0);
    const eHead = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), this.materials.slateMedium);
    eHead.position.set(0.05, 0.07, 0);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.06, 6), this.materials.slateMedium);
    trunk.position.set(0.07, 0.04, 0);
    elephant.add(eBody, eHead, trunk);
    elephant.position.set(0.12, 0.02, 0.28);
    group.add(elephant);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 19. 广西: 漓江象鼻山 + 渔火竹筏与鸬鹚 + 螺蛳粉微型神车
  buildGuangxiScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Guangxi';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 象鼻山喀斯特拱石 (Elephant Trunk Karst Hill)
    const hillGroup = new THREE.Group();
    const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 7), this.materials.rockGrey);
    mainPeak.position.set(0, 0.225, 0);
    const trunkArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.035, 6, 12, Math.PI * 0.75),
      this.materials.rockGrey
    );
    trunkArch.position.set(0.12, 0.1, 0);
    trunkArch.rotation.z = -Math.PI / 4;
    hillGroup.add(mainPeak, trunkArch);
    hillGroup.position.set(-0.15, 0.02, -0.15);
    group.add(hillGroup);

    // 漓江水面与鸬鹚渔火竹筏 (Bamboo Raft on River)
    const river = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.18), this.materials.waterMirror);
    river.position.set(0.05, 0.01, 0.1);
    group.add(river);

    const raft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.045), this.materials.bambooGreen);
    raft.position.set(0.12, 0.025, 0.1);
    // Fisherman silhouette
    const fisherman = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.045, 6), this.materials.woodDark);
    fisherman.position.set(0.16, 0.055, 0.1);
    group.add(raft, fisherman);
    this.animatedObjects.push({ type: 'bobbing', mesh: raft, speed: 0.003, amp: 0.005, offset: 0.7 });

    // 柳州微型新能源小车 (Mini EV Commuter Car)
    const miniEV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.04), this.materials.glassCyan);
    miniEV.position.set(-0.25, 0.03, 0.28);
    group.add(miniEV);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 20. 甘肃: 敦煌莫高窟九层飞檐楼 + 鸣沙山沙脊与驼队 + 酒泉航天发射架
  buildGansuScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Gansu';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 敦煌莫高窟崖壁九层楼 (Mogao Cave 9-tier Facade)
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.15), this.materials.loessSoil);
    cliff.position.set(-0.18, 0.21, -0.1);
    const pagodaFacade = new THREE.Group();
    for (let t = 0; t < 5; t++) {
      const eave = new THREE.Mesh(new THREE.BoxGeometry(0.16 - t * 0.018, 0.015, 0.08), this.materials.redImperial);
      eave.position.set(0, 0.08 + t * 0.065, 0.06);
      pagodaFacade.add(eave);
    }
    pagodaFacade.position.set(-0.18, 0.02, -0.1);
    group.add(cliff, pagodaFacade);

    // 鸣沙山金色沙丘与驼队 (Crescent Sand Dunes & Camel Caravan)
    const dune = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.16, 5), this.materials.fieldWheat);
    dune.position.set(-0.25, 0.08, 0.22);
    group.add(dune);

    for (let c = 0; c < 3; c++) {
      const camel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), this.materials.woodLight);
      camel.position.set(-0.1 + c * 0.07, 0.03, 0.25);
      group.add(camel);
    }

    // 酒泉卫星发射工位发射架 (Jiuquan Rocket Launch Gantry Tower)
    const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), this.materials.redCrimson);
    gantry.position.set(0.22, 0.26, 0.05);
    const rocket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.42, 8), this.materials.white);
    rocket.position.set(0.15, 0.22, 0.05);
    group.add(gantry, rocket);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 21. 安徽: 黄山迎客松与花岗岩奇峰 + 徽派马头墙古村 + 合肥新能源智造厂
  buildAnhuiScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Anhui';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 黄山花岗岩柱峰与迎客松 (Huangshan Granite Pillar & Pine)
    const granitePeak = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.5, 6), this.materials.rockGrey);
    granitePeak.position.set(-0.2, 0.25, -0.15);
    // Sprawling pine branch
    const pineTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.18, 6), this.materials.woodDark);
    pineTrunk.position.set(-0.14, 0.45, -0.12);
    pineTrunk.rotation.z = -0.6;
    const pineCloud = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.materials.teaGreen);
    pineCloud.position.set(-0.06, 0.5, -0.12);
    group.add(granitePeak, pineTrunk, pineCloud);

    // 徽派白墙黛瓦马头墙古宅 (Huizhou Architecture with Stepped Horse-head Wall)
    const huizhouHouse = new THREE.Group();
    const whiteWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.16), this.materials.white);
    whiteWall.position.set(0, 0.08, 0);
    // Stepped gable wall (马头墙)
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.24 - s * 0.04, 0.02, 0.02), this.materials.slateDark);
      step.position.set(0, 0.17 + s * 0.02, 0.08);
      huizhouHouse.add(step);
    }
    huizhouHouse.add(whiteWall);
    huizhouHouse.position.set(0.18, 0.02, -0.1);
    group.add(huizhouHouse);

    // 半月形映影水塘 (Village Crescent Pond)
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 12, 1, false, 0, Math.PI), this.materials.waterMirror);
    pond.position.set(0.18, 0.01, 0.05);
    group.add(pond);

    // 合肥新能源汽车智造车间 (Hefei EV Manufacturing Plant)
    const autoFab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.18), this.materials.glassBlue);
    autoFab.position.set(0.05, 0.05, 0.28);
    group.add(autoFab);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 22. 河北: 雄安新区低碳未来之城 + 唐山曹妃甸绿色钢铁高炉 + 物流卡车
  buildHebeiScene(data) {
    const group = new THREE.Group();
    group.name = 'Diorama_Hebei';
    const pos = this.terrain.lonLatToWorld(data.lon, data.lat);
    group.position.set(pos.x, pos.y, pos.z);

    // 雄安新区未来低碳木格栅建筑群 (Xiongan Sustainable Timber Architecture)
    const xionganBldg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.22), this.materials.woodLight);
    xionganBldg.position.set(-0.15, 0.09, -0.15);
    const greenRoof = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.2), this.materials.teaGreen);
    greenRoof.position.set(-0.15, 0.185, -0.15);
    group.add(xionganBldg, greenRoof);

    // 现代绿色钢铁厂大型高炉 (Modern Eco-steel Blast Furnace)
    const furnaceGroup = new THREE.Group();
    const furnace = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.32, 10), this.materials.slateMedium);
    furnace.position.set(0, 0.16, 0);
    const dustScrubber = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), this.materials.metalSteel);
    dustScrubber.position.set(0.1, 0.14, 0);
    furnaceGroup.add(furnace, dustScrubber);
    furnaceGroup.position.set(0.22, 0.02, -0.05);
    group.add(furnaceGroup);

    // 干线公路重型物流货运卡车 (Long-haul Logistics Freight Lorry)
    const lorry = new THREE.Group();
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.06), this.materials.whitePlaster);
    trailer.position.set(-0.04, 0.05, 0);
    const tractor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.06), this.materials.redCrimson);
    tractor.position.set(0.12, 0.05, 0);
    lorry.add(trailer, tractor);
    lorry.position.set(0.05, 0.02, 0.28);
    group.add(lorry);

    this.rootGroup.add(group);
    this.createHTMLMarker(data);
  }

  // 注入轻量矿物编辑级地名标签回退样式 (主要样式由 map.css 统一维护)
  ensureMarkerStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('scenes-marker-styles')) return;
    const style = document.createElement('style');
    style.id = 'scenes-marker-styles';
    style.textContent = `
      .diorama-marker, .map-label {
        position: absolute;
        pointer-events: auto;
        cursor: pointer;
        z-index: 5;
        background: #FAFAF8;
        border: 1px solid #CBD5E1;
        padding: 3px 7px;
        font-size: 11.5px;
        font-weight: 600;
        border-radius: 2px;
        color: #182B49;
        box-shadow: none;
        white-space: nowrap;
        display: flex;
        align-items: center;
        user-select: none;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        line-height: 1.25;
        transform: translate(-50%, -50%);
      }
      .diorama-marker:hover, .map-label:hover {
        background: #ffffff;
        border-color: #8b491d;
        color: #8b491d;
        z-index: 10;
      }
      .diorama-marker.selected, .diorama-marker[aria-pressed=true],
      .map-label.selected, .map-label[aria-pressed=true] {
        background: #8b491d;
        border-color: #8b491d;
        color: #ffffff;
        z-index: 15;
      }
      .diorama-marker.compare, .map-label.compare {
        background: #0F6B5E;
        border-color: #0F6B5E;
        color: #ffffff;
        z-index: 14;
      }
      .diorama-marker .marker-badge-desc, .map-label .marker-badge-desc {
        display: none;
        margin-left: 2px;
        font-size: 11px;
        opacity: 0.92;
      }
      .diorama-marker:hover .marker-badge-desc,
      .diorama-marker.selected .marker-badge-desc,
      .diorama-marker.compare .marker-badge-desc,
      .map-label:hover .marker-badge-desc,
      .map-label.selected .marker-badge-desc {
        display: inline;
      }
      .diorama-marker[hidden], .map-label[hidden] {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  // 显式设置地区标签可见性
  setLabelsVisible(visible) {
    this.labelsVisible = !!visible;
    for (const m of this.markers) {
      if (!this.labelsVisible) {
        m.element.style.display = 'none';
      }
    }
    const labelsContainer = document.querySelector('.map-labels');
    if (labelsContainer) {
      labelsContainer.style.display = this.labelsVisible ? '' : 'none';
      labelsContainer.hidden = !this.labelsVisible;
    }
    const btn = document.getElementById('btn-toggle-labels') ||
                Array.from(document.querySelectorAll('.map-tools button, .quick-tools button')).find(b => b.textContent.includes('标签'));
    if (btn) {
      btn.setAttribute('aria-pressed', String(this.labelsVisible));
      btn.classList.toggle('active', this.labelsVisible);
    }
  }

  // 初始化全局“地区标签”开关控制按钮（若尚未由 terrain.setupMapControls 接管）
  initLabelsToggle() {
    if (typeof document === 'undefined') return;
    const setup = () => {
      const btn = document.getElementById('btn-toggle-labels') ||
                  Array.from(document.querySelectorAll('.quick-tools button, .map-tools button')).find(b => b.textContent.includes('标签'));
      if (btn && !btn.onclick && !btn._hasLabelToggleListener) {
        btn._hasLabelToggleListener = true;
        btn.setAttribute('aria-pressed', String(this.labelsVisible));
        btn.classList.toggle('active', this.labelsVisible);
        btn.addEventListener('click', () => {
          this.setLabelsVisible(!this.labelsVisible);
        });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup);
    } else {
      setup();
    }
  }

  // 显式设置 3D 微缩场景模型可见性
  setDioramasVisible(visible) {
    this.dioramasVisible = !!visible;
    this.rootGroup.visible = this.dioramasVisible;
    const btn = document.getElementById('btn-toggle-dioramas') ||
                document.getElementById('btn-toggle-diorama') ||
                Array.from(document.querySelectorAll('.map-tools button, .quick-tools button')).find(b => b.textContent.includes('微缩场景'));
    if (btn) {
      btn.setAttribute('aria-pressed', String(this.dioramasVisible));
      btn.classList.toggle('active', this.dioramasVisible);
    }
  }

  // 兼容性接口别名
  setVisible(visible) {
    this.setDioramasVisible(visible);
  }

  // 初始化全局“微缩场景”开关控制按钮（若尚未由 terrain.setupMapControls 接管）
  initDioramaToggle() {
    if (typeof document === 'undefined') return;
    const setup = () => {
      const btn = document.getElementById('btn-toggle-dioramas') ||
                  document.getElementById('btn-toggle-diorama') ||
                  Array.from(document.querySelectorAll('.map-tools button, .quick-tools button')).find(b => b.textContent.includes('微缩场景'));
      if (btn && !btn.onclick && !btn._hasDioramaToggleListener) {
        btn._hasDioramaToggleListener = true;
        btn.setAttribute('aria-pressed', String(this.dioramasVisible));
        btn.classList.toggle('active', this.dioramasVisible);
        btn.addEventListener('click', () => {
          this.setDioramasVisible(!this.dioramasVisible);
        });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup);
    } else {
      setup();
    }
  }

  // 设置当前选中的省份，联动标记外观变红赭色 (Terracotta) 并展开地标描述
  setSelectedProvince(name) {
    this.selectedProvince = name || null;
    for (const m of this.markers) {
      const isSelected = (m.provinceName === this.selectedProvince);
      m.element.classList.toggle('selected', isSelected);
      m.element.setAttribute('aria-pressed', String(isSelected));
    }
  }

  // 双省对比标记高亮（主省陶土红 .selected，对比省松针青 .compare）
  setCompareProvinces(primaryName, secondaryName) {
    this.selectedProvince = primaryName || null;
    this.compareProvince = (secondaryName && secondaryName !== primaryName) ? secondaryName : null;
    for (const m of this.markers) {
      const isSelected = (m.provinceName === this.selectedProvince);
      const isCompare = (m.provinceName === this.compareProvince);
      m.element.classList.toggle('selected', isSelected);
      m.element.classList.toggle('compare', isCompare);
      m.element.setAttribute('aria-pressed', String(isSelected));
    }
  }

  // 兼容别名接口
  select(name) {
    this.setSelectedProvince(name);
  }

  // Create a 2D floating HTML badge above landmark
  createHTMLMarker(landmark) {
    const marker = document.createElement('div');
    marker.className = 'diorama-marker map-label';
    marker.setAttribute('role', 'button');
    marker.setAttribute('tabindex', '0');
    marker.setAttribute('aria-pressed', 'false');

    const applyMarkerText = () => {
      const locLm = getLocalizedLandmark(landmark.province, landmark);
      const provShort = getProvinceShortName(landmark.province);
      const rawDesc = locLm.badgeText || locLm.title;
      const descText = isEn()
        ? rawDesc.replace(/\s*·\s*/g, ' & ')
        : rawDesc.replace(/\s*·\s*/g, '与');
      marker.title = `${provShort}: ${locLm.title.replace(/\s*·\s*/g, ' / ')}`;
      marker.innerHTML = `
        <span class="marker-badge-name">${provShort}</span>
        <span class="marker-badge-desc">${isEn() ? `: ${descText}` : `：${descText}`}</span>
      `;
    };
    applyMarkerText();

    marker.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setSelectedProvince(landmark.province);
      if (this.onSelectSceneCallback) {
        this.onSelectSceneCallback(landmark.province);
      }
      window.dispatchEvent(new CustomEvent('province-selected', { detail: { name: landmark.province } }));
    });

    marker.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        marker.click();
      }
    });

    const container = document.querySelector('.map-labels') || document.getElementById('canvas-container') || document.body;
    if (container) {
      container.appendChild(marker);
    }

    this.markers.push({
      element: marker,
      provinceName: landmark.province,
      landmark,
      applyMarkerText,
      lon: landmark.lon,
      lat: landmark.lat,
      elevHeight: landmark.elevHeight
    });
  }

  refreshMarkersLanguage() {
    for (const m of this.markers) {
      if (m.applyMarkerText) m.applyMarkerText();
    }
  }

  // 供 main.js 统一 LabelCollisionManager 收集全部省区地标浮标
  collectMarkerItems() {
    const items = [];
    for (const m of this.markers) {
      if (!m.element) continue;
      const isSelected = m.element.classList.contains('selected');
      const isCompare = m.element.classList.contains('compare');
      items.push({
        id: `marker_${m.provinceName}`,
        provinceName: m.provinceName,
        element: m.element,
        lon: m.lon,
        lat: m.lat,
        // 选中或对比标签抬升 +0.55 场景高度，确保干净悬浮在广州塔/上海中心尖顶上方
        yOffset: m.elevHeight + ((isSelected || isCompare) ? 0.55 : 0.08),
        priority: (isSelected || isCompare) ? 100 : 55,
        isDivider: false,
        displayMode: 'flex',
        active: !!this.labelsVisible,
        isSelectedOrCompare: isSelected || isCompare
      });
    }
    return items;
  }

  // 兼容旧调用：转发至统一 LabelCollisionManager
  updateMarkers(camera, canvasWidth, canvasHeight) {
    if (window.appInstance?.updateUnifiedLabels) {
      window.appInstance.updateUnifiedLabels(camera, canvasWidth, canvasHeight);
    }
  }

  // Render loop animations (windmills, pumpjacks, beacons, boats bobbing, radar dishes)
  update(time) {
    // 1. Update 3D spatial data columns height interpolation & transitions
    if (this.dataColumns) {
      this.dataColumns.update(time);
    }

    // 2. Procedural diorama miniature mechanics
    for (const item of this.animatedObjects) {
      if (item.type === 'windmill') {
        item.rotor.rotation.z += item.speed;
      } else if (item.type === 'pumpjack') {
        const angle = Math.sin(time * 0.003) * 0.22;
        item.beam.rotation.z = angle;
        item.horsehead.rotation.z = angle;
      } else if (item.type === 'beacon') {
        item.light.intensity = 0.35 + Math.sin(time * 0.005) * 0.25;
      } else if (item.type === 'rotateY') {
        item.mesh.rotation.y += item.speed;
      } else if (item.type === 'bobbing') {
        item.mesh.position.y += Math.sin(time * item.speed + item.offset) * item.amp;
      }
    }
  }

  // 3D 空间数据柱（Data Column）对外调度接口
  setDataColumnMetric(metric) {
    if (this.dataColumns) {
      this.dataColumns.setMetric(metric);
    }
  }

  getDataColumnMetric() {
    return this.dataColumns ? this.dataColumns.activeMetric : null;
  }

  updateElevations() {
    if (this.dioramas) {
      for (const d of this.dioramas) {
        const pos = this.getWorldPos(d.lon, d.lat);
        d.group.position.set(pos.x, pos.y, pos.z);
      }
    }
    if (this.dataColumns) {
      this.dataColumns.updateElevations();
    }
  }
}
