<template>
  <div class="article-list">
    <h2 v-if="showTitle" class="title heading">
      文章列表<span v-if="total > 0" class="count">共 {{ total }} 篇</span>
    </h2>

    <ol v-if="articles?.length" class="entries">
      <li v-for="(article, index) in articles" :key="article._id">
        <span class="ordinal" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <router-link class="description" :to="{name: 'article', params: {id: article._id}}" target="_blank" rel="noopener">
          <h3 class="title">{{ article._source.title }}</h3>
          <p v-if="article._source.abstract" class="abstract">{{ article._source.abstract }}</p>
          <div class="footer">
            <div v-if="article._source.tags?.length" class="tags">
              <el-tag v-for="tag in article._source.tags" :key="tag">{{ tag }}</el-tag>
            </div>
            <div class="status">
              <time>{{ article._source.created_at }}</time>
              <span class="likes"><el-icon><Star/></el-icon>{{ article._source.likes }}</span>
            </div>
          </div>
        </router-link>
      </li>
    </ol>
    <p v-else-if="articles" class="empty">暂无数据</p>

    <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 30, 50, 100]"
        :pager-count="5"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
    />
  </div>
</template>

<script setup lang="ts">
import type {Hit} from "@/api/common";
import {type Article, articleSearch, type ArticleSearchRequest} from "@/api/article";
import {ref, shallowRef, watch} from "vue";

const props = defineProps<{
  showTitle?: boolean
  filters?: Pick<ArticleSearchRequest, 'query' | 'tag'>
}>()

const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const articles = shallowRef<Hit<Article>[]>()

watch(() => props.filters, () => {
  page.value = 1
})

// 等分页组件校正页码后只发一次请求，快速切换时只采纳最新结果。
watch([() => props.filters, page, pageSize], async ([filters, current, size], _, onCleanup) => {
  let active = true
  onCleanup(() => { active = false })
  const res = await articleSearch({
    query: filters?.query ?? '',
    tag: filters?.tag ?? '',
    page: current,
    page_size: size,
  }).catch(() => null)
  if (active && res?.code === 0) {
    articles.value = res.data.list ?? []
    total.value = res.data.total
  }
}, {immediate: true, flush: 'post'})
</script>

<style scoped lang="scss">
.article-list {
  container-type: inline-size;
}

.heading {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 14px;
  font-size: 24px;
  margin: 0 0 20px;
}

.count, .ordinal, .status {
  font: 400 13px/1.6 var(--font-mono);
  color: var(--ink-3);
}

.entries {
  list-style: none;
  margin: 0;
  padding: 0;

  li {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr);
    gap: 16px;
    align-items: center;
    padding: 16px 12px;
    border-bottom: 1px solid var(--rule);

    &:hover {
      background: var(--hover-tint);
    }
  }
}

.ordinal {
  font-size: 14px;
}

.description {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 120px;
  color: var(--ink-2);
  text-decoration: none;
  overflow-wrap: anywhere;

  .title {
    font-size: 24px;
    line-height: 1.4;
    color: inherit;
    margin: 0;
    transition: color 0.2s ease;
  }

  &:hover .title {
    color: var(--accent);
  }

  .abstract {
    margin: 0;
    font-size: 16px;
    line-height: 1.65;
  }
}

.footer, .tags, .status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
}

.footer {
  margin-top: auto;
  padding-top: 4px;
}

.tags .el-tag {
  max-width: 100%;
  min-height: 24px;
  height: auto;
  white-space: normal;
  line-height: 1.5;
}

.status {
  margin-left: auto;

  .likes {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .el-icon {
    color: var(--red);
  }
}

.empty {
  color: var(--muted);
  text-align: center;
}

@container (max-width: 520px) {
  .entries li {
    grid-template-columns: minmax(0, 1fr);
    padding-inline: 0;
  }

  .ordinal {
    display: none;
  }

  .description .title {
    font-size: 21px;
  }

  .footer {
    flex-direction: column;
    align-items: flex-start;
  }

  .status {
    margin-left: 0;
  }
}

</style>
