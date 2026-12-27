<template>
  <el-form-item :label="label">
    <el-upload
        class="image-upload"
        :action="uploadUrl"
        drag
        with-credentials
        :headers="{'x-access-token': userStore.state.accessToken}"
        :show-file-list="false"
        :on-success="handleImage"
        :on-error="uploadFailed"
        name="image"
    >
      <el-image v-if="url" :src="url" fit="contain"
                loading="lazy" decoding="async" :alt="label"/>
      <div v-else class="upload-content">
        <div class="container">
          <component is="UploadFilled" class="upload-filled"/>
          <div class="el-upload__text">
            Drop file here or <em>click to upload</em>
          </div>
        </div>
      </div>
      <template #tip>
        <div class="clear-button">
          <el-button v-if="url" icon="Delete" type="danger" @click="clearImage"/>
        </div>
        <div class="el-upload__tip">
          jpg/png/jpeg/ico/tiff/gif/svg/webp files with a size less than 20MB.
        </div>
      </template>
    </el-upload>
    <el-input :model-value="url" size="large" disabled/>
  </el-form-item>
</template>

<script setup lang="ts">
import {ElMessage, ElMessageBox} from 'element-plus'
import {useUserStore} from '@/stores/user'
import type {ApiResponse} from '@/utils/request'
import type {ImageUploadResponse} from '@/api/image'

const userStore = useUserStore()
const uploadUrl = `${import.meta.env.VITE_BASE_API}/image/upload`
const props = defineProps<{label: string}>()
const url = defineModel<string>({required: true})
const emit = defineEmits<{change: []}>()

function uploadFailed() {
  ElMessage.error('图片上传失败，请重试')
}

function handleImage(res: ApiResponse<ImageUploadResponse>) {
  if (res.code !== 0 || !res.data?.url) return uploadFailed()
  url.value = res.data.url
  ElMessage.success(res.msg)
  emit('change')
}

async function clearImage() {
  try {
    await ElMessageBox.confirm(`是否清空${props.label}？`, 'Warning', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    ElMessage.info('操作取消')
    return
  }
  url.value = ''
  emit('change')
}
</script>

<style scoped lang="scss">
.image-upload {
  width: 100%;
  min-width: 0;
  margin-bottom: 8px;
  line-height: 1.6;

  :deep(.el-upload) {
    --el-upload-dragger-padding-horizontal: 8px;
    --el-upload-dragger-padding-vertical: 8px;
  }

  .el-image {
    display: block;
    width: 100%;
    height: 120px;
  }

  .upload-content {
    display: flex;
    min-height: 60px;

    .container {
      margin: auto;

      .upload-filled {
        height: 32px;
        width: 32px;
      }
    }
  }

  .clear-button {
    display: flex;

    .el-button {
      margin-left: auto;
    }
  }
}
</style>
