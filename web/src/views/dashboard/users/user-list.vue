<template>
  <div class="user-list dashboard-list">
    <div class="title">
      <el-row>用户列表</el-row>
    </div>

    <div class="list-filters">
      <el-form :inline="true" :model="filters">
        <el-form-item label="uuid">
          <el-input v-model="filters.uuid" placeholder="请输入用户UUID" clearable/>
        </el-form-item>
        <el-form-item label="注册来源">
          <el-select
              v-model="filters.register"
              placeholder="Select"
          >
            <el-option
                v-for="item in registerOptions"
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
        :data="rows"
    >
      <el-table-column label="头像" width="76">
        <template #default="scope:{ row: User }">
          <avatar :src="scope.row.avatar" :name="scope.row.username"/>
        </template>
      </el-table-column>
      <el-table-column prop="username" label="用户名" min-width="112"/>
      <el-table-column prop="uuid" label="UUID" min-width="180" class-name="full-field"/>
      <el-table-column prop="address" label="地址" min-width="130"/>
      <el-table-column label="注册时间" width="122">
        <template #default="scope:{ row: User }">
          {{ getTime(scope.row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="角色" width="90">
        <template #default="scope:{ row: User }">
          {{ scope.row.role_id === 2 ? "管理员" : "普通用户" }}
        </template>
      </el-table-column>
      <el-table-column prop="register" label="注册来源" width="98"/>
      <el-table-column label="操作" width="100" class-name="full-field">
        <template #default="scope:{ row: User }">
          <el-button
              v-if="scope.row.role_id===1"
              type="warning"
              @click="userFreezeVisible=true;userInfo=scope.row"
          >
            {{ scope.row.freeze === false ? "冻结" : "解冻" }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
        v-model="userFreezeVisible"
        width="500"
        align-center
        destroy-on-close
    >
      <template #header>
        冻结/解冻用户
      </template>
      是否{{ userInfo.freeze === false ? "冻结" : "解冻" }}该用户：{{ userInfo.username }}
      <template #footer>
        <el-button type="primary" @click="handleFreeze(userInfo.id,userInfo.freeze)">
          确定
        </el-button>
        <el-button @click="userFreezeVisible = false">取消</el-button>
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
import {ref} from "vue";
import {ElMessage} from "element-plus";
import {type User, userFreeze, userList, userUnfreeze} from "@/api/user";
import Avatar from "@/components/common/Avatar.vue";

// 注册来源在数据库中按整数存储，兼容旧链接中的显示名称。
function registration(value: string | null): string | null {
  if (value === 'QQ' || value === '1') return '1'
  if (value === '邮箱' || value === '0') return '0'
  return null
}

const {filters, search, rows, total, page, pageSize, pageSizes, changePage, changePageSize} = useDashboardList(
    get => ({uuid: get('uuid'), register: registration(get('register'))}),
    userList,
)

const registerOptions=[
  {
    value: '',
    label: '全部',
  },
  {
    value: '1',
    label: 'QQ',
  },
  {
    value: '0',
    label: '邮箱',
  },
]

const getTime = (date: Date): string => {
  const time = new Date(date)
  return time.toLocaleString()
}

let userInfo: User

const userFreezeVisible = ref(false)

const handleFreeze = async (id: number, freeze: boolean) => {
  const res = await (freeze ? userUnfreeze : userFreeze)({id})
  userFreezeVisible.value = false
  if (res.code === 0) {
    ElMessage.success(res.msg)
    rows.value = rows.value.map(user => user.id === id ? {...user, freeze: !freeze} : user)
  }
}
</script>
