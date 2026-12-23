<template>
  <div class="login">
    <span class="login-asterisk" aria-hidden="true">✳</span>
    <p class="login-text">正在登录…</p>
  </div>
</template>

<script setup lang="ts">
import {useRoute, useRouter} from "vue-router";
import service, {type ApiResponse} from "@/utils/request";
import type {LoginResponse} from "@/api/user";
import {useUserStore} from "@/stores/user";

ElMessage.info('登录中...')

const route = useRoute();
const router = useRouter();

const flag = route.query.flag as string;
const code = route.query.code as string;

interface QQLoginRequest {
  flag: string;
  code: string;
}
const qqLogin = (data: QQLoginRequest): Promise<ApiResponse<LoginResponse>> => {
  return service({
    url: '/user/login',
    method: 'post',
    params: data
  });
}

const loginIn = async () => {
  const qqLoginRequest: QQLoginRequest = {
    flag: flag,
    code: code,
  }
  const res = await qqLogin(qqLoginRequest)
  if (res.code === 0) {
    const userStore = useUserStore()
    userStore.state.userInfo = res.data.user
    userStore.state.accessToken = res.data.access_token
    userStore.state.isUserLoggedInBefore = true
    router.push({name: 'index'}).then(() => {
      ElMessage.success(res.msg)
    })
  } else {
    router.push({name: 'index'}).then()
  }
}

loginIn()
</script>

<style scoped lang="scss">
.login {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: var(--paper);
  color: var(--ink);

  .login-asterisk {
    font-size: 64px;
    line-height: 1;
    color: var(--red);
    animation: login-spin 1.2s linear infinite;
  }

  .login-text {
    margin: 0;
    font-family: var(--mono);
    font-size: 14px;
    letter-spacing: .05em;
    color: var(--muted);
  }
}

@keyframes login-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .login .login-asterisk {
    animation: none;
  }
}
</style>
