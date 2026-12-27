<template>
  <div class="login-logs dashboard-list">
    <div class="title">
      <el-row>登录日志</el-row>
    </div>

    <div class="list-filters">
      <el-form :inline="true" :model="filters">
        <el-form-item label="uuid">
          <el-input v-model="filters.uuid" placeholder="请输入用户UUID" clearable/>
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
      <el-table-column label="用户" width="72">
        <template #default="scope:{ row: Login }">
          <el-popover width="280">
            <template #reference>
              <avatar :src="scope.row.user.avatar" :name="scope.row.user.username" :size="32"/>
            </template>
            <template #default>
              <user-card :user-card-info="scope.row.user"/>
            </template>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column prop="user.username" label="用户名" min-width="106"/>
      <el-table-column label="登录时间" width="116">
        <template #default="scope:{ row: Login }">
          {{ getTime(scope.row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column prop="login_method" label="登录方式" width="90"/>
      <el-table-column prop="ip" label="IP" min-width="130"/>
      <el-table-column prop="address" label="登录地址" min-width="110"/>
      <el-table-column prop="os" label="操作系统" min-width="100"/>
      <el-table-column prop="device_info" label="设备信息" min-width="100"/>
      <el-table-column prop="browser_info" label="浏览器信息" min-width="112" class-name="full-field"/>
      <el-table-column prop="status" label="登录状态" width="90"/>
    </el-table>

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
import {
  type Login,
  userLoginList,
} from "@/api/user";
import UserCard from "@/components/widgets/UserCard.vue";
import Avatar from "@/components/common/Avatar.vue";

const {filters, search, rows, total, page, pageSize, pageSizes, changePage, changePageSize} = useDashboardList(
    get => ({uuid: get('uuid')}),
    userLoginList,
)

const getTime = (date: Date): string => {
  const time = new Date(date)
  return time.toLocaleString()
}
</script>
