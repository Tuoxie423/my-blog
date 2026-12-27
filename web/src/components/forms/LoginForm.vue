<template>
  <el-form
      class="login-form"
      ref="loginForm"
      :model="loginFormData"
      :rules="rules"
      :validate-on-rule-change="false"
      hide-required-asterisk
      @keyup.enter="submitForm"
  >
    <el-form-item label="邮箱" prop="email">
      <el-input
          v-model="loginFormData.email"
          size="large"
          placeholder="请输入邮箱"
          suffix-icon="Mail"
      />
    </el-form-item>
    <el-form-item label="密码" prop="password">
      <el-input
          v-model="loginFormData.password"
          show-password
          size="large"
          type="password"
          placeholder="请输入密码"
      />
    </el-form-item>
    <el-form-item label="验证码" prop="captcha">
      <div class="captcha">
        <el-input
            v-model="loginFormData.captcha"
            placeholder="请输入验证码"
            size="large"
        />
        <el-image :src="picPath" alt="" decoding="async" @click="refreshCaptcha"/>
      </div>
    </el-form-item>
    <el-form-item>
      <el-button
          type="primary"
          size="large"
          @click="submitForm"
      >登 录
      </el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import {reactive, ref} from "vue";
import type {LoginRequest} from "@/api/user";
import {useUserStore} from "@/stores/user";
import {useCaptcha} from "./useCaptcha";
import type {FormInstance, FormRules} from 'element-plus';
import {useLayoutStore} from "@/stores/layout";

const loginForm = ref<FormInstance>()

const loginFormData = reactive<LoginRequest>({
  email: "",
  password: "",
  captcha: "",
  captcha_id: "",
})

const rules: FormRules<LoginRequest> = {
  email: [{
    required: true,
    type: 'email',
    trigger: 'blur',
    message: '请输入正确的邮箱格式'
  }],
  password: [{
    required: true,
    min: 8,
    max: 16,
    trigger: 'change',
    message: '密码的长度应为8~16位'
  }],
  captcha: [{
    required: true,
    len: 6,
    trigger: 'blur',
    message: '请输入6位的验证码'
  }],
}

const userStore = useUserStore()
const layoutStore = useLayoutStore()

const {picPath, refreshCaptcha} = useCaptcha(loginFormData)

const submitForm = async () => {
  const isValid = await loginForm.value?.validate().catch(() => false)

  if (isValid && await userStore.loginIn(loginFormData)) {
    layoutStore.state.loginVisible = false
    layoutStore.state.popoverVisible = false
  } else {
    await refreshCaptcha()
  }
}
</script>
