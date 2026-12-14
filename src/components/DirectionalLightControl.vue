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
  target: {
    type: [Object, null],
    default: null
  }
})

let lightModel = null
lightModel = new LightModel()

onMounted(() => {
  emits('loading', props.name)
  if (!lightModel.getModel()) {
    const model = new THREE.DirectionalLight()
    lightModel.setModel(model)
  }
  if (props.color) {
    const color = new THREE.Color(props.color)
    lightModel.setColor(color)
  }
  lightModel.setIntensity(props.intensity)
  lightModel.setPosition(props.position)
  lightModel.setTarget(props.target)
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

watch(() => props.target, () => {
  lightModel.setTarget(props.target)
})
</script>

<template>
<div/>
</template>

<style scoped>
</style>
