<template>
  <div class="dashboard">
    <el-container :class="{compact}">
      <div v-if="compact && expanded" class="menu-backdrop" @click="expanded = false"/>
      <el-aside :class="{collapsed: isCollapse}">
        <logo/>
        <dashboard-menu :collapsed="isCollapse" @toggle="toggleMenu" @select="expanded = false"/>
      </el-aside>
      <el-container>
        <el-header>
          <div class="header-top">
            <breadcrumb/>
            <div class="header-top-right">
              <button class="theme-toggle" @click="themeStore.toggle()" title="切换深色模式">
                <el-icon>
                  <component :is="themeStore.isDark ? 'Sun' : 'Moon'"/>
                </el-icon>
              </button>
              <auth-popover/>
            </div>
          </div>
          <dashboard-tag/>
        </el-header>
        <el-main>
          <router-view/>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import '@/assets/dashboard-lists.css'
import Logo from "@/components/widgets/Logo.vue";
import Breadcrumb from "@/components/layout/Breadcrumb.vue";
import DashboardMenu from "@/components/layout/DashboardMenu.vue";
import {computed, onUnmounted, ref} from "vue";
import DashboardTag from "@/components/layout/DashboardTag.vue";
import AuthPopover from "@/components/common/AuthPopover.vue";
import {useLayoutStore} from "@/stores/layout";
import {useThemeStore} from "@/stores/theme";

const store = useLayoutStore()
const themeStore = useThemeStore()
// 窄屏菜单覆盖内容，不挤压表单，也不覆盖用户在桌面保存的折叠偏好。
const media = window.matchMedia('(max-width: 960px)')
const compact = ref(media.matches)
const expanded = ref(false)
const isCollapse = computed(() => compact.value ? !expanded.value : store.state.isCollapse)
const toggleMenu = () => {
  if (compact.value) expanded.value = !expanded.value
  else store.state.isCollapse = !store.state.isCollapse
}
const syncViewport = () => {
  compact.value = media.matches
  expanded.value = false
}
media.addEventListener('change', syncViewport)
onUnmounted(() => media.removeEventListener('change', syncViewport))
</script>

<style scoped lang="scss">
.dashboard {
  display: flex;
  height: 100vh;
  height: 100dvh;

  .el-container {
    min-width: 0;
    min-height: 0;
  }

  .el-aside {
    border: 1px solid var(--line);
    width: 240px;
    height: 100%;
    background: var(--paper);
  }

  .el-aside.collapsed {
    width: 64px;
  }

  .compact {
    padding-left: 64px;

    > .el-aside, .menu-backdrop {
      position: fixed;
      inset: 0 auto 0 0;
      z-index: 12;
    }

    .menu-backdrop {
      right: 0;
      z-index: 11;
      background: var(--el-mask-color);
    }
  }

  .el-header {
    height: auto;
    border: 1px solid var(--line);

    .header-top {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid var(--line);

      .header-top-right {
        margin-left: auto;
        margin-top: auto;
        margin-bottom: auto;
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;

        .theme-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border: 1px solid var(--line);
          background: transparent;
          color: var(--ink);
          cursor: pointer;
          transition: border-color 0.2s ease, color 0.2s ease;

          &:hover {
            border-color: var(--ink);
            color: var(--accent);
          }
        }
      }
    }
  }

  .el-main {
    min-height: 0;
    min-width: 0;
  }

  @media (max-width: 768px) {
    .el-header, .el-main {
      padding-inline: 12px;
    }
    .el-main {
      padding-block: 12px;
    }
    .el-header .header-top .header-top-right {
      gap: 6px;
    }
  }
}
</style>
