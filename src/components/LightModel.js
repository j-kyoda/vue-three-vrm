import { BaseModel } from '@/components/BaseModel.js';

class LightModel extends BaseModel {
  constructor() {
    super()
  }

  // getter
  get type() {
    if (this.model.isAmbientLight) {
      return 'ambient'
    }
    if (this.model.isDirectionalLight) {
      return 'directional'
    }
    if (this.model.isSpotLight) {
      return 'spot'
    }
    if (this.model.isPointLight) {
      return 'point'
    }
    if (this.model.isLight) {
      return 'light'
    }
    return 'UNKNOWN'
  }

  // methods
  setColor(color) {
    if (!this.model) {
      return
    }
    if (color !== null) {
      this.model.color = color
    }
  }

  setIntensity(intensity) {
    if (!this.model) {
      return
    }
    if (intensity !== null) {
      this.model.intensity = intensity
    }
  }

  setPosition(pos) {
    if (!this.model) {
      return
    }
    if (pos) {
      this.model.position.set(pos.x, pos.y, pos.z)
    } else {
      this.model.position.set(0, 0, 0)
    }
  }

  getPosition() {
    if (!this.model) {
      return null
    }
    return {
      x: this.model.position.x,
      y: this.model.position.y,
      z: this.model.position.z,
    }
  }

  setTarget(pos) {
    if (!this.model) {
      return
    }
    if (!this.model.target) {
      return
    }
    if (pos) {
      this.model.target.position.set(pos.x, pos.y, pos.z)
    }
  }

  getTarget() {
    if (!this.model) {
      return null
    }
    if (!this.model.target) {
      return null
    }
    return {
      x: this.model.target.position.x,
      y: this.model.target.position.y,
      z: this.model.target.position.z,
    }
  }

}

export {
  LightModel
}
