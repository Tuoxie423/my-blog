<template>
  <el-card class="feedback">
    <el-row class="title">意见反馈</el-row>
    <el-input
        v-model="feedbackCreateFormData.content"
        type="textarea"
        :rows="3"
        maxlength="100"
        show-word-limit
        placeholder="请输入反馈建议"
    />
    <div class="actions">
      <span class="meta-label">tip：登录后可反馈</span>
      <el-button type="primary" @click="submitForm">提交</el-button>
    </div>

    <div class="feedback-list">
      <div v-for="item in feedbackInfoList" :key="item.id" class="feedback-item">
        <p class="content">{{ item.content }}</p>
        <span class="time">{{ item.time }}</span>
        <p v-if="item.reply" class="reply">回复：{{ item.reply }}</p>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import {onUnmounted, reactive, shallowRef} from "vue";
import {feedbackCreate, type FeedbackCreateRequest, feedbackNew} from "@/api/feedback";

const feedbackCreateFormData = reactive<FeedbackCreateRequest>({content: ''})

interface FeedbackItem {
  id: number;
  content: string;
  reply: string;
  time: string;
}

const feedbackInfoList = shallowRef<FeedbackItem[]>([])
let revision = 0
let sending = false
onUnmounted(() => { revision++ })

const getFeedbackNew = async () => {
  const version = ++revision
  const res = await feedbackNew().catch(() => null)
  if (version === revision && res?.code === 0) {
    feedbackInfoList.value = (res.data ?? []).map(({id, content, reply, created_at}) => ({
      id, content, reply, time: new Date(created_at).toLocaleString(),
    }))
  }
}

getFeedbackNew()

const submitForm = async () => {
  if (sending) return
  if (!feedbackCreateFormData.content.trim()) {
    ElMessage.warning('请输入反馈内容')
    return
  }
  const version = revision
  sending = true
  const res = await feedbackCreate(feedbackCreateFormData).catch(() => null)
  sending = false
  if (version === revision && res?.code === 0) {
    ElMessage.success(res.msg)
    feedbackCreateFormData.content = ''
    getFeedbackNew()
  }
}
</script>

<style scoped lang="scss">
.feedback {
  margin-top: 20px;

  .title {
    font-size: 24px;
    margin-bottom: 20px;
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 12px;
  }

  .feedback-list {
    border-top: 1px solid var(--line-strong);
    margin-top: 24px;
    padding-top: 24px;
    display: flex;
    flex-direction: column;

    .feedback-item {
      padding: 14px 0;
      border-bottom: 1px solid var(--line);

      &:last-child {
        border-bottom: none;
      }

      .content {
        font-family: var(--sans);
        font-size: 14px;
        color: var(--ink);
        margin: 0 0 8px;
      }

      .time {
        font-family: var(--font-mono);
        font-size: 12px;
        color: var(--ink-3);
      }

      .reply {
        font-family: var(--sans);
        font-size: 14px;
        font-weight: 600;
        color: var(--ink-2);
        border-left: 3px solid var(--accent);
        padding-left: 12px;
        margin: 8px 0 0;
      }
    }
  }
}
</style>
