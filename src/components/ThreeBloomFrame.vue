<script setup>
import { getCurrentInstance, onMounted, onUnmounted, ref,
         useTemplateRef, watch } from 'vue'

import * as THREE from 'three'
import WebGL from 'three/examples/jsm/capabilities/WebGL.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { SavePass } from 'three/addons/postprocessing/SavePass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

import { VRMExpressionPresetName } from '@pixiv/three-vrm'
import { VRMHumanBoneName } from '@pixiv/three-vrm'
import { VRMUtils } from '@pixiv/three-vrm'

import { disposeObject } from '@/components/ThreeFrame.js'

const emit = defineEmits(['initialized', 'animate', 'disposed'])

const props = defineProps({
  animation: {
    type: Boolean,
    default: false
  },
  clearAlpha: {
    type: [String, Number],
    default: 1.0
  },
  clearColor: {
    type: String,
    default: '#7fbfff',
  },
  useOrbitControls: {
    type: Boolean,
    default: false
  },
  useGridHelper: {
    type: Boolean,
    default: false
  },
  useAxesHelper: {
    type: Boolean,
    default: false
  },
  useDefaultLight: {
    type: Boolean,
    default: false
  },
  bloomStrength: {
    type: Number,
    default: 1.0
  },
  bloomRadius: {
    type: Number,
    default: 0.4
  },
  bloomThreshold: {
    type: Number,
    default: 0.85
  },
})

const dom_id = 'dom' + getCurrentInstance().uid
const mydom = useTemplateRef(dom_id)
const initializedFrame = ref(false)

let animationTimer = null
let animationFrameId = null
let scene = null
let camera = null
let renderer = null
let controls = null

let observer = null

let bloomComposer = null
let finalComposer = null
let mixPass = null
let bloomPass = null

let maskMaterial = null  // material for mask
let bloomLayer = null    // layer for bloom

const animate = (timestamp) => {
  if (animationTimer == null) {
    animationTimer = new THREE.Timer()
  }
  if (animationTimer != null) {
    animationTimer.update(timestamp)
  }
  const deltaTime = animationTimer.getDelta()
  const context = {
    GLTFLoader,
    THREE,
    VRMExpressionPresetName,
    VRMHumanBoneName,
    VRMUtils,
    camera,
    controls,
    deltaTime,
    renderer,
    scene,
  }
  emit('animate', context)

  if (animationFrameId != null) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  if (props.animation) {
    animationFrameId = requestAnimationFrame(animate)
  }

  const saved = new Map()
  const background = scene.background
  const fog = scene.fog
  try {
    scene.background = new THREE.Color(0x000000)
    scene.fog = null

    // 1. Prepare scene for bloom (turn non-bloomed objects black)
    scene.traverse((object) => {
      if (object.isMesh && bloomLayer.test(object.layers) === false) {
        saved.set(object, object.material)
        object.material = maskMaterial
      }
    })
    // 2. Render the bloom texture
    bloomComposer.render()
  } finally {
    // 3. Restore original materials
    for (const [object, material] of saved) {
      object.material = material
    }
    scene.background = background
    scene.fog = fog
  }

  mixPass.uniforms.bloomed.value = bloomComposer.readBuffer.texture

  // 4. Render the final blended scene
  finalComposer.render()
}

const begin_animation = () => {
  if (animationFrameId != null) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
  animationFrameId = requestAnimationFrame(animate)
}

const end_animation = () => {
  if (animationFrameId != null) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
}

watch(() => props.animation, (value) => {
  if (value == true) {
    begin_animation()
  } else {
    end_animation()
  }
})

watch(() => props.clearAlpha, (value) => {
  if (renderer) {
    renderer.setClearAlpha(parseFloat(value))
  }
})

watch(() => props.clearColor, (value) => {
  if (renderer) {
    const color = new THREE.Color(value)
    const alpha = renderer.getClearAlpha()
    renderer.setClearColor(color, alpha)
  }
})

watch(() => props.bloomStrength, (value) => {
  if (bloomPass) {
    bloomPass.strength = value
  }
})

watch(() => props.bloomRadius, (value) => {
  if (bloomPass) {
    bloomPass.radius = value
  }
})

watch(() => props.bloomThreshold, (value) => {
  if (bloomPass) {
    bloomPass.threshold = value
  }
})



const init = () => {
  // get render area
  const el = mydom.value
  const el_width = el.clientWidth
  const el_height = el.clientHeight

  // create renderer
  const renderer_option = {
    antialias: true,
    alpha: false
  }
  THREE.ColorManagement.enabled = false

  renderer = new THREE.WebGLRenderer(renderer_option)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.setSize(el_width, el_height)
  renderer.setClearColor(props.clearColor, props.clearAlpha)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  el.appendChild(renderer.domElement)

  // create scene
  scene = new THREE.Scene()

  // create camera
  camera = new THREE.PerspectiveCamera(45,
                                       el_width / el_height,
                                       0.1,
                                       1000)
  camera.position.set(0, 1.25, 1.0)

  if (props.useOrbitControls) {
    // Add OrbitControls
    controls = new OrbitControls(camera, el)
    controls.screenSpacePanning = true
    controls.target.set(0.0, 1.25, 0.0)
    controls.update()
  }

  if (props.useGridHelper) {
    // Add gridhelper
    const gridHelper = new THREE.GridHelper(10, 10)
    scene.add(gridHelper)
    gridHelper.visible = true
  }

  if (props.useAxesHelper) {
    // Add axeshelper
    const axesHelper = new THREE.AxesHelper( 5 )
    scene.add( axesHelper )
  }

  if (props.useDefaultLight) {
    // Add directionallight
    const light = new THREE.DirectionalLight(0xffffff)
    light.intensity = 3
    light.position.set(1, 1, 1).normalize()
    scene.add(light)

    // Add ambientlight
    const ambient = new THREE.AmbientLight(0x404040)
    scene.add(ambient)
  }

  maskMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 })
  bloomLayer = new THREE.Layers()
  bloomLayer.set(1)  // BLOOM_SCENE

  // 1. Basic Render Pass
  const renderPass = new RenderPass(scene, camera)
  const beforeBloom = new SavePass()

  // 2. Bloom Composer (renders the glow)
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(el_width, el_height),
    props.bloomStrength,  // Strength
    props.bloomRadius,    // Radius
    props.bloomThreshold  // Threshold
  )

  bloomComposer = new EffectComposer(renderer)
  bloomComposer.renderToScreen = false
  bloomComposer.addPass(renderPass)
  bloomComposer.addPass(beforeBloom)
  bloomComposer.addPass(bloomPass)

  mixPass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      bloomed: { value: null },
      beforeBloom: { value: null },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D bloomed;
      uniform sampler2D beforeBloom;
      varying vec2 vUv;
      void main() {
        vec4 base = texture2D(tDiffuse, vUv);
        vec3 glow = max(texture2D(bloomed, vUv).rgb
          - texture2D(beforeBloom, vUv).rgb, vec3(0.0));
        gl_FragColor = vec4(base.rgb + glow, base.a);
      }
    `
  });
  mixPass.uniforms.beforeBloom.value = beforeBloom.renderTarget.texture

  // 3. Final Composer (renders everything together)
  finalComposer = new EffectComposer(renderer)
  finalComposer.addPass(renderPass)
  finalComposer.addPass(mixPass)
  finalComposer.addPass(new OutputPass())

  const context = {
    GLTFLoader,
    THREE,
    VRMExpressionPresetName,
    VRMHumanBoneName,
    VRMUtils,
    camera,
    controls,
    renderer,
    scene,
  }
  emit('initialized', context)
  initializedFrame.value = true
}

const dispose = () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
    animationTimer = null
  }
  if (bloomComposer) {
    for (const pass of bloomComposer.passes) {
      pass.dispose()
    }
    bloomComposer.dispose()
    bloomComposer = null
  }
  if (finalComposer) {
    for (const pass of finalComposer.passes) {
      pass.dispose()
    }
    finalComposer.dispose()
    finalComposer = null
  }
  if (maskMaterial) {
    maskMaterial.dispose()
    maskMaterial = null
  }
  if (bloomLayer) {
    bloomLayer = null
  }
  if (controls) {
    controls.dispose()
    controls = null
  }
  if (scene) {
    disposeObject(scene)
    scene.clear()
    scene = null
  }
  if (renderer) {
    renderer.dispose()
    renderer = null
  }
  if (camera) {
    camera = null
  }
  emit('disposed')
  initializedFrame.value = false
}

onMounted(async () => {
  if (!WebGL.isWebGL2Available()) {
    const warning = WebGL.getWebGL2ErrorMessage()
    console.error(warning)
    return
  }

  init()

  observer = new ResizeObserver((entries) => {
    const entry = entries[0]
    const el_width = entry.contentRect.width
    const el_height = entry.contentRect.height

    if (bloomComposer) {
      bloomComposer.setPixelRatio(window.devicePixelRatio)
      bloomComposer.setSize(el_width, el_height)
    }

    if (finalComposer) {
      finalComposer.setPixelRatio(window.devicePixelRatio)
      finalComposer.setSize(el_width, el_height)
    }

    if (camera) {
      // Set aspect rate
      camera.aspect = el_width / el_height
      camera.updateProjectionMatrix()
    }
  })
  // watch resize
  observer.observe(mydom.value)
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }

  dispose()
})
</script>

<template>
<div
  :ref="dom_id"
  style="display: block; width: 100%; height: 100%;">
  <template v-if="initializedFrame">
    <slot></slot>
  </template>
</div>
</template>

<style scoped>
</style>
