<script setup>
import { onMounted, watch } from 'vue'

import * as THREE from 'three'

import { LightModel } from '@/components/LightModel.js'

const emits = defineEmits(['loading', 'loaded', 'error'])

const props = defineProps({
  name: {
    type: String,
    default: null
  },
  color: {
    type: [String, Number, null],
    default: null
  },
  intensity: {
    type: [Number, null],
    default: null
  },
  position: {
    type: [Object, null],
    default: null
  },
  distance: {
    type: [Number, null],
    default: null
  },
  decay: {
    type: [Number, null],
    default: null
  },
})

let lightModel = null
lightModel = new LightModel()

onMounted(() => {
  emits('loading', props.name)
  if (!lightModel.getModel()) {
    const model = new THREE.PointLight()
    lightModel.setModel(model)
  }
  const model = lightModel.getModel()
  if (props.color) {
    const color = new THREE.Color(props.color)
    lightModel.setColor(color)
  }
  lightModel.setIntensity(props.intensity)
  lightModel.setPosition(props.position)
  if (props.distance) {
    model.distance = props.distance
  }
  if (props.decay) {
    model.decay = props.decay
  }
  emits('loaded', props.name, lightModel)
})

watch(() => props.color, () => {
  const color = new THREE.Color(props.color)
  lightModel.setColor(color)
})

watch(() => props.intensity, () => {
  lightModel.setIntensity(props.intensity)
})

watch(() => props.position, () => {
  lightModel.setPosition(props.position)
})

watch(() => props.distance, () => {
  const model = lightModel.getModel()
  model.distance = props.distance
})

watch(() => props.decay, () => {
  const model = lightModel.getModel()
  model.decay = props.decay
})
</script>

<template>
<div/>
</template>

<style scoped>
</style>
