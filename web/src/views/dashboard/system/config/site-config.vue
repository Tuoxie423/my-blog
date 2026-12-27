<template>
  <div class="site-config">
    <el-col :span="12">
      <div class="website-info">
        <div class="title">
          <el-row>网站信息</el-row>
        </div>
        <div class="content">
          <el-form
              :model="websiteInfo"
              :validate-on-rule-change="false"
              label-width="auto"
              style="max-width: 400px"
          >
            <SiteImageField v-model="websiteInfo.logo" label="Logo图片" @change="updateWebsiteInfo"/>
            <SiteImageField v-model="websiteInfo.full_logo" label="FullLogo图片" @change="updateWebsiteInfo"/>
            <el-form-item label="网站标题">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.title"/>
            </el-form-item>
            <el-form-item label="网站标语">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.slogan"/>
            </el-form-item>
            <el-form-item label="英文标语">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.slogan_en"/>
            </el-form-item>
            <el-form-item label="网站描述">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.description" type="textarea" :rows="4"/>
            </el-form-item>
            <el-form-item label="网站版本">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.version"/>
            </el-form-item>
            <el-form-item label="创建时间">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.created_at"/>
            </el-form-item>
            <el-form-item label="ICP备案">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.icp_filing"/>
            </el-form-item>
            <el-form-item label="公安备案">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.public_security_filing"/>
            </el-form-item>
            <el-form-item label="bilibili链接">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.bilibili_url"/>
            </el-form-item>
            <el-form-item label="gitee链接">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.gitee_url"/>
            </el-form-item>
            <el-form-item label="github链接">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.github_url"/>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-col>
    <el-col :span="12">
      <div class="personal-info">
        <div class="title">
          <el-row>个人信息</el-row>
        </div>
        <div class="content">
          <el-form
              :model="websiteInfo"
              :validate-on-rule-change="false"
              label-width="auto"
              style="max-width: 400px"
          >
            <el-form-item label="昵称">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.name"/>
            </el-form-item>
            <el-form-item label="职业">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.job"/>
            </el-form-item>
            <el-form-item label="地址">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.address"/>
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input @change="updateWebsiteInfo" v-model="websiteInfo.email"/>
            </el-form-item>
            <SiteImageField v-model="websiteInfo.qq_image" label="QQ图片" @change="updateWebsiteInfo"/>
            <SiteImageField v-model="websiteInfo.wechat_image" label="微信图片" @change="updateWebsiteInfo"/>
          </el-form>
        </div>
      </div>

      <div class="footer-link">
        <div class="title">
          <el-row>页脚链接</el-row>
        </div>
        <div class="content">
          <el-form
              :model="footerLinkList"
              :validate-on-rule-change="false"
              label-position="top"
              style="max-width: 400px"
          >
            <template v-for="item in footerLinkList" :key="item.title">
              <el-form-item :label="item.title">
                <el-input
                    v-model="item.link"
                    size="large"
                    disabled
                />
              </el-form-item>
              <div class="delete-button">
                <el-button icon="Delete" type="danger" @click="handleDeleteFooterLink(item)"/>
              </div>
            </template>
          </el-form>
          <div class="button-group">
            <el-button v-if="!isShow" type="success" @click="isShow=true">新建</el-button>
            <el-button v-if="isShow" type="primary" @click="isShow=false;handleCreateFooterLink(footerLink)">确定</el-button>
            <el-button v-if="isShow" @click="isShow=false">取消</el-button>
          </div>
          <el-form
              v-if="isShow"
              :model="footerLink"
              :validate-on-rule-change="false"
              label-width="auto"
              style="max-width: 400px"
          >
            <el-form-item label="标题">
              <el-input
                  v-model="footerLink.title"
                  size="large"
              />
            </el-form-item>
            <el-form-item label="链接">
              <el-input
                  v-model="footerLink.link"
                  size="large"
              />
            </el-form-item>
          </el-form>
        </div>
      </div>

    </el-col>
  </div>
</template>

<script setup lang="ts">
import {reactive, ref} from "vue";
import {getWebsite, updateWebsite} from "@/api/config";
import SiteImageField from './SiteImageField.vue'
import {useConfigForm} from './useConfigForm'
import {ElMessage} from "element-plus";
import {emptyWebsite, useWebsiteStore} from "@/stores/website";
import {
  type FooterLink,
  websiteCreateFooterLink, websiteDeleteFooterLink, websiteFooterLink
} from "@/api/website";

const websiteStore = useWebsiteStore()
const websiteInfo = ref(emptyWebsite())
const updateWebsiteInfo = useConfigForm(websiteInfo, getWebsite, updateWebsite, websiteStore.setWebsite)

const footerLinkList = ref<FooterLink[]>([])

const getFooterLinkList = async () => {
  const res = await websiteFooterLink().catch(() => null)
  if (res?.code === 0) {
    footerLinkList.value = res.data
  }
}

getFooterLinkList()

const handleDeleteFooterLink = async (item: FooterLink) => {
  const res = await websiteDeleteFooterLink(item)
  if (res.code === 0) {
    ElMessage.success(res.msg)
    await getFooterLinkList()
  }
}

const isShow = ref(false)

const footerLink = reactive<FooterLink>({
  title: '',
  link: '',
})

const handleCreateFooterLink = async (footerLink: FooterLink) => {
  const res = await websiteCreateFooterLink(footerLink)
  if (res.code === 0) {
    ElMessage.success(res.msg)
    await getFooterLinkList()
  }
}
</script>

<style scoped lang="scss">
.site-config {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  overflow-wrap: anywhere;

  .title {
    border-left: 3px solid var(--accent);
    padding-left: 10px;
  }

  .content {
    margin: 20px;

    .el-form {
      .delete-button {
        display: flex;

        .el-button {
          margin-left: auto;
          margin-bottom: 20px;
        }
      }
    }

    .button-group {
      .el-button {
        margin-bottom: 20px;
      }
    }

  }
}
</style>
