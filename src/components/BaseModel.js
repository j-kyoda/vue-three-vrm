class BaseModel {
  constructor() {
    this._model = null
  }

  // getter
  get model() {
    return this._model
  }

  get scene() {
    if (!this.model) {
      return null
    }
    return this.model.scene
  }

  // methods
  setModel(model) {
    this._model = model
  }

  getModel() {
    return this._model
  }

  setPosition(pos) {
    if (!this.model) {
      return
    }
    if (pos) {
      this.model.scene.position.set(pos.x, pos.y, pos.z)
    } else {
      this.model.scene.position.set(0, 0, 0)
    }
  }

  getPosition() {
    if (!this.model) {
      return null
    }
    return {
      x: this.model.scene.position.x,
      y: this.model.scene.position.y,
      z: this.model.scene.position.z,
    }
  }
}

export {
  BaseModel
}
