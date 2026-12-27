<template>
  <div class="web">
    <web-navbar :noScroll="$route.name !== 'index'"/>
    <el-container>
      <router-view/>
      <el-footer>
        <web-footer/>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import WebFooter from "@/components/layout/WebFooter.vue";
import WebNavbar from "@/components/layout/WebNavbar.vue";
</script>

<style scoped lang="scss">
.web {
  :deep(.heading-label) {
    margin-bottom: 16px;

    &::before {
      content: '';
      display: inline-block;
      width: 24px;
      height: 1px;
      background: var(--accent);
      margin-right: 12px;
      vertical-align: middle;
    }
  }

  :deep(.page-heading) {
    margin-bottom: 48px;
    padding-bottom: 32px;
    border-bottom: 1px solid var(--line-strong);

    .title {
      font-size: clamp(40px, 6vw, 72px);
      line-height: 1;
      margin: 0 0 16px;
    }

    .sub {
      font-family: var(--font-mono);
      font-size: 14px;
      color: var(--ink-3);
      margin: 0;
    }
  }

  .el-footer {
    height: auto;
    padding: 0;
    border: 1px solid var(--line);
  }
}
</style>
