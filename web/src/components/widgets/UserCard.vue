<template>
  <div class="user-card">
    <div class="user-info">
      <avatar :src="userCardInfo.avatar" :name="userCardInfo.username"/>
      <el-row>{{ userCardInfo.username }}</el-row>
      <el-row>{{ userCardInfo.address }}</el-row>
    </div>
    <el-row class="uuid">uuid：{{ userCardInfo.uuid }}</el-row>
    <div class="container">
      <el-row>签名：{{ userCardInfo.signature }}</el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {UserCardResponse} from "@/api/user";
import Avatar from "@/components/common/Avatar.vue";

defineProps<{
  userCardInfo: UserCardResponse;
}>();
</script>

<style scoped lang="scss">
.user-card {
  max-width: 320px;
  padding-top: 40px;
  font-family: var(--sans);
  color: var(--ink);
  overflow-wrap: anywhere;

  .user-info {
    text-align: center;

    .el-row {
      display: flex;
      justify-content: center;
      margin: 5px;
      color: var(--body-ink);

      &:first-of-type {
        color: var(--ink);
        font-weight: 700;
        letter-spacing: -.01em;
      }
    }
  }

  .uuid {
    margin: 10px 20px;
    font-family: var(--mono);
    color: var(--muted);
    word-break: break-all;
  }

  .container {
    background-color: var(--paper);

    .el-row {
      padding: 20px;
      color: var(--body-ink);
    }
  }
}
</style>
