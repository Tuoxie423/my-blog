<template>
  <el-form
      class="article-update-form"
      :model="articleUpdateFormData"
      :disabled="saving"
  >
    <el-form-item label="文章标题" prop="title">
      <el-input
          v-model="articleUpdateFormData.title"
          size="large"
          placeholder="请输入文章标题"
      />
    </el-form-item>
    <el-form-item label="文章标签" prop="tags">
      <ArticleTagInput v-model="articleUpdateFormData.tags" :disabled="saving"/>
    </el-form-item>
    <el-form-item label="文章简介" prop="abstract">
      <el-input
          v-model="articleUpdateFormData.abstract"
          type="textarea"
          placeholder="请输入文章简介"
      />
    </el-form-item>

    <el-form-item label="文章内容" prop="content">
      <el-button @click="drawer = true" icon="Edit">编辑内容</el-button>
      <el-drawer v-model="drawer" class="article-editor-drawer" title="编辑内容"
                 size="min(100%, max(80%, 760px))">
        <MdEditor v-model="articleUpdateFormData.content" :theme="theme.isDark ? 'dark' : 'light'" @onUploadImg="uploadArticleImages"/>
        <template #footer>
          <el-text>点击上方X或外部任意区域即可退出编辑</el-text>
        </template>
      </el-drawer>
    </el-form-item>

    <el-form-item>
      <div style="margin-left: auto">
        <el-button
            type="primary"
            size="large"
            :loading="saving"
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
import {defineAsyncComponent, reactive, ref} from "vue";
import {ElMessage} from "element-plus";
import ArticleTagInput from './ArticleTagInput.vue';
import {type Article, articleUpdate, type ArticleUpdateRequest} from "@/api/article";
import {uploadArticleImages} from "./uploadArticleImages";
import type {Hit} from "@/api/common";
import {useThemeStore} from '@/stores/theme';

// 仅在首次打开正文抽屉时加载编辑器和代码高亮。
const MdEditor = defineAsyncComponent(() => import('@/utils/markdownEditor'))
const theme = useThemeStore()

const props = defineProps<{
  article: Hit<Article>;
}>();
const emit = defineEmits<{saved: [article: ArticleUpdateRequest], close: []}>()

const saving = ref(false)

const articleUpdateFormData = reactive<ArticleUpdateRequest>({
  id: props.article._id,
  title: props.article._source.title,
  tags: props.article._source.tags?.slice() ?? [],
  abstract: props.article._source.abstract,
  content: props.article._source.content,
})

const drawer = ref(false)

const submitForm = async () => {
  if (saving.value) return
  saving.value = true
  try {
    const submitted = {...articleUpdateFormData, tags: [...articleUpdateFormData.tags]}
    const res = await articleUpdate(submitted)
    if (res.code === 0) {
      emit('saved', submitted)
      ElMessage.success(res.msg)
      emit('close')
    }
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss">
.article-editor-drawer {
  .el-drawer__header {
    margin-bottom: 0;
  }

  .el-drawer__body > .md-editor {
    height: 100%;
    min-height: 220px;
  }

  @media (max-height: 500px) {
    .el-drawer__body, .el-drawer__footer {
      padding-block: 6px;
    }
  }
}
</style>
