<template>
  <div class="app-config">
    <el-container>
      <el-aside width="160px">
        <el-menu :collapse-transition="false" :router="true" :default-active="$route.path">
          <el-menu-item v-for="item in menuList" :key="item.name" :index="'/dashboard/system/app-config/' + item.name">
            <span>{{ item.title }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main class="config-panel">
        <router-view/>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
const menuList = [
  {
    title: "网站配置",
    name: "site-config",
  },
  {
    title: "系统配置",
    name: "system-config",
  },
  {
    title: "邮箱配置",
    name: "email-config",
  },
  {
    title: "QQ登录配置",
    name: "qq-config",
  },
  {
    title: "七牛云配置",
    name: "qiniu-config",
  },
  {
    title: "jwt配置",
    name: "jwt-config",
  },
  {
    title: "高德配置",
    name: "gaode-config",
  }
]
</script>

<style scoped lang="scss">
.app-config {
  container: config-area / inline-size;
}

.el-menu {
  height: 100%;
}

.config-panel {
  min-width: 0;
  overflow: visible;

  :deep(.single-config) {
    display: flex;

    .title {
      border-left: 3px solid var(--accent);
      padding-left: 10px;
    }

    .content {
      margin: 20px;
    }
  }

  // 单列配置用满面板，网站配置的两列空间不足时可独立换行。
  :deep(.el-col-12) {
    flex: 1 1 380px;
    min-width: 0;
    max-width: 100%;
    container: config-column / inline-size;
  }
}

@container config-area (max-width: 720px) {
  .el-container {
    flex-direction: column;
  }

  .el-aside {
    width: 100%;
  }

  .el-menu {
    display: flex;
    flex-wrap: wrap;
    height: auto;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .el-menu-item {
    padding-inline: 9px;
    height: 40px;
    line-height: 40px;
  }

  .config-panel {
    padding: 20px 0 0;
  }
}

@container config-column (max-width: 420px) {
  .app-config .config-panel :deep(.el-col-12 .content) {
    margin-inline: 0;
  }
}

@container config-column (max-width: 360px) {
  .config-panel :deep(.el-form-item) {
    display: block;
  }

  // Element Plus 为自动对齐标签写入行内 margin，纵排时取消偏移。
  .config-panel :deep(.el-form-item__label-wrap) {
    margin-left: 0 !important;
  }
}
</style>
