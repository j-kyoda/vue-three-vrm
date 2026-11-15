import { BaseModel } from '@/components/BaseModel.js';

class VrmModel extends BaseModel {
  constructor() {
    super()
    this.vrma = null
    this.mixer = null
  }
  // getter
  get vrm() {
    return this.model
  }

  // methods
  setVrma(vrma_) {
    this.vrma = vrma_
  }

  setMixer(mixer_) {
    this.mixer = mixer_
  }

  setPose(pose) {
    if (this.model) {
      this.model.humanoid.setNormalizedPose(pose)
    }
  }

  getPose() {
    if (this.model) {
      return this.model.humanoid.getNormalizedPose()
    }
    return null
  }

  updatePose() {
    if (this.model) {
      this.model.humanoid.update()
    }
  }

  resetPose() {
    if (this.model) {
      this.model.humanoid.resetNormalizedPose()
    }
  }

  getBoneNode(bone) {
    if (this.model) {
      return this.model.humanoid.getNormalizedBoneNode(bone)
    }
    return null
  }

  isValid() {
    if (this.model) {
      return true
    }
    return false
  }

  getBoneRotate(bone) {
    const node = this.getBoneNode(bone)
    if (node) {
      return {
        'x': node.rotation.x,
        'y': node.rotation.y,
        'z': node.rotation.z
      }
    }
    return null
  }

  setBoneRotate(bone, x, y, z) {
    const node = this.getBoneNode(bone)
    if (node) {
      node.rotation.x = x
      node.rotation.y = y
      node.rotation.z = z
    }
  }

  getBonePosition(bone) {
    const node = this.getBoneNode(bone)
    if (node) {
      return {
        'x': node.position.x,
        'y': node.position.y,
        'z': node.position.z
      }
    }
    return null
  }

  setBonePosition(bone, x, y, z) {
    const node = this.getBoneNode(bone)
    if (node) {
      node.position.x = x
      node.position.y = y
      node.position.z = z
    }
  }

  getMetaVersion() {
    if (this.model) {
      return this.model.meta.metaVersion
    }
    return null
  }

  setExpression(name, value) {
    if (this.model) {
      this.model.expressionManager.setValue(name, value)
    }
  }

  getExpression(name) {
    if (this.model) {
      return this.model.expressionManager.getValue(name)
    }
    return null
  }

  updateExpression() {
    if (this.model) {
      return this.model.expressionManager.update()
    }
    return null
  }

  resetExpression() {
    if (this.model) {
      return this.model.expressionManager.resetValues()
    }
    return null
  }

  getExpressionNames() {
    if (this.model) {
      let names = []
      for (const name in this.model.expressionManager.expressionMap) {
        names.push(name)
      }
      return names
    }
    return null
  }

  importExpression(data) {
    if (this.model) {
      for (const name in data) {
        this.model.expressionManager.setValue(name, data[name])
      }
    }
  }

  exportExpression() {
    if (this.model) {
      let data = {}
      const names = this.getExpressionNames()
      for (const name in names) {
        data[name] = this.getExpression(name)
      }
      return data
    }
    return null
  }

  updateAnimation(deltaTime) {
    if (this.mixer) {
      this.mixer.update(deltaTime)
    }
    if (this.model) {
      this.model.update(deltaTime)
    }
  }
}

export {
  VrmModel
}
