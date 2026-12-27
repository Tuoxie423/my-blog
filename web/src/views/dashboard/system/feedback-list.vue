<template>
  <div class="feedback-list dashboard-list">
    <div class="title">
      <el-row>反馈列表</el-row>
      <div class="list-actions" role="group">
        <el-button type="danger" icon="Delete" @click="confirmDelete()">
          批量删除
        </el-button>
      </div>
    </div>

    <el-table
        :cell-style="tableFieldStyle"
        ref="multipleFeedbackTableRef"
        row-key="id"
        :data="rows"
    >
      <el-table-column type="selection" width="48"/>
      <el-table-column label="用户" width="76">
        <template #default="scope:{ row: Feedback }">
          <user-card-popover :row="scope.row"/>
        </template>
      </el-table-column>
      <el-table-column label="时间" width="128">
        <template #default="scope:{ row: Feedback }">
          {{ getTime(scope.row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column prop="content" label="内容" min-width="220" class-name="full-field"/>
      <el-table-column prop="reply" label="回复" min-width="220" class-name="full-field"/>
      <el-table-column label="操作" width="172" class-name="full-field">
        <template #default="scope:{ row: Feedback }">
          <el-button
              v-if="scope.row.reply===''"
              type="primary"
              @click="replyId = scope.row.id; feedbackReplyVisible = true"
          >
            回复
          </el-button>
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
        v-model="feedbackReplyVisible"
        class="form-dialog"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        回复反馈
      </template>
      <feedback-reply-form :key="replyId" :id="replyId" @saved="handleReply" @cancel="feedbackReplyVisible = false"/>
    </el-dialog>

    <el-dialog
        v-model="feedbackDeleteVisible"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        删除反馈
      </template>
      您已选中 [{{ idsToDelete.length }}] 项资源，删除后将无法恢复，是否确认删除？
      <template #footer>
        <el-button type="primary" @click="handleDelete">
          确定
        </el-button>
        <el-button @click="feedbackDeleteVisible = false">取消</el-button>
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
import {ElMessage} from "element-plus";
import {type Feedback, feedbackDelete, type FeedbackReplyRequest, feedbackList} from "@/api/feedback";
import FeedbackReplyForm from "@/components/forms/FeedbackReplyForm.vue";
import UserCardPopover from "@/components/common/UserCardPopover.vue";

const multipleFeedbackTableRef = ref<{getSelectionRows: () => Feedback[]}>()
const {rows, total, page, pageSize, pageSizes, changePage, changePageSize, reload} = useDashboardList(
    () => ({}),
    feedbackList,
)

const replyId = ref(0)
const feedbackReplyVisible = ref(false)
const handleReply = ({id, reply}: FeedbackReplyRequest) => {
  rows.value = rows.value.map(row => row.id === id ? {...row, reply} : row)
  if (replyId.value === id) feedbackReplyVisible.value = false
}

const feedbackDeleteVisible = ref(false)
const idsToDelete = shallowRef<number[]>([])

const confirmDelete = (id?: number) => {
  idsToDelete.value = id === undefined
      ? multipleFeedbackTableRef.value?.getSelectionRows().map(row => row.id) ?? []
      : [id]
  feedbackDeleteVisible.value = true
}

const handleDelete = async () => {
  const ids = idsToDelete.value
  if (!ids.length) {
    feedbackDeleteVisible.value = false
    return
  }
  const res = await feedbackDelete({ids})
  feedbackDeleteVisible.value = false
  if (res.code === 0) {
    ElMessage.success(res.msg)
    await reload()
  }
}

const getTime = (date: Date): string => {
  const time = new Date(date)
  return time.toLocaleString()
}
</script>
