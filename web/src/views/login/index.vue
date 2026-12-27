<template>
  <div class="login">
    <span class="login-asterisk" aria-hidden="true">✳</span>
    <p class="login-text">正在登录…</p>
  </div>
</template>

<script setup lang="ts">
import {onScopeDispose} from 'vue'
import {useRoute, useRouter} from "vue-router";
import service, {type ApiResponse} from "@/utils/request";
import type {LoginResponse} from "@/api/user";
import {useUserStore} from "@/stores/user";

ElMessage.info('登录中...')

const route = useRoute();
const router = useRouter();

const userStore = useUserStore()
let active = true
onScopeDispose(() => { active = false })
const loginIn = async () => {
  const res = await service.request<unknown, ApiResponse<LoginResponse>>({
    url: '/user/login',
    method: 'post',
    params: {flag: route.query.flag, code: route.query.code}
  }).catch(() => null)
  if (!active || !res) return
  if (res.code === 0) userStore.setSession(res.data)
  await router.push({name: 'index'})
  if (res.code === 0) ElMessage.success(res.msg)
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
