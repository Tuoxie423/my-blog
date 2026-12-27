<template>
  <div class="user-star dashboard-list">
    <el-row class="title">我的收藏</el-row>

    <el-table
        :cell-style="tableFieldStyle"
        :data="rows"
    >
      <el-table-column prop="_source.title" label="标题" min-width="192" class-name="full-field"/>
      <el-table-column prop="_source.category" label="类别" width="70"/>
      <el-table-column label="标签" min-width="154" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          <div class="article-tags">
            <el-tag v-for="tag in scope.row._source.tags" :key="tag">{{ tag }}</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="简介" min-width="220" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          {{ scope.row._source.abstract }}
        </template>
      </el-table-column>
      <el-table-column prop="_source.created_at" label="发布时间" width="112"/>
      <el-table-column label="文章 ID" min-width="140" class-name="full-field">
        <template #default="scope:{ row: Hit<Article> }">
          <el-link :href="'/article/'+scope.row._id">{{ scope.row._id }}</el-link>
        </template>
      </el-table-column>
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
import type {Hit} from "@/api/common";
import {type Article, articleLikesList} from "@/api/article";

const {rows, total, page, pageSize, pageSizes, changePage, changePageSize} = useDashboardList(
    () => ({}),
    articleLikesList,
)
</script>
