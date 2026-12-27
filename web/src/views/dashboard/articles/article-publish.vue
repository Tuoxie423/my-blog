<template>
  <div class="article-publish">
    <div class="title">
      <div class="left">
        <el-form>
          <el-form-item label="文章标题">
            <el-input v-model="title" placeholder="请输入文章标题" clearable/>
          </el-form-item>
        </el-form>
      </div>
      <div class="right">
        <div class="autosave">
          <el-text>自动保存</el-text>
          <el-switch v-model="isAutoSaveEnabled"/>
        </div>
        <el-button type="danger" icon="Delete" @click="title='';text=''">清空文章</el-button>
        <el-button type="success" icon="Plus" @click="articleCreateVisible=true">发布文章</el-button>
        <el-dialog
            v-model="articleCreateVisible"
            class="form-dialog"
            width="500"
            align-center
            destroy-on-close
        >
          <template #header>
            发布文章
          </template>
          <article-create-form :title="title" :content="text" @close="articleCreateVisible = false"/>
        </el-dialog>
      </div>
    </div>
    <MdEditor v-model="text" :theme="theme.isDark ? 'dark' : 'light'" @onUploadImg="uploadArticleImages" @onSave="onSave" @onChange="onChange"/>
  </div>
</template>

<script setup lang="ts">
import {ref, watch} from 'vue';
import {ElMessage} from 'element-plus'
import MdEditor from '@/utils/markdownEditor';
import ArticleCreateForm from "@/components/forms/ArticleCreateForm.vue";
import {uploadArticleImages} from "@/components/forms/uploadArticleImages";
import {useThemeStore} from "@/stores/theme";
import {useUserStore} from "@/stores/user";

const articleCreateVisible = ref(false)
const theme = useThemeStore()

const isAutoSaveEnabled = ref(localStorage.getItem('isAutoSaveEnabled') !== 'false')
watch(isAutoSaveEnabled, (newIsAutoSaveEnabled) => {
  localStorage.setItem('isAutoSaveEnabled', String(newIsAutoSaveEnabled))
})

const title = ref('')
// 草稿按账号保存在本机。旧版只有一份正文，首次打开编辑器时迁移。
const author = useUserStore().state.userInfo
const draftKey = `article:${author.uuid || author.id}`
const savedArticle = localStorage.getItem(draftKey)
const legacyArticle = localStorage.getItem('article')
const text = ref(savedArticle ?? legacyArticle ?? '')

let migrating = savedArticle === null && legacyArticle !== null
const onSave = (v: string) => {
  try {
    localStorage.setItem(draftKey, v)
    if (migrating) {
      localStorage.removeItem('article')
      migrating = false
    }
  } catch {
    ElMessage.warning({message: '本地草稿保存失败，请先复制正文备份，再检查浏览器存储空间。', grouping: true})
  }
}

if (migrating) onSave(text.value)

const onChange = (v: string):void => {
  if (isAutoSaveEnabled.value) {
    onSave(v)
  }
}
</script>

<style lang="scss">
.article-publish {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;

  > .title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;

    .left {
      flex: 1 1 360px;
      min-width: 0;

      .el-form-item {
        margin: 0;
      }
    }

    .right {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-left: auto;

      .autosave {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-right: auto;
      }

      > .el-button {
        margin: 0;
      }
    }
  }

  > .md-editor {
    flex: 1;
    min-height: 360px;
  }
}

@media (max-width: 768px) {
  .article-publish > .title .right {
    width: 100%;
    > .el-button {
      padding-inline: 10px;
    }
  }
}
@media (max-width: 460px) {
  .article-publish > .title .right {
    .autosave {
      flex-basis: 100%;
    }
    > .el-button {
      flex: 1;
    }
  }
}
</style>
