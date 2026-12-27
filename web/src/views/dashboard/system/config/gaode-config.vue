<template>
  <div class="single-config">
    <el-col :span="12">
      <div class="info">
        <div class="title">
          <el-row>高德配置</el-row>
        </div>
        <div class="content">
          <el-form
              :model="gaodeInfo"
              label-width="auto"
              style="max-width: 400px"
          >
            <el-form-item label="是否开启">
              <el-switch v-model="gaodeInfo.enable" @change="updateGaodeInfo"/>
            </el-form-item>
            <el-form-item label="高德密钥">
              <el-input @change="updateGaodeInfo" v-model="gaodeInfo.key" type="password" show-password/>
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
import {type Gaode, getGaode, updateGaode} from "@/api/config";

const gaodeInfo = ref<Gaode>({
  enable: false,
  key: '',
})

const updateGaodeInfo = useConfigForm(gaodeInfo, getGaode, updateGaode)
</script>
