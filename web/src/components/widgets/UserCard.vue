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
import {ref} from "vue";
import {userCard, type UserCardRequest, type UserCardResponse} from "@/api/user";
import Avatar from "@/components/common/Avatar.vue";

const props = defineProps<{
  uuid: string;
  userCardInfo: UserCardResponse | null;
}>();

const userCardInfo = ref<UserCardResponse>({
  uuid: "",
  username: "",
  avatar: "",
  address: "",
  signature: "",
})

const getUserCard = async () => {
  if (props.userCardInfo) {
    userCardInfo.value = props.userCardInfo
  } else {
    const userCardRequest: UserCardRequest = {
      uuid: props.uuid,
    }

    const res = await userCard(userCardRequest)
    if (res.code === 0) {
      userCardInfo.value = res.data
      sendDataToParent(res.data)
    }
  }
}

getUserCard()

// 定义 emit 事件及其类型
const emit = defineEmits<{
  (event: 'userCardInfo', message: UserCardResponse): void;
}>();

// 定义触发事件的函数
const sendDataToParent = (userCardInfo:UserCardResponse) => {
  emit('userCardInfo', userCardInfo);
};
</script>

<style scoped lang="scss">
.user-card {
  max-width: 320px;
  padding-top: 40px;
  font-family: var(--sans);
  color: var(--ink);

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
