<template>
  <div class="comment-list dashboard-list">
    <div class="title">
      <el-row>评论列表</el-row>
      <div class="list-actions" role="group">

        <el-button type="danger" icon="Delete" @click="confirmDelete()">
          批量删除
        </el-button>
      </div>
    </div>

    <div class="comment-list-request list-filters">
      <el-form :inline="true" :model="filters">
        <el-form-item label="文章id">
          <el-input v-model="filters.article_id" placeholder="请输入文章id" clearable/>
        </el-form-item>
        <el-form-item label="用户uuid">
          <el-input v-model="filters.user_uuid" placeholder="请输入用户uuid" clearable/>
        </el-form-item>
        <el-form-item label="评论内容">
          <el-input v-model="filters.content" placeholder="请输入评论内容" clearable/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="search">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table
        :cell-style="tableFieldStyle"
        ref="multipleCommentTableRef"
        row-key="id"
        :data="rows"
    >
      <el-table-column type="selection" width="48"/>
      <el-table-column label="文章 ID" min-width="134" class-name="full-field">
        <template #default="scope:{ row: Comment }">
          <el-link :href="'/article/'+scope.row.article_id">{{ scope.row.article_id }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="用户" width="80">
        <template #default="scope:{ row: Comment }">
          <user-card-popover :row="scope.row"/>
        </template>
      </el-table-column>
      <el-table-column label="内容" min-width="300" class-name="full-field">
        <template #default="scope:{ row: Comment }">
          <MdPreview :id="'comment-preview-' + scope.row.id" class="content" :modelValue="scope.row.content"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" class-name="full-field">
        <template #default="scope:{ row: Comment }">
          <el-button
              type="danger"
              @click="confirmDelete(scope.row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
        v-model="commentDeleteVisible"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        删除评论
      </template>
      您已选中 [{{ idsToDelete.length }}] 项资源，删除后将无法恢复，是否确认删除？
      <template #footer>
        <el-button type="primary" @click="handleDelete">
          确定
        </el-button>
        <el-button @click="commentDeleteVisible = false">取消</el-button>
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
import {type Comment, commentDelete, commentList} from "@/api/comment";
import {ElMessage} from "element-plus";
import UserCardPopover from "@/components/common/UserCardPopover.vue";
import {MdPreview} from "@/utils/markdown";

const multipleCommentTableRef = ref<{getSelectionRows: () => Comment[]}>()
const {filters, search, rows, total, page, pageSize, pageSizes, changePage, changePageSize, reload} = useDashboardList(
    get => ({article_id: get('article_id'), user_uuid: get('user_uuid'), content: get('content')}),
    commentList,
)

const commentDeleteVisible = ref(false)
const idsToDelete = shallowRef<number[]>([])

const confirmDelete = (id?: number) => {
  idsToDelete.value = id === undefined
      ? multipleCommentTableRef.value?.getSelectionRows().map(row => row.id) ?? []
      : [id]
  commentDeleteVisible.value = true
}

const handleDelete = async () => {
  const ids = idsToDelete.value
  if (!ids.length) {
    commentDeleteVisible.value = false
    return
  }
  const res = await commentDelete({ids})
  commentDeleteVisible.value = false
  if (res.code === 0) {
    ElMessage.success(res.msg)
    // 可能同时删除子评论，服务端重新计算总数及当前页。
    await reload()
  }
}
</script>
