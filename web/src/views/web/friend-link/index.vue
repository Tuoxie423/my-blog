<template>
  <div class="tags-page">
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <div class="header page-heading rise">
            <p class="meta-label heading-label">All Tags</p>
            <h1 class="title">文章标签</h1>
            <p class="sub">共 {{ tags.length }} 个标签 · 字号越大代表文章越多</p>
          </div>

          <div class="cloud">
            <span
                v-for="tag in tags"
                :key="tag.tag"
                class="tag"
                :style="{'--tag-size': getFontSize(tag.number)}"
                :title="tag.number + ' 篇文章'"
                @click="handleTagClick(tag.tag)"
            >{{ tag.tag }}</span>
          </div>
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {computed} from "vue";
import {useArticleTags} from "@/components/pages/useArticleTags";

const {tags, handleTagClick} = useArticleTags()

const MIN_SIZE = 14
const MAX_SIZE = 60

const countRange = computed(() => {
  let min = tags.value[0]?.number ?? 0
  let max = min
  for (const {number} of tags.value) {
    min = Math.min(min, number)
    max = Math.max(max, number)
  }
  return {min, max}
})

const getFontSize = (number: number): string => {
  const {min, max} = countRange.value
  if (max === min) return `${Math.round((MIN_SIZE + MAX_SIZE) / 2)}px`
  const ratio = (number - min) / (max - min)
  return `${Math.round(MIN_SIZE + ratio * (MAX_SIZE - MIN_SIZE))}px`
}
</script>

<style scoped lang="scss">
.tags-page {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;

    .container {
      max-width: 1200px;
      width: 100%;

      .el-main {
        .cloud {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 8px 22px;
          padding: 8px 0;

          .tag {
            max-width: 100%;
            overflow-wrap: anywhere;
            font-family: var(--font-serif);
            font-size: min(var(--tag-size), 10vw);
            font-weight: 700;
            line-height: 1.25;
            color: var(--red);
            cursor: pointer;
            padding: 2px;
            transition: color 0.2s ease;

            &:hover {
              color: var(--hot);
            }
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .tags-page .main-content .container .el-main {
    padding-inline: 16px;
  }
}
</style>
