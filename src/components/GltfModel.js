import { BaseModel } from '@/components/BaseModel.js';

class GltfModel extends BaseModel {
  constructor() {
    super()
  }

  // methods
  setRotation(rot) {
    if (!this.model) {
      return
    }
    if (rot) {
      this.model.scene.rotation.set(rot.x, rot.y, rot.z)
    } else {
      this.model.scene.rotation.set(0, 0, 0)
    }
  }

  getRotation() {
    if (!this.model) {
      return null
    }
    return {
      x: this.model.scene.rotation.x,
      y: this.model.scene.rotation.y,
      z: this.model.scene.rotation.z,
    }
  }

  setScale(scale) {
    if (!this.model) {
      return
    }
    if (scale) {
      this.model.scene.scale.set(scale.x, scale.y, scale.z)
    } else {
      this.model.scene.scale.set(1, 1, 1)
    }
  }

  setTexture(wrap, repeat) {
    if (!this.model) {
      return
    }
    this.model.scene.traverse((child) => {
      if (child.isMesh && child.material.map) {
        // set Wrapping mode to Repeat
        if (wrap) {
          child.material.map.wrapS = wrap.s
          child.material.map.wrapT = wrap.t
        }

        // set Repeat count
        if (repeat) {
          child.material.map.repeat.set(repeat.u, repeat.v)
        }

        // set update flag
        child.material.map.needsUpdate = true
      }
    })
  }
}

export {
  GltfModel
}
