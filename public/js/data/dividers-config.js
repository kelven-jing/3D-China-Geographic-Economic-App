// dividers-config.js - 三大地理分界线单一真实数据源 (坐标、样式、缓冲区半径与标注锚点)

/**
 * 点到线段的最短角距离 (经纬度平面近似)
 * @param {number} px 经度
 * @param {number} py 纬度
 * @param {number} x1 线段起点经度
 * @param {number} y1 线段起点纬度
 * @param {number} x2 线段终点经度
 * @param {number} y2 线段终点纬度
 * @returns {number} 最短角距离 (度)
 */
export function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/**
 * 点到折线的最短角距离 (经纬度平面近似)
 * @param {number} px 经度
 * @param {number} py 纬度
 * @param {Array<[number, number]>} pts 折线顶点列表
 * @returns {number} 最短角距离 (度)
 */
export function distToPolyline(px, py, pts) {
  let minD = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < minD) minD = d;
  }
  return minD;
}

export const GEO_DIVIDERS_CONFIG = {
  huLine: {
    id: 'huLine',
    name: '胡焕庸线',
    waypoints: [
      [127.5, 50.2],
      [98.5, 25.0]
    ],
    stepsPerSegment: 80,
    bufferRadius: 2.6,
    yOffset: 0.058,
    casingYOffset: 0.050,
    style: {
      color: 0xc2410c,
      casingColor: 0xfef3c7,
      dashSize: 0.35,
      gapSize: 0.18,
      linewidth: 3,
      casingLinewidth: 5,
      opacity: 0.96,
      casingOpacity: 0.85
    },
    endpoints: [
      {
        id: 'heihe',
        lon: 127.5,
        lat: 50.2,
        yOffset: 0.06,
        label: '黑河 (Heihe)',
        title: '胡焕庸线北端：东南半壁94%人口 vs 西北半壁6%人口'
      },
      {
        id: 'tengchong',
        lon: 98.5,
        lat: 25.0,
        yOffset: 0.06,
        label: '腾冲 (Tengchong)',
        title: '胡焕庸线南端：东南半壁94%人口 vs 西北半壁6%人口'
      }
    ],
    tagAnchor: {
      lon: 111.2,
      lat: 36.2,
      text: '胡焕庸线：东南94% / 西北6%',
      title: '胡焕庸线（爱辉—腾冲线）标志着中国东南部与西北部在自然生态、人口聚集与经济体量上的天然分界'
    }
  },
  qinlingLine: {
    id: 'qinlingLine',
    name: '秦岭—淮河线',
    waypoints: [
      [104.0, 33.5], // 甘南秦岭西缘
      [105.5, 33.8],
      [107.0, 33.9],
      [108.5, 33.8], // 终南山/太白山脊
      [110.0, 33.6],
      [111.5, 33.2], // 伏牛山南麓/桐柏山
      [113.2, 32.8],
      [114.8, 32.5], // 淮河源头桐柏山脉
      [116.2, 32.6], // 淮河中游
      [117.8, 33.1],
      [119.2, 33.6], // 洪泽湖入海水道
      [120.0, 34.0]  // 黄海入海口
    ],
    stepsPerSegment: 8,
    bufferRadius: 1.8,
    yOffset: 0.054,
    casingYOffset: 0.048,
    style: {
      color: 0x0d9488,
      casingColor: 0xf0fdfa,
      dashSize: 0.3,
      gapSize: 0.16,
      linewidth: 2.5,
      casingLinewidth: 4.5,
      opacity: 0.92,
      casingOpacity: 0.8
    },
    tagAnchor: {
      lon: 113.8,
      lat: 32.8,
      text: '秦岭—淮河线：南北分界',
      title: '中国南北地理与气候分界线（800mm年等降水量线 / 1月0℃等温线 / 集中供暖分界）'
    }
  },
  staircase1: {
    id: 'staircase1',
    name: '第一/第二阶梯界线',
    waypoints: [
      [75.5, 37.0],  // 西昆仑
      [79.0, 36.0],
      [83.0, 35.8],  // 中昆仑
      [87.0, 36.8],  // 阿尔金山
      [91.5, 38.5],
      [95.5, 39.2],  // 祁连山西段
      [98.5, 38.8],
      [101.5, 37.5], // 祁连山东段
      [102.8, 35.5], // 甘南高原边缘
      [102.2, 33.0], // 阿坝/横断山北缘
      [101.5, 30.5], // 大雪山
      [100.2, 28.0], // 香格里拉/横断山区
      [99.2, 25.5],  // 高黎贡山
      [98.5, 23.5]   // 中缅边境横断南段
    ],
    stepsPerSegment: 7,
    bufferRadius: 1.4,
    yOffset: 0.052,
    style: {
      color: 0x92400e,
      dashSize: 0.22,
      gapSize: 0.14,
      linewidth: 1.5,
      opacity: 0.75
    },
    tagAnchor: {
      lon: 96.0,
      lat: 39.2,
      text: '第一/第二阶梯界线',
      title: '第一/第二阶梯分界：昆仑山—阿尔金山—祁连山—横断山脉 (海拔 4000m+ 青藏高原与 1000~2000m 高原盆地分界)'
    }
  },
  staircase2: {
    id: 'staircase2',
    name: '第二/第三阶梯界线',
    waypoints: [
      [121.5, 52.0], // 大兴安岭北段
      [122.8, 50.0],
      [121.5, 47.5],
      [120.0, 45.0],
      [118.2, 43.0], // 大兴安岭南段
      [116.5, 41.0], // 燕山连接段
      [115.0, 39.5], // 太行山北段
      [114.0, 37.5], // 太行山中段
      [113.2, 35.8], // 太行山南段
      [111.8, 33.5], // 豫西伏牛山东麓
      [110.8, 31.8], // 巫山北段 (长江三峡)
      [109.8, 30.2], // 巫山南段
      [110.2, 28.5], // 雪峰山北段
      [110.8, 27.0], // 雪峰山中段
      [111.5, 25.2]  // 雪峰山南段 / 越城岭
    ],
    stepsPerSegment: 7,
    bufferRadius: 1.4,
    yOffset: 0.052,
    style: {
      color: 0x64748b,
      dashSize: 0.22,
      gapSize: 0.14,
      linewidth: 1.5,
      opacity: 0.75
    },
    tagAnchor: {
      lon: 116.5,
      lat: 40.8,
      text: '第二/第三阶梯界线',
      title: '第二/第三阶梯分界：大兴安岭—太行山—巫山—雪峰山 (海拔 1000~2000m 高原盆地与 500m 以下平原丘陵分界)'
    }
  }
};
