<template>
  <div class="breadcrumb">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item v-for="item in route.matched" :key="item.path"
                          :to="item.components ? {path: item.path} : undefined">
        {{ item.meta.title }}
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import {useRoute} from "vue-router";

const route = useRoute()
</script>

<style scoped lang="scss">
.breadcrumb {
  min-width: 0;
}
.el-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  font-size: clamp(13px, 1.7vw, 18px);
  line-height: 1.6;
  padding-block: 10px;

  :deep(.el-breadcrumb__item) {
    white-space: nowrap;
  }
  :deep(.el-breadcrumb__separator) {
    margin-inline: 6px;
  }
}
</style>
