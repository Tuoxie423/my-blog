<template>
  <div class="user-info">
    <el-col :span="12">
      <div class="info">
        <div class="title">
          <el-row>用户信息</el-row>
        </div>
        <div class="content">
          <el-form
              ref="userChangeInfoForm"
              :model="userChangeInfoFormData"
              :rules="rules"
              :validate-on-rule-change="false"
              hide-required-asterisk
              label-width="auto"
              style="max-width: 400px"
          >
            <el-form-item label="头像">
              <avatar :src="userInfo.avatar" :name="userInfo.username"/>
            </el-form-item>
            <el-form-item label="uuid">
              {{ userInfo.uuid }}
            </el-form-item>
            <el-form-item label="用户名" prop="username">
              <el-input @change="updateUserInfo" v-model="userChangeInfoFormData.username"/>
            </el-form-item>
            <el-form-item label="地址" prop="address">
              <el-input @change="updateUserInfo" v-model="userChangeInfoFormData.address"/>
            </el-form-item>
            <el-form-item label="签名" prop="signature">
              <el-input @change="updateUserInfo" v-model="userChangeInfoFormData.signature" type="textarea" :rows="2"/>
            </el-form-item>
            <el-form-item label="邮箱">
              {{ userInfo.email }}
            </el-form-item>
            <el-form-item label="用户权限">
              {{ userInfo.role_id === 1 ? "普通用户" : "管理员" }}
            </el-form-item>
            <el-form-item label="注册来源">
              {{ userInfo.register }}
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="operation" v-if="userInfo.register === '邮箱'">
        <div class="title">
          <el-row>操作</el-row>
        </div>
        <div class="content">
          <el-button @click="layoutStore.state.passwordResetVisible = true">修改密码</el-button>
        </div>
        <el-dialog
            v-model="layoutStore.state.passwordResetVisible"
            class="auth-dialog"
            width="500"
            align-center
            destroy-on-close
        >
          <template #header>
            修改密码
          </template>
          <password-reset-form/>
        </el-dialog>
      </div>
    </el-col>
    <el-col :span="12">
      <div class="title">
        <el-row>用户卡片</el-row>
      </div>
      <div class="content">
        <user-card :user-card-info="userInfo"/>
      </div>
    </el-col>
  </div>
</template>

<script setup lang="ts">
import {useUserStore} from "@/stores/user";
import {useUserCardStore} from "@/stores/userCards";
import {computed, reactive, ref} from "vue";
import {userChangeInfo, type UserChangeInfoRequest} from "@/api/user";
import type {FormInstance, FormRules} from "element-plus";
import UserCard from "@/components/widgets/UserCard.vue";
import Avatar from "@/components/common/Avatar.vue";
import {useLayoutStore} from "@/stores/layout";
import PasswordResetForm from "@/components/forms/PasswordResetForm.vue";

const userStore = useUserStore()
const layoutStore = useLayoutStore()

const cardStore = useUserCardStore()
const userInfo = computed(() => userStore.state.userInfo)

const userChangeInfoForm = ref<FormInstance>()

const userChangeInfoFormData = reactive<UserChangeInfoRequest>({
  username: userInfo.value.username,
  address: userInfo.value.address,
  signature: userInfo.value.signature,
})

const rules: FormRules<UserChangeInfoRequest> = {
  username: [{
    required:true,
    max:20,
    trigger:'blur',
    message:'用户名长度不应大于20位'
  }],
  address: [{
    max: 200,
    trigger: 'blur',
    message:'地址长度不应大于200位'
  }],
  signature: [{
    max: 320,
    trigger: 'blur',
    message:'签名长度不应大于320位'
  }]
}

const updateUserInfo = async () => {
  const user = userInfo.value
  const valid = await userChangeInfoForm.value?.validate().catch(() => false)
  if (!valid || user !== userInfo.value) return
  const res = await userChangeInfo({...userChangeInfoFormData})
  if (res.code !== 0 || user !== userInfo.value) return

  // 更新接口仅返回状态，以服务端实际保存的字段刷新个人信息和列表名片。
  cardStore.invalidate(user.uuid)
  await cardStore.load(user.uuid)
  const card = cardStore.cards.get(user.uuid)
  if (card && user === userInfo.value) Object.assign(user, card)
}
</script>

<style scoped lang="scss">
.user-info {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  overflow-wrap: anywhere;

  > .el-col {
    flex: 1 1 360px;
    min-width: 0;
    max-width: 100%;
    container: profile-column / inline-size;
  }

  .title {
    border-left: 3px solid var(--accent);
    padding-left: 10px;
  }

  .info .content,
  .operation .content {
    margin: 20px;
  }
}

@container profile-column (max-width: 420px) {
  .user-info .info .content,
  .user-info .operation .content {
    margin-inline: 0;
  }
}

@container profile-column (max-width: 360px) {
  .info .el-form-item {
    display: block;
  }

  .info :deep(.el-form-item__label-wrap) {
    margin-left: 0 !important;
  }

  .info :deep(.el-form-item__content) {
    line-height: 1.6;
  }
}
</style>
