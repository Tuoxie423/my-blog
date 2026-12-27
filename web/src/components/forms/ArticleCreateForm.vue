<template>
  <el-form
      class="article-create-form"
      :model="articleCreateFormData"
  >
    <el-form-item label="文章标题" prop="title">
      <el-input
          v-model="articleCreateFormData.title"
          size="large"
          placeholder="请输入文章标题"
      />
    </el-form-item>
    <el-form-item label="文章标签" prop="tags">
      <ArticleTagInput v-model="articleCreateFormData.tags"/>
    </el-form-item>
    <el-form-item label="文章简介" prop="abstract">
      <el-input
          v-model="articleCreateFormData.abstract"
          type="textarea"
          placeholder="请输入文章简介"
      />
    </el-form-item>
    <el-form-item>
      <div style="margin-left: auto">
        <el-button
            type="primary"
            size="large"
            @click="submitForm"
        >确定
        </el-button>
        <el-button
            size="large"
            @click="emit('close')"
        >取消
        </el-button>
      </div>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import {reactive} from "vue";
import {ElMessage} from "element-plus";
import ArticleTagInput from './ArticleTagInput.vue';
import {articleCreate, type ArticleCreateRequest} from "@/api/article";

const props = defineProps<{
  title: string;
  content: string;
}>();

const emit = defineEmits<{close: []}>()

const articleCreateFormData = reactive<ArticleCreateRequest>({
  title: props.title,
  tags: [],
  abstract: '',
  content: props.content,
})

const submitForm = async () => {
  const res = await articleCreate(articleCreateFormData)
  if (res.code === 0) {
    ElMessage.success(res.msg)
    emit('close')
  }
}
</script>
