<template>
  <div class="user-feedback dashboard-list">
    <el-row class="title">我的反馈</el-row>

    <el-table
        :cell-style="tableFieldStyle"
        :data="userFeedbackTableData"
    >
      <el-table-column label="时间" width="134">
        <template #default="scope:{ row: Feedback }">
          {{ getTime(scope.row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column prop="content" label="内容" min-width="220" class-name="full-field"/>
      <el-table-column prop="reply" label="回复" min-width="220" class-name="full-field"/>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import {tableFieldStyle} from "@/utils/tableLayout";
import {shallowRef} from "vue";
import {type Feedback, feedbackInfo} from "@/api/feedback";

const getTime = (date: Date): string => {
  const time = new Date(date)
  return time.toLocaleString()
}

const userFeedbackTableData = shallowRef<Feedback[]>([])
const getUserFeedbackTableData = async () => {
  const table = await feedbackInfo().catch(() => null)
  if (table?.code === 0) {
    userFeedbackTableData.value = table.data
  }
}
getUserFeedbackTableData()
</script>
