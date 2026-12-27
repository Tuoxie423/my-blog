<template>
  <div class="logo">
    <img
        v-if="currentLogo"
        class="logo-image"
        :src="currentLogo"
        decoding="async"
        alt="logo"
        @error="failedLogo = currentLogo"
    />
    <el-icon v-else class="logo-icon">
      <span class="logo-asterisk" aria-hidden="true">✳</span>
    </el-icon>
  </div>
</template>

<script setup lang="ts">
import {computed, ref} from "vue";
import {useWebsiteStore} from "@/stores/website";

const websiteStore = useWebsiteStore()

// 图片加载失败时回退到默认图标
const failedLogo = ref('')
const currentLogo = computed(() => {
  const logo = websiteStore.state.websiteInfo.logo
  return logo === failedLogo.value ? '' : logo
})
</script>

<style scoped lang="scss">
.logo {
  display: flex;
  align-items: center;
  padding: 10px;

  .logo-icon {
    font-size: 28px;
    color: var(--accent);
  }

  .logo-asterisk {
    line-height: 1;
    display: inline-block;
    transition: transform .75s var(--ease-pop);
  }

  &:hover .logo-asterisk {
    transform: rotate(45deg);
  }

  .logo-image {
    height: 40px;
    max-width: 100%;
    width: auto;
    object-fit: contain;
  }
}

/* 前台导航栏 */
.web-navbar .logo {
  padding: 5px 0 5px 20px;

  .logo-icon {
    font-size: 22px;
  }

  .logo-image {
    height: 36px;
  }
}

/* 侧边栏折叠时图标居中 */
.collapsed .logo {
  justify-content: center;
}
</style>
