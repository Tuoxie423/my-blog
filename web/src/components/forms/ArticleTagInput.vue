<template>
  <el-tag v-for="(tag, index) in tags"
          :key="index"
          :closable="!disabled"
          size="large"
          @close="remove(index)">
    {{ tag }}
  </el-tag>
  <el-input
      v-if="inputVisible"
      ref="input"
      v-model="value"
      style="width: 80px"
      @keyup.enter="confirm"
      @blur="confirm"
  />
  <el-button v-else @click="showInput">+ 新建标签</el-button>
</template>

<script setup lang="ts">
import {nextTick, ref} from 'vue'
import type {InputInstance} from 'element-plus'

defineProps<{disabled?: boolean}>()
const tags = defineModel<string[]>({required: true})
const input = ref<InputInstance>()
const value = ref('')
const inputVisible = ref(false)

function remove(index: number) {
  tags.value = tags.value.filter((_, i) => i !== index)
}

function showInput() {
  inputVisible.value = true
  nextTick(() => input.value?.focus())
}

function confirm() {
  if (value.value) tags.value = [...tags.value, value.value]
  inputVisible.value = false
  value.value = ''
}
</script>
