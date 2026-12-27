<template>
  <div class="single-config">
    <el-col :span="12">
      <div class="info">
        <div class="title">
          <el-row>邮箱配置</el-row>
        </div>
        <div class="content">
          <el-form
              :model="emailInfo"
              label-width="auto"
              style="max-width: 400px"
          >
            <el-form-item label="服务器地址">
              <el-input @change="updateEmailInfo" v-model="emailInfo.host"/>
            </el-form-item>
            <el-form-item label="服务器端口">
              <el-input @change="updateEmailInfo" v-model.number="emailInfo.port"/>
            </el-form-item>
            <el-form-item label="发件人邮箱">
              <el-input @change="updateEmailInfo" v-model="emailInfo.from"/>
            </el-form-item>
            <el-form-item label="发件人昵称">
              <el-input @change="updateEmailInfo" v-model="emailInfo.nickname"/>
            </el-form-item>
            <el-form-item label="邮箱密钥">
              <el-input @change="updateEmailInfo" v-model="emailInfo.secret" type="password" show-password/>
            </el-form-item>
            <el-form-item label="使用SSL">
              <el-switch v-model="emailInfo.is_ssl" @change="updateEmailInfo"/>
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
import {type Email, getEmail, updateEmail} from "@/api/config";

const emailInfo = ref<Email>({
  host: '',
  port: 0,
  from: '',
  nickname: '',
  secret: '',
  is_ssl: false,
})

const updateEmailInfo = useConfigForm(emailInfo, getEmail, updateEmail)
</script>
