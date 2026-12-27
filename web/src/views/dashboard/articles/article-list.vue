<template>
  <div class="article-list dashboard-list">
    <div class="title">
      <el-row>文章列表</el-row>
      <div class="list-actions" role="group">
        <el-button type="success" icon="Plus" @click="handleToPublishArticle">
          新建文章
        </el-button>

        <el-button type="danger" icon="Delete" @click="confirmBulkDelete">
          批量删除
        </el-button>
      </div>
    </div>

    <div class="list-filters">
      <el-form :inline="true" :model="filters">
        <el-form-item label="文章标题">
          <el-input v-model="filters.title" placeholder="请输入文章标题" clearable/>
        </el-form-item>
        <el-form-item label="文章简介">
          <el-input v-model="filters.abstract" placeholder="请输入文章简介" clearable/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="search">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table
        :cell-style="tableFieldStyle"
        ref="multipleArticleTableRef"
        :data="rows"
    >
      <el-table-column type="selection" width="48"/>
      <el-table-column prop="_source.title" label="标题" min-width="186" class-name="full-field"/>
      <el-table-column prop="_source.category" label="类别" width="70"/>
      <el-table-column label="标签" min-width="152" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          <div class="article-tags">
            <el-tag v-for="tag in scope.row._source.tags" :key="tag">{{ tag }}</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="简介" min-width="200" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          {{ scope.row._source.abstract }}
        </template>
      </el-table-column>
      <el-table-column prop="_source.created_at" label="发布时间" width="112"/>
      <el-table-column label="文章 ID" min-width="134" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          <el-link :href="'/article/'+scope.row._id">{{ scope.row._id }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="168" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          <el-button
              type="warning"
              @click="articleUpdateVisible=true;articleInfo=scope.row"
          >
            更新
          </el-button>
          <el-button
              type="danger"
              @click="confirmDelete([scope.row._id])"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
        v-model="articleUpdateVisible"
        class="form-dialog"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        更新文章
      </template>
      <article-update-form :article="articleInfo" @saved="handleArticleSaved" @close="articleUpdateVisible = false"/>
    </el-dialog>

    <el-dialog
        v-model="articleDeleteVisible"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        删除文章
      </template>
      您已选中 [{{ idsToDelete.length }}] 项资源，删除后将无法恢复，是否确认删除？
      <template #footer>
        <el-button type="primary" @click="handleDelete">
          确定
        </el-button>
        <el-button @click="articleDeleteVisible = false">取消</el-button>
      </template>
    </el-dialog>

    <el-pagination
        :pager-count="5"
        :current-page="page"
        :page-size="pageSize"
        :page-sizes="pageSizes"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="changePage"
        @size-change="changePageSize"
    />
  </div>
</template>

<script setup lang="ts">
import {tableFieldStyle} from "@/utils/tableLayout";
import {useDashboardList} from "@/utils/useDashboardList";
import {ref, shallowRef} from "vue";
import {
  type Article,
  articleDelete,
  articleList,
  type ArticleUpdateRequest
} from "@/api/article";
import {ElMessage} from "element-plus";
import {useRouter} from "vue-router";
import type {Hit} from "@/api/common";
import {useTagStore} from "@/stores/tag";
import ArticleUpdateForm from '@/components/forms/ArticleUpdateForm.vue';

const multipleArticleTableRef = ref<{getSelectionRows: () => Hit<Article>[]}>()
const {filters, search, rows, total, page, pageSize, pageSizes, changePage, changePageSize, reload} = useDashboardList(
    get => ({title: get('title'), abstract: get('abstract')}),
    articleList,
)

const router = useRouter()
const tagStore = useTagStore()

function handleToPublishArticle() {
  tagStore.add({title: '发布文章', name: 'article-publish'})
  router.push({name: 'article-publish'})
}

const articleUpdateVisible = ref(false)

let articleInfo: Hit<Article>

// 写入后搜索索引可能还未刷新，用已保存的字段更新列表，避免重新打开旧内容。
const handleArticleSaved = ({id, title, tags, abstract, content}: ArticleUpdateRequest) => {
  // 过滤中的标题和简介可能已不匹配，由后端重新计算命中项和总数。
  const {title: filterTitle, abstract: filterAbstract} = router.currentRoute.value.query
  if (filterTitle || filterAbstract) {
    void reload()
    return
  }
  rows.value = rows.value.map(row => row._id === id
      ? {...row, _source: {...row._source, title, tags: [...tags], abstract, content}}
      : row)
}

const articleDeleteVisible = ref(false)
const idsToDelete = shallowRef<string[]>([])

function confirmDelete(ids: string[]) {
  idsToDelete.value = ids
  articleDeleteVisible.value = true
}

function confirmBulkDelete() {
  confirmDelete(multipleArticleTableRef.value?.getSelectionRows().map(row => row._id) ?? [])
}

async function handleDelete() {
  const ids = idsToDelete.value
  if (ids.length === 0) {
    articleDeleteVisible.value = false
    return
  }
  const res = await articleDelete({ids})
  articleDeleteVisible.value = false
  if (res.code === 0) {
    ElMessage.success(res.msg)
    await reload()
  }
}
</script>
