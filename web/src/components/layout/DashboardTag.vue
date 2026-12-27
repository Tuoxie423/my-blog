<template>
  <div class="dashboard-tag">
    <div class="open-tags">
      <div ref="tagRow" class="tag-row">
        <el-tag
            v-for="tag in store.state.tags"
            :closable="tag.name!=='home'"
            :key="tag.name"
            :effect="route.name === tag.name?'light':'plain'"
            type="info"
            :class="{ 'is-current': route.name === tag.name }"
            @close="handleClose(tag.name)"
            @click="router.push({name: tag.name})"
        >
          {{ tag.title }}
        </el-tag>
      </div>
    </div>
    <el-button size="small" @click="closeAllTags">
      关闭全部
    </el-button>
  </div>
</template>

<script lang="ts" setup>
import {useTagStore} from "@/stores/tag";
import {useRoute, useRouter} from "vue-router";
import {onMounted, onUnmounted, ref, watch} from "vue";

const route = useRoute()
const store = useTagStore()
const router = useRouter()

const tagRow = ref<HTMLElement>()
const showCurrentTag = () => {
  tagRow.value?.querySelector('.is-current')?.scrollIntoView({block: 'nearest', inline: 'nearest'})
}
// 字体加载和侧栏展开都可能改变标签的可见范围。
const resizeObserver = new ResizeObserver(showCurrentTag)
onMounted(() => {
  const row = tagRow.value
  if (!row?.parentElement) return
  resizeObserver.observe(row)
  resizeObserver.observe(row.parentElement)
})
onUnmounted(() => resizeObserver.disconnect())
watch(() => route.name, showCurrentTag, {flush: 'post'})

const handleClose = (tagName: string) => {
  const tags = store.state.tags
  const index = tags.findIndex(tag => tag.name === tagName)
  if (index < 0) return

  tags.splice(index, 1)
  if (route.name === tagName) {
    router.push({name: tags[index - 1]?.name ?? 'home'})
  }
}

const closeAllTags = () => {
  store.reset()
  router.push({name: 'home'})
}
</script>

<style scoped lang="scss">
.dashboard-tag {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-top: 5px;
  margin-bottom: 5px;

  .open-tags {
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: thin;
  }

  .tag-row {
    display: flex;
    width: max-content;
  }

  .el-tag {
    flex-shrink: 0;
    font-size: clamp(13px, 1.5vw, 16px);
    margin-right: 5px;
    border-radius: 0;
    font-family: var(--mono);
    border-color: var(--rule);
    background: transparent;
    color: var(--muted);
  }

  .el-tag.is-current {
    --el-tag-bg-color: var(--red);
    --el-tag-border-color: var(--red);
    --el-tag-text-color: #fff;
    background-color: var(--red);
    border-color: var(--red);
    color: #fff;
    font-weight: 700;
  }

  .el-button {
    flex-shrink: 0;
    font-size: clamp(13px, 1.5vw, 16px);
    margin-left: auto;
  }

  .el-tag :deep(.el-tag__close) {
    color: var(--ink);
  }

  .el-tag.is-current :deep(.el-tag__close),
  .el-tag.is-current :deep(.el-tag__close:hover) {
    color: #fff;
  }
}
</style>
