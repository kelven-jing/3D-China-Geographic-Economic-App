// accessibility.js - 全局键盘操作支持、高对比度模式与屏幕朗读无障碍辅助

export class AccessibilityManager {
  constructor(app) {
    this.app = app;
    this.highContrast = false;
    this.srAnnouncer = document.getElementById('sr-announcer');
    this.initKeyboard();
    this.initContrastToggle();
  }

  announce(text) {
    if (this.srAnnouncer) {
      this.srAnnouncer.textContent = text;
    }
  }

  initContrastToggle() {
    const btn = document.getElementById('btn-toggle-contrast');
    if (btn) {
      btn.addEventListener('click', () => {
        this.highContrast = !this.highContrast;
        document.body.classList.toggle('high-contrast', this.highContrast);
        this.announce(this.highContrast ? '已开启高对比度无障碍显示模式' : '已恢复标准色彩模式');
      });
    }
  }

  initKeyboard() {
    window.addEventListener('keydown', e => {
      // Ignore if user is inside an input field
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          this.app.resetToNationalView();
          this.announce('已关闭抽屉并返回全国宏观全景');
          break;

        case '1':
          e.preventDefault();
          this.app.setLayerMode('elevation');
          this.announce('已切换至自然地形与高程设色图层');
          break;

        case '2':
          e.preventDefault();
          this.app.setLayerMode('gdp');
          this.announce('已切换至经济体量与产业梯度图层');
          break;

        case '3':
          e.preventDefault();
          this.app.setLayerMode('housing');
          this.announce('已切换至房价收入比与居住压力图层');
          break;

        case '4':
          e.preventDefault();
          this.app.setLayerMode('migration');
          this.announce('已切换至第七次全国人口普查跨省大流动光线图层');
          break;

        case 'r':
        case 'R':
          e.preventDefault();
          this.app.resetToNationalView();
          this.announce('已重置镜头至全国总览');
          break;

        case '+':
        case '=':
          e.preventDefault();
          this.app.camera.controls.dollyIn(1.15);
          this.app.camera.controls.update();
          break;

        case '-':
        case '_':
          e.preventDefault();
          this.app.camera.controls.dollyOut(1.15);
          this.app.camera.controls.update();
          break;
      }
    });
  }
}
