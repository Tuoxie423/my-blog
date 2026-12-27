<template>
  <div class="murmur-list dashboard-list">
    <div class="title">
      <el-row>碎碎念管理</el-row>
    </div>

    <div class="murmur-create">
      <el-input
          v-model="content"
          type="textarea"
          :rows="3"
          maxlength="100"
          show-word-limit
          placeholder="写一条碎碎念..."
      />
      <div class="actions">
        <el-button type="primary" @click="handleCreate">发布</el-button>
      </div>
    </div>

    <el-table :cell-style="tableFieldStyle" :data="murmurs">
      <el-table-column prop="id" label="ID" width="68"/>
      <el-table-column prop="content" label="内容" min-width="240" class-name="full-field"/>
      <el-table-column prop="created_at" label="发布时间" width="136"/>
      <el-table-column label="操作" width="98" class-name="full-field">
        <template #default="scope:{ row: Murmur }">
          <el-button type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import {tableFieldStyle} from "@/utils/tableLayout";
import {murmurAll, murmurCreate, murmurDelete, type Murmur} from "@/api/murmur";
import {onScopeDispose, ref, shallowRef} from "vue";
import {ElMessage} from "element-plus";

const murmurs = shallowRef<Murmur[]>([])
const content = ref('')

// 发布后需要重新获取服务端生成的 ID。若同时删除，避免较早的列表响应把行加回。
let deletedWhileLoading: Set<number> | undefined
let disposed = false
onScopeDispose(() => {
  disposed = true
  deletedWhileLoading = undefined
})

async function getMurmurs() {
  if (disposed) return
  const removed = new Set<number>()
  deletedWhileLoading = removed
  try {
    const res = await murmurAll().catch(() => null)
    if (deletedWhileLoading === removed && res?.code === 0) {
      const list = res.data ?? []
      murmurs.value = removed.size ? list.filter(item => !removed.has(item.id)) : list
    }
  } finally {
    if (deletedWhileLoading === removed) deletedWhileLoading = undefined
  }
}

getMurmurs()

const handleCreate = async () => {
  if (!content.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }
  const res = await murmurCreate({content: content.value})
  if (res.code === 0) {
    ElMessage.success(res.msg)
    content.value = ''
    await getMurmurs()
  }
}

const handleDelete = async (id: number) => {
  const res = await murmurDelete({ids: [id]})
  if (res.code === 0) {
    ElMessage.success(res.msg)
    deletedWhileLoading?.add(id)
    murmurs.value = murmurs.value.filter(item => item.id !== id)
  }
}
</script>

<style scoped lang="scss">
.murmur-list {
  .murmur-create {
    border: 1px solid var(--line);
    padding: 20px;
    margin-top: 20px;
    margin-bottom: 20px;

    .actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 12px;
    }
  }
}
</style>
