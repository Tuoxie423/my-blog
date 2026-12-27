<template>
  <div class="article">
    <web-navbar :noScroll="true"/>
    <el-container v-if="articleInfo" class="main-content">
      <div class="container">
        <header class="info rise">
          <h1 class="title">{{ articleInfo.title }}</h1>
          <div class="meta">
            <span v-if="articleInfo.category" class="category">{{ articleInfo.category }}</span>
            <span>发布 {{ articleInfo.created_at }}</span>
            <span>更新 {{ articleInfo.updated_at }}</span>
          </div>
          <div v-if="articleInfo.tags?.length" class="tags">
            <el-tag v-for="item in articleInfo.tags" :key="item" effect="plain">{{ item }}</el-tag>
          </div>
          <div v-if="articleInfo.abstract" class="abstract">{{ articleInfo.abstract }}</div>
        </header>

        <el-main>
          <MdPreview class="article-body" :id="mdID" :modelValue="articleInfo.content"/>
          <comment-section :article-id="articleID"/>
        </el-main>

        <el-aside>
          <div class="catalog">
            <el-row class="title">目录</el-row>
            <MdCatalog :editorId="mdID" :scrollElement="scrollElement" :offsetTop="100" :scrollElementOffsetTop="80"/>
          </div>
          <div class="status">
            <span class="views">
              <el-icon><component is="View"/></el-icon>浏览 {{ articleInfo.views }}
            </span>
            <button type="button" class="favorite" :aria-pressed="isLike" :disabled="pending"
                    :aria-busy="pending" @click="handleLike">
              <el-icon><component is="Star" :fill="isLike ? 'currentColor' : 'none'"/></el-icon>
              {{ favoriteLabel }} {{ articleInfo.likes }}
            </button>
          </div>
        </el-aside>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {useRoute} from "vue-router";
import {type Article, articleInfoByID, articleIsLike, articleLike} from "@/api/article";
import router from "@/router";
import {computed, ref, watch} from "vue";
import {MdPreview, MdCatalog} from '@/utils/markdown';
import WebNavbar from "@/components/layout/WebNavbar.vue";
import {useLayoutStore} from "@/stores/layout";
import {useUserStore} from "@/stores/user";
import CommentSection from "@/components/common/CommentSection.vue";

const mdID = "md-id"

const scrollElement = document.documentElement
const route = useRoute()
const userStore = useUserStore()
const layoutStore = useLayoutStore()
const articleID = computed(() => route.params.id as string)
const articleInfo = ref<Article>()

watch(articleID, async (id, _, onCleanup) => {
  articleInfo.value = undefined
  if (!id) return
  let active = true
  onCleanup(() => { active = false })
  const res = await articleInfoByID(id).catch(() => null)
  if (!active || !res) return
  if (res.code === 0) {
    articleInfo.value = res.data
  } else {
    await router.push({name: "404"})
  }
}, {immediate: true})

const viewerID = computed(() => userStore.isLoggedIn ? userStore.state.userInfo.id : null)
const isLike = ref<boolean>()
const pending = ref(false)
const favoriteLabel = computed(() => {
  if (isLike.value === undefined) return pending.value ? '查询中' : '重试查询'
  return isLike.value ? '已收藏' : '收藏'
})

// 切换账号或文章后，旧请求不能覆盖当前的收藏状态和数量。
let revision = 0
const loadFavorite = async () => {
  const version = revision
  pending.value = true
  isLike.value = undefined
  try {
    const res = await articleIsLike({article_id: articleID.value})
    if (version === revision && res.code === 0) isLike.value = res.data
  } catch {
    // 请求拦截器处理错误。状态未知时只允许重试查询。
  } finally {
    if (version === revision) pending.value = false
  }
}

watch([articleID, viewerID], ([id, viewer], _, onCleanup) => {
  onCleanup(() => { revision++ })
  pending.value = false
  isLike.value = false
  if (id && viewer !== null) void loadFavorite()
}, {immediate: true})

const handleLike = async () => {
  if (!userStore.isLoggedIn) {
    layoutStore.state.popoverVisible = true
    layoutStore.state.loginVisible = true
    return
  }
  if (pending.value || !articleInfo.value) return
  if (isLike.value === undefined) return loadFavorite()

  const version = revision
  pending.value = true
  try {
    const res = await articleLike({article_id: articleID.value})
    if (version !== revision || res.code !== 0) return
    isLike.value = !isLike.value
    articleInfo.value.likes = Math.max(0, articleInfo.value.likes + (isLike.value ? 1 : -1))
    ElMessage.success(res.msg)
  } catch {
    if (version === revision) isLike.value = undefined
  } finally {
    if (version === revision) pending.value = false
  }
}
</script>

<style scoped lang="scss">
.main-content {
  margin-top: 70px;
  justify-content: center;
}

.container {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 3fr);
  grid-template-areas: "info sidebar" "body sidebar";
  align-items: start;
  column-gap: 20px;
  max-width: 1400px;
  width: 100%;
  padding: 20px;
}

.info {
  grid-area: info;
  overflow-wrap: anywhere;
  border-bottom: 1px solid var(--line);
  padding-bottom: 28px;
  margin-bottom: 28px;

  .title {
    font-size: clamp(28px, 4vw, 44px);
    line-height: 1.25;
    margin: 0 0 20px;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 20px;
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--ink-3);
    margin-bottom: 16px;

    .category {
      color: var(--accent);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;

    .el-tag {
      max-width: 100%;
      height: auto;
      min-height: 24px;
      white-space: normal;
      line-height: 1.5;
    }
  }

  .abstract {
    font-family: var(--sans);
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -.015em;
    line-height: 1.6;
    color: var(--ink-2);
    border-left: 3px solid var(--accent);
    padding-left: 16px;
  }
}

.el-main {
  grid-area: body;
  min-width: 0;
  padding: 0;
}

.article-body {
  :deep(.md-editor-preview-wrapper) {
    padding-inline: 0;
  }

  :deep(.md-editor-preview) {
    word-break: normal;
    overflow-wrap: anywhere;
  }

  :deep(figure) {
    max-width: 100%;
  }

  :deep(table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
  }

  :deep(th), :deep(td) {
    min-width: 5em;
    overflow-wrap: normal;
  }
}

.el-aside {
  grid-area: sidebar;
  position: sticky;
  top: 90px;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: calc(100vh - 110px);
  max-height: calc(100dvh - 110px);
}

.catalog {
  height: 70vh;
  overflow: auto;
  padding: clamp(12px, 1.5vw, 20px);
  border: 1px solid var(--line);

  .title {
    font-size: 24px;
    margin-bottom: 10px;
  }

  :deep(.md-editor-catalog-link span) {
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.5;
  }
}

.status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0 16px;
  padding: 10px;
  border: 1px solid var(--line);
  border-top: 0;
  font: 14px var(--font-mono);
  color: var(--ink-2);
  overflow-wrap: anywhere;

  .views, .favorite {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
  }

  .favorite {
    cursor: pointer;
    padding: 0;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;

    &:disabled {
      cursor: wait;
    }

    &:hover, &[aria-pressed="true"] {
      color: var(--hot);
    }
  }

  .el-icon {
    flex-shrink: 0;
    font-size: 20px;
  }
}

@media (max-width: 768px), (max-height: 320px) {
  .container {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "info" "sidebar" "body";
    padding-inline: 16px;
  }

  .info {
    border: 0;
    padding: 0;
    margin: 0;
  }

  .el-aside {
    position: static;
    max-height: none;
  }

  .catalog {
    display: none;
  }

  .status {
    justify-content: space-between;
    padding-inline: 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    margin-bottom: 12px;
  }
}
</style>
