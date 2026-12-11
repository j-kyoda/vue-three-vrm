const disposeTextureMap = (material) => {
  for (const key in material) {
    const value = material[key]
    if (value && value.isTexture) {
      value.dispose()
    }
  }
}

const disposeObject = (obj) => {
  if (!obj) {
    return
  }

  obj.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose()
    }

    if (child.material) {
      const materials = Array.isArray(child.material)
        ? child.material : [child.material]

      for (const material of materials) {
        disposeTextureMap(material)
        material.dispose()
      }
    }
  })
}

export {
  disposeObject
}
