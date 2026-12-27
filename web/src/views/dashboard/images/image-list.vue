<template>
  <div class="image-list dashboard-list">
    <div class="title">
      <el-row>图片列表</el-row>
      <div class="list-actions" role="group">
        <el-button type="danger" icon="Delete" @click="confirmBulkDelete">
          批量删除
        </el-button>
      </div>
    </div>

    <div class="list-filters">
      <el-form :inline="true" :model="filters">
        <el-form-item label="图片名称">
          <el-input v-model="filters.name" placeholder="请输入图片名称" clearable/>
        </el-form-item>
        <el-form-item label="图片类别">
          <el-select
              v-model="filters.category"
              placeholder="Select"
          >
            <el-option
                v-for="item in categoryOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="存储类型">
          <el-select
              v-model="filters.storage"
              placeholder="Select"
          >
            <el-option
                v-for="item in storageOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="search">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table
        :cell-style="tableFieldStyle"
        ref="multipleImageTableRef"
        :data="rows"
    >
      <el-table-column type="selection" :selectable="selectable" width="48"/>
      <el-table-column label="图片" width="108">
        <template #default="scope:{ row: Image }">
          <el-image :src="scope.row.url" fit="contain" :alt="scope.row.name" loading="lazy" decoding="async"/>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="名称" min-width="174" class-name="full-field"/>
      <el-table-column prop="url" label="URL" min-width="210" class-name="full-field"/>
      <el-table-column prop="category" label="类别" width="92"/>
      <el-table-column prop="storage" label="存储" width="104"/>
      <el-table-column label="操作" width="100" class-name="full-field">
        <template #default="scope:{ row: Image }">
          <el-button
              v-if="scope.row.category === '未使用'"
              type="danger"
              @click="confirmDelete([scope.row.id])"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
        v-model="imageDeleteVisible"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        删除图片
      </template>
      您已选中 [{{ idsToDelete.length }}] 项资源，删除后将无法恢复，是否确认删除？
      <template #footer>
        <el-button type="primary" @click="handleDelete">
          确定
        </el-button>
        <el-button @click="imageDeleteVisible = false">取消</el-button>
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
import {type Image, imageDelete, imageList} from "@/api/image";

const multipleImageTableRef = ref<{getSelectionRows: () => Image[]}>()
const {filters, search, rows, total, page, pageSize, pageSizes, changePage, changePageSize, reload} = useDashboardList(
    get => ({
      // 兼容旧链接，后续查询和翻页统一使用接口字段名。
      name: get('name') ?? get('title'),
      category: get('category') ?? get('content'),
      storage: get('storage'),
    }),
    imageList,
)

const selectable = (row: Image) => row.category === '未使用'

const categoryOptions = [
  {
    value: '',
    label: '全部',
  },
  {
    value: '未使用',
    label: '未使用',
  },
  {
    value: '系统',
    label: '系统',
  },
  {
    value: '背景',
    label: '背景',
  },
  {
    value: '封面',
    label: '封面',
  },
  {
    value: '插图',
    label: '插图',
  },
  {
    value: '广告',
    label: '广告',
  },
  {
    value: '友链',
    label: '友链',
  },
]

const storageOptions = [
  {
    value: '',
    label: '全部',
  },
  {
    value: '本地',
    label: '本地',
  },
  {
    value: '七牛云',
    label: '七牛云',
  },
]

const imageDeleteVisible = ref(false)
const idsToDelete = shallowRef<number[]>([])

function confirmDelete(ids: number[]) {
  idsToDelete.value = ids
  imageDeleteVisible.value = true
}

function confirmBulkDelete() {
  confirmDelete(multipleImageTableRef.value?.getSelectionRows().map(row => row.id) ?? [])
}

async function handleDelete() {
  const ids = idsToDelete.value
  if (ids.length === 0) {
    imageDeleteVisible.value = false
    return
  }
  const res = await imageDelete({ids})
  imageDeleteVisible.value = false
  if (res.code === 0) ElMessage.success(res.msg)
  // 批量删除逐个提交，部分失败时也要同步已删除项。
  if (res.code === 0 || ids.length > 1) await reload()
}
</script>
