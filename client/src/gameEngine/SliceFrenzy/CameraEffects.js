export default class CameraEffects {
    constructor(scene) {
      this.scene = scene;
      this.camera = scene.cameras.main;
    }
  
    /**
     * Small shake when slicing a food.
     */
    slice(power = 1) {
      this.camera.shake(60, 0.0025 * power, true);
    }
  
    /**
     * Stronger shake for combos.
     */
    combo(comboCount) {
      const intensity = Math.min(0.007, 0.003 + comboCount * 0.0003);
  
      this.camera.shake(90, intensity, true);
    }
  
    /**
     * Big explosion.
     */
    bomb() {
      this.camera.shake(250, 0.012, true);
  
      this.camera.flash(150, 255, 120, 80);
    }
    /**
     * Freeze effect when slicing an ice cube.
     */
    freeze(duration = 200) {
        this.camera.flash(120, 180, 240, 255);
    
        this.camera.shake(80, 0.003, true);
    
        this.scene.time.timeScale = 0.2;
    
        this.scene.time.delayedCall(duration, () => {
        this.scene.time.timeScale = 1;
        });
    }
  
    /**
     * Game over impact.
     */
    gameOver() {
      this.camera.shake(500, 0.015, true);
  
      this.camera.fade(300, 0, 0, 0);
    }
    
  }