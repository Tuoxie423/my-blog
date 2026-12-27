<template>
  <div class="single-config">
    <el-col :span="12">
      <div class="info">
        <div class="title">
          <el-row>QQ登录配置</el-row>
        </div>
        <div class="content">
          <el-form
              :model="qqInfo"
              label-width="auto"
              style="max-width: 400px"
          >

            <el-form-item label="启用QQ登录">
              <el-switch v-model="qqInfo.enable" @change="updateQQInfo"/>
            </el-form-item>
            <el-form-item label="应用ID">
              <el-input @change="updateQQInfo" v-model="qqInfo.app_id"/>
            </el-form-item>
            <el-form-item label="应用密钥">
              <el-input @change="updateQQInfo" v-model="qqInfo.app_key" type="password" show-password/>
            </el-form-item>
            <el-form-item label="网站回调域">
              <el-input @change="updateQQInfo" v-model="qqInfo.redirect_uri"/>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-col>
  </div>
</template>

<script setup lang="ts">
import {ref} from 'vue'
import {useConfigForm} from './useConfigForm'
import {getQQ, type QQ, updateQQ} from "@/api/config";

const qqInfo = ref<QQ>({
  enable: false,
  app_id: '',
  app_key:'',
  redirect_uri: '',
})

const updateQQInfo = useConfigForm(qqInfo, getQQ, updateQQ)
</script>
