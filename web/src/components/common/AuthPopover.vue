<template>
  <div class="auth-popover">
    <el-popover v-if="userStore.isLoggedIn" width="280" trigger="click">
      <template #reference>
        <avatar :src="userStore.state.userInfo.avatar" :name="userStore.state.userInfo.username" :size="36" loading="eager"/>
      </template>
      <template #default>
        <div class="title">
          <el-row>欢迎回来，{{ userStore.state.userInfo.username }}！</el-row>
        </div>
        <div class="user-info">
          <avatar :src="userStore.state.userInfo.avatar" :name="userStore.state.userInfo.username" :size="50"/>
          <el-row>{{ userStore.state.userInfo.username }}</el-row>
          <el-row>{{ userStore.state.userInfo.address }}</el-row>
        </div>
        <el-row class="uuid">uuid：{{ userStore.state.userInfo.uuid }}</el-row>
        <div class="container">
          <el-row>签名：{{ userStore.state.userInfo.signature }}</el-row>
          <div class="action-button">
            <el-button @click="userStore.loginOut()">退出登录</el-button>
            <el-button @click="goIndexOrToDashboard">{{ label }}</el-button>
          </div>
        </div>
      </template>
    </el-popover>

    <el-popover v-else :visible="layoutStore.state.popoverVisible" width="280">
      <template #reference>
        <el-avatar :size="36" :icon="User"
                   @click="layoutStore.state.popoverVisible = !layoutStore.state.popoverVisible"/>
      </template>
      <template #default>
        <div class="default" v-click-outside="onClickOutside">
          <div class="title">
            <el-row>请登录以获取完整的功能体验。</el-row>
          </div>
          <div class="auth-button">
            <div v-for="dialog in dialogs" :key="dialog.key" class="button-item">
              <el-button :icon="dialog.icon" @click="layoutStore.state[dialog.key] = true"/>
              {{ dialog.label }}
              <el-dialog
                  v-model="layoutStore.state[dialog.key]"
                  class="auth-dialog"
                  :width="dialog.width"
                  destroy-on-close
                  align-center
              >
                <template #header>{{ dialog.label }}</template>
                <component :is="dialog.form"/>
              </el-dialog>
            </div>
          </div>
          <div class="container">
            <el-divider>快速登录</el-divider>
            <div class="oauth-login">
              <div class="login-item">
                <span class="qq-login" @click="qqLogin">QQ</span>
                QQ登录
              </div>
            </div>
          </div>
        </div>
      </template>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import {User} from "lucide-vue-next";
import Avatar from "@/components/common/Avatar.vue";
import {defineAsyncComponent} from 'vue'
import {useLayoutStore} from "@/stores/layout";
import {ClickOutside as vClickOutside} from 'element-plus'
import {useUserStore} from "@/stores/user";
import {useRoute, useRouter} from "vue-router";
import {qqLoginURL} from "@/api/base";

const dialogs = [
  {
    key: 'loginVisible', label: '登录', icon: 'User', width: 500,
    form: defineAsyncComponent(() => import('@/components/forms/LoginForm.vue')),
  },
  {
    key: 'registerVisible', label: '注册', icon: 'Edit', width: 640,
    form: defineAsyncComponent(() => import('@/components/forms/RegisterForm.vue')),
  },
  {
    key: 'forgotPasswordVisible', label: '找回密码', icon: 'Unlock', width: 570,
    form: defineAsyncComponent(() => import('@/components/forms/ForgotPasswordForm.vue')),
  },
] as const

const userStore = useUserStore()
const layoutStore = useLayoutStore()
const router = useRouter()
const isInDashboard = useRoute().matched.some(record => record.name === 'dashboard')
const label = isInDashboard ? '返回首页' : '进入后台'
const goIndexOrToDashboard = () => router.push({name: isInDashboard ? 'index' : 'home'})

const onClickOutside = () => {
  layoutStore.state.popoverVisible = false
}

const qqLogin = async () => {
  const res = await qqLoginURL()
  if (res.code === 0) {
    window.location.href = res.data
  }
}
</script>

<style scoped lang="scss">
.auth-popover {
  --el-text-color-disabled: transparent;

  .el-avatar {
    border-radius: 0;
    background: transparent;
    color: var(--ink);
    border: 1px solid var(--line);
    cursor: pointer;
    transition: background-color .2s, border-color .2s, color .2s;

    &:hover {
      border-color: var(--ink);
      color: var(--red);
    }
  }

  .el-avatar--icon {
    font-size: 24px;
  }
}


.el-popover.el-popper {
  .title {
    display: flex;
    height: 60px;
    color: var(--ink);

    .el-row {
      margin: auto;
    }
  }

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

    .action-button {
      display: flex;
      justify-content: center;

      .el-button {
        border: none;
        background-color: transparent;
        color: var(--ink);
        box-shadow: inset 0 0 0 1px var(--ink);
        margin-bottom: 10px;
        transition: background-color .2s, color .2s, box-shadow .2s;

        &:hover {
          background-color: var(--ink);
          color: var(--paper);
        }
      }
    }
  }

  .default {
    .auth-button {
      display: flex;
      justify-content: center;

      .button-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 80px;
        font-family: var(--mono);
        color: var(--muted);

        .el-button {
          border: none;
          --el-font-size-base: 32px;
          height: 62px;
          background-color: transparent;
          color: var(--ink);
          box-shadow: inset 0 0 0 1px var(--ink);
          transition: background-color .2s, color .2s, box-shadow .2s;

          &:hover {
            background-color: var(--red);
            color: #fff;
            box-shadow: inset 0 0 0 1px var(--red);
          }
        }
      }
    }

    .container {
      .el-divider {
        --el-bg-color: transparent;
        --el-border-color: var(--rule);

        .el-divider__text {
          color: var(--muted);
          font-family: var(--mono);
        }
      }

      .oauth-login {
        display: flex;
        justify-content: center;

        .login-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 80px;
          margin-top: auto;
          font-family: var(--mono);
          color: var(--muted);

          .qq-login {
            font-family: var(--sans);
            font-size: 24px;
            font-weight: 800;
            color: var(--red);
            cursor: pointer;
            margin-bottom: 8px;
            transition: color .2s;

            &:hover {
              color: var(--hot);
            }
          }
        }
      }
    }
  }
}
</style>

<style lang="scss">
.el-popover.el-popper {
  background-color: var(--paper);
  padding: 0;

  .el-popper__arrow:before {
    background-color: var(--paper);
  }
}
</style>
