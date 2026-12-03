// camera.js - 运镜控制器、平滑插值过渡与视口调度
import * as THREE from '../../assets/vendor/three.module.js';

export class CameraController {
  constructor(camera, controls, terrainManager) {
    this.camera = camera;
    this.controls = controls;
    this.terrain = terrainManager;

    // Default National Overview position & target
    this.nationalPos = new THREE.Vector3(0, 38, 30);
    this.nationalTarget = new THREE.Vector3(0, 0, 1.5);

    // Animation state
    this.isAnimating = false;
    this.animStartTime = 0;
    this.animDuration = 900; // ms

    this.startPos = new THREE.Vector3();
    this.endPos = new THREE.Vector3();
    this.startTarget = new THREE.Vector3();
    this.endTarget = new THREE.Vector3();

    // Set initial position
    this.camera.position.copy(this.nationalPos);
    this.controls.target.copy(this.nationalTarget);
    this.controls.update();
  }

  flyToProvince(name, centerLonLat, customHeight = null) {
    const [lon, lat] = centerLonLat;
    const worldPos = this.terrain.lonLatToWorld(lon, lat);

    // End target is the province surface
    this.endTarget.set(worldPos.x, worldPos.y, worldPos.z);

    // Calculate pleasant tilt-shift camera angle
    // Zoom closer for smaller regions like HK, Macau, Shanghai, Beijing
    let dist = 11.0;
    let elevOffset = 9.5;
    if (['香港', '澳门', '上海', '北京', '天津', '宁夏', '海南'].includes(name)) {
      dist = 5.5;
      elevOffset = 5.0;
    } else if (['新疆', '西藏', '内蒙古', '黑龙江'].includes(name)) {
      dist = 16.0;
      elevOffset = 13.0;
    }

    this.endPos.set(
      worldPos.x * 0.95,
      worldPos.y + elevOffset,
      worldPos.z + dist
    );

    this.startAnimation();
  }

  resetToNationalView() {
    this.endPos.copy(this.nationalPos);
    this.endTarget.copy(this.nationalTarget);
    this.startAnimation();
  }

  startAnimation() {
    this.startPos.copy(this.camera.position);
    this.startTarget.copy(this.controls.target);
    this.animStartTime = performance.now();
    this.isAnimating = true;
    this.controls.enabled = false; // Temporarily disable manual controls during transition
  }

  update() {
    if (!this.isAnimating) return;

    const now = performance.now();
    const elapsed = now - this.animStartTime;
    const progress = Math.min(1.0, elapsed / this.animDuration);

    // Smooth cubic ease-in-out easing
    const t = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    this.camera.position.lerpVectors(this.startPos, this.endPos, t);
    this.controls.target.lerpVectors(this.startTarget, this.endTarget, t);
    this.controls.update();

    if (progress >= 1.0) {
      this.isAnimating = false;
      this.controls.enabled = true; // Re-enable user orbit controls
    }
  }
}
