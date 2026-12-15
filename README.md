# @j-kyoda/vue-three-vrm

A Vue 3 component designed to render and display VRM models on your web pages.

## Installation

Package is available on NPM: https://www.npmjs.com/package/@j-kyoda/vue-three-vrm

```sh
npm install @j-kyoda/vue-three-vrm three @pixiv/three-vrm @pixiv/three-vrm-animation
```

---

## Usage

```vue
<script setup>
import { ref } from 'vue'

import { VroidControl, ThreeFrame } from '@j-kyoda/vue-three-vrm'


const render_context = ref(null)
const animation = ref(false)

// toDo: Please enter your model name here.
const model_name = 'chico_hoodie'
// toDo: Please enter your pose URL here.
const pose_url = 'poses/chico_pose_goodjob_202506.json'
// toDo: Please enter your VRM model URL here.
const vrm_url = 'models/chico_hoodie.vrm'
// toDo: Please enter your VRMA file URL here.(OPTION)
const vrma_url = 'models/sample.vrma'

let _vrm_model = null


const context_initialized = async (context) => {
  render_context.value = context  // save context
}

const model_loaded = (name, vrm_model) => {
  const context = render_context.value

  // save
  _vrm_model = vrm_model

  // add model to scene
  const model = vrm_model.scene
  model.name = name
  vrm_model.setPosition({ x: 0, y: 0, z: 0 })
  context.scene.add(model)

  animation.value = true  // Starting animation.
}

const cb_animate = (context) => {
  const { deltaTime } = context
  if (_vrm_model != null) {
    // animate
    _vrm_model.updateAnimation(deltaTime)
  }
}
</script>

<template>
<div class="frame">
  <ThreeFrame
    :animation="animation"
    :useOrbitControls="true"
    :useGridHelper="true"
    :useAxesHelper="false"
    :useDefaultLight="true"
    v-on:initialized="context_initialized"
    v-on:animate="cb_animate"
    >
    <VroidControl
      :model_name="model_name"
      :pose_url="pose_url"
      :vrm_url="vrm_url"
      :vrma_url="vrma_url"
      v-on:loaded="model_loaded"
      />
  </ThreeFrame>
</div>
</template>

<style scoped>
.frame {
  display: block;
  width: 400px;
  height: 400px;
  margin: 0 auto;
  padding: 0;
}
</style>
```

---

## ThreeFrame

### Props

| ID               | Type     | Default | Description                            |
| :--------------- | :------- | :------ | :------------------------------------- |
| animation        | Boolean  | false   | Controls animation loop execution.     |
| clearAlpha       | Number   | 1.0     | Clear Alpha value. Ranges from 0 to 1. |
| clearColor       | String   | #7fbfff | Clear color value.                     |
| useOrbitControls | Boolean  | false   | Enables/disables `OrbitControls`.      |
| useGridHelper    | Boolean  | false   | Shows/hides the grid.                  |
| useAxesHelper    | Boolean  | false   | Shows/hides the 3D axis arrows.        |
| useDefaultLight  | Boolean  | false   | Sets up default lighting.              |

### Events (Emits)

| Event        | Description                                            | Payload        |
| :----------- | :----------------------------------------------------- | :------------- |
| initialized  | Occurs when the renderer setup is complete.            | ContextObject  |
| animate      | Occurs before the rendering process in animation loop. | ContextObject  |
| disposed     | Occurs when cleanup is complete.                       | -              |

### Slots

| Name         | Description                                       |
| :----------- | :------------------------------------------------ |
| default      | Content mounted after initialization is complete. |


## ThreeBloomFrame

### Props

| ID               | Type     | Default | Description                            |
| :--------------- | :------- | :------ | :------------------------------------- |
| animation        | Boolean  | false   | Controls animation loop execution.     |
| clearAlpha       | Number   | 1.0     | Clear Alpha value. Ranges from 0 to 1. |
| clearColor       | String   | #7fbfff | Clear color value.                     |
| useOrbitControls | Boolean  | false   | Enables/disables `OrbitControls`.      |
| useGridHelper    | Boolean  | false   | Shows/hides the grid.                  |
| useAxesHelper    | Boolean  | false   | Shows/hides the 3D axis arrows.        |
| useDefaultLight  | Boolean  | false   | Sets up default lighting.              |
| bloomStrength    | Number   | 1.0     | bloom Strength                         |
| bloomRadius      | Number   | 0.4     | bloom Radius                           |
| bloomThreshold   | Number   | 0.85    | bloom Threshold                        |


```
  // Include mesh in bloom pass layer so only targeted objects glow
  mesh.layers.enable(1);
```

### Events (Emits)

| Event        | Description                                            | Payload        |
| :----------- | :----------------------------------------------------- | :------------- |
| initialized  | Occurs when the renderer setup is complete.            | ContextObject  |
| animate      | Occurs before the rendering process in animation loop. | ContextObject  |
| disposed     | Occurs when cleanup is complete.                       | -              |

### Slots

| Name         | Description                                       |
| :----------- | :------------------------------------------------ |
| default      | Content mounted after initialization is complete. |


## ContextObject

```
{
  GLTFLoader,
  THREE,
  VRMExpressionPresetName,
  VRMHumanBoneName,
  VRMUtils,
  camera,    // Instance of THREE.PerspectiveCamera
  controls,  // Instance of OrbitControls
  deltaTime, //
  renderer,  // Instance of THREE.WebGLRenderer
  scene      // Instance of THREE.Scene
}
```

## VroidControl

### Props

| ID              | Type   | default      | Description                                             |
| :-------------- | :----- | :----------- | :------------------------------------------------------ |
| model_name      | String | ''           | The name of the VRoid model to display. **Required**.   |
| expression_name | String | 'expression' | The name of the expression model.                       |
| expression_url  | String | ''           | The URL of the expression model.                        |
| expression_data | Object | null         | The object for the expression model.                    |
| pose_name       | String | 'pose'       | The name of the pose model.                             |
| pose_url        | String | ''           | The URL of the pose model.                              |
| pose_data       | Object | null         | The object for the pose model.                          |
| vrm_name        | String | 'vrm'        | The name of the VRM model.                              |
| vrm_url         | String | ''           | The URL of the VRM model.                               |
| vrm_data        | Object | null         | The object for the VRM model.                           |
| vrma_name       | String | ''           | The name of the VRMA model.                             |
| vrma_url        | String | null         | The URL of the VRMA model.                              |
| vrma_data       | Object | null         | The object for the VRMA model.                          |

### Events (Emits)

| Event      | Description                                       | Payload                              |
| :--------- | :------------------------------------------------ | :----------------------------------- |
| loading    | Occurs while the VRoid model is loading.          | VRoid model name                     |
| loaded     | Occurs when the VRoid model has finished loading. | VRoid model name, VRMModel instance  |

## GltfControl

### Props

| ID              | Type   | default      | Description                                                    |
| :-------------- | :----- | :----------- | :------------------------------------------------------------- |
| name            | String | ''           | The name of the GLTF model.                                    |
| url             | String | ''           | The URL of the GLTF model.                                     |
| data            | Object | null         | The object for the GLTF model.                                 |
| scale           | Object | null         | The object for scale. {x: 1, y: 1, z: 1}                       |
| position        | Object | null         | The object for position. {x: 0, y: 0, z: 0}                    |
| rotaion         | Object | null         | The object for rotaion. {x: 0, y: 0, z: 0}                     |
| wrap            | Object | null         | The object for warp. {s: 'CLAMP_TO_EDGE', t: 'CLAMP_TO_EDGE'}  |
| repeat          | Object | null         | The object for repeat. {u: 1, v: 1}                            |

### Events (Emits)

| Event      | Description                                       | Payload                              |
| :--------- | :------------------------------------------------ | :----------------------------------- |
| loading    | Occurs while the GLTF model is loading.           | GLTF model name                      |
| loaded     | Occurs when the GLTF model has finished loading.  | GLTF model name, GltfModel instance  |
| error      | When an error occurs in GLTF model.               | error message                        |

## AmbientLightControl

### Props

| ID              | Type           | default      | Description                                |
| :-------------- | :------------- | :----------- | :----------------------------------------- |
| name            | String         | ''           | The name of the model.                     |
| color           | String, Number | null         | The color of the model for THREE.Color().  |
| intensity       | Number         | null         | The intensity of the model.                |

### Events (Emits)

| Event      | Description                                       | Payload                          |
| :--------- | :------------------------------------------------ | :------------------------------- |
| loading    | Occurs while the model is loading.                | model name                       |
| loaded     | Occurs when the GLTF model has finished loading.  | model name, LightModel instance  |

## DirectionalLightControl

### Props

| ID              | Type           | default      | Description                                                 |
| :-------------- | :------------- | :----------- | :---------------------------------------------------------- |
| name            | String         | ''           | The name of the model.                                      |
| color           | String, Number | null         | The color of the model for THREE.Color().                   |
| intensity       | Number         | null         | The intensity of the model.                                 |
| position        | Object         | null         | The position object(like {x: 0, y: 0, Z: 0}) of the model.  |
| target          | Object         | null         | The target object(like {x: 0, y: 0, Z: 0}) of the model.    |

### Events (Emits)

| Event      | Description                                       | Payload                          |
| :--------- | :------------------------------------------------ | :------------------------------- |
| loading    | Occurs while the model is loading.                | model name                       |
| loaded     | Occurs when the GLTF model has finished loading.  | model name, LightModel instance  |

## PointLightControl

### Props

| ID              | Type           | default      | Description                                                 |
| :-------------- | :------------- | :----------- | :---------------------------------------------------------- |
| name            | String         | ''           | The name of the model.                                      |
| color           | String, Number | null         | The color of the model for THREE.Color().                   |
| intensity       | Number         | null         | The intensity of the model.                                 |
| position        | Object         | null         | The position object(like {x: 0, y: 0, Z: 0}) of the model.  |
| distance        | Number         | null         | The distance of the model.                                  |
| decay           | Number         | null         | The decay of the model.                                     |

### Events (Emits)

| Event      | Description                                       | Payload                          |
| :--------- | :------------------------------------------------ | :------------------------------- |
| loading    | Occurs while the model is loading.                | model name                       |
| loaded     | Occurs when the GLTF model has finished loading.  | model name, LightModel instance  |

## SpotLightControl

### Props

| ID              | Type           | default      | Description                                                 |
| :-------------- | :------------- | :----------- | :---------------------------------------------------------- |
| name            | String         | ''           | The name of the model.                                      |
| color           | String, Number | null         | The color of the model for THREE.Color().                   |
| intensity       | Number         | null         | The intensity of the model.                                 |
| position        | Object         | null         | The position object(like {x: 0, y: 0, Z: 0}) of the model.  |
| distance        | Number         | null         | The distance of the model.                                  |
| angle           | Number         | null         | The angle of the model.                                     |
| penumbra        | Number         | null         | The penumbra of the model.                                  |
| decay           | Number         | null         | The decay of the model.                                     |

### Events (Emits)

| Event      | Description                                       | Payload                          |
| :--------- | :------------------------------------------------ | :------------------------------- |
| loading    | Occurs while the model is loading.                | model name                       |
| loaded     | Occurs when the GLTF model has finished loading.  | model name, LightModel instance  |


## License

This project is licensed under the MIT License. For more details, please refer to the LICENSE file located at the root of the project.
