<template>
  <div class="search">
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <div class="search-box rise">
            <p class="meta-label heading-label">Search<span v-if="filters.tag" class="filter-tag">标签 · {{ filters.tag }}</span></p>
            <div class="input-row">
              <el-input
                  v-model="query"
                  size="large"
                  placeholder="输入关键词搜索文章"
                  prefix-icon="Search"
                  clearable
                  maxlength="50"
                  @keyup.enter="changeArticleSearchItem"
              />
              <el-button size="large" type="primary" @click="changeArticleSearchItem">搜索</el-button>
            </div>
          </div>

          <article-list :filters="filters"/>
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {ref} from "vue";
import {useRoute} from "vue-router";
import ArticleList from "@/components/pages/ArticleList.vue";

const route = useRoute()
const query = ref(String(route.query.query ?? ''))
const filters = ref({query: query.value, tag: String(route.query.tag ?? '')})

const changeArticleSearchItem = () => {
  filters.value = {query: query.value, tag: ''}
}
</script>

<style scoped lang="scss">
.search {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;

    .container {
      max-width: 900px;
      width: 100%;

      .el-main {
        .search-box {
          margin-bottom: 48px;
          padding-bottom: 32px;
          border-bottom: 1px solid var(--line-strong);

          .meta-label {
            overflow-wrap: anywhere;

            .filter-tag {
              margin-left: 14px;
              color: var(--hot);
              letter-spacing: normal;
              text-transform: none;
            }
          }

          .input-row {
            display: flex;
            gap: 12px;

            .el-input {
              flex: 1;
              min-width: 0;

              :deep(.el-input__wrapper) {
                height: 56px;
                padding: 1px 16px;
              }

              :deep(.el-input__inner) {
                font-size: 16px;
              }
            }

            .el-button {
              height: 56px;
              padding: 0 clamp(16px, 4vw, 36px);
              font-size: 16px;
            }
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .search .main-content .container .el-main {
    padding-inline: 16px;
  }
}
</style>
