<template>
  <footer class="web-footer">
    <div class="container">
      <div class="footer-top">
        <div class="brand">
          <span class="name">{{ website.title }}</span>
          <span class="description">{{ website.description }}</span>
        </div>
        <nav class="footer-links">
          <el-link v-if="website.github_url" :href="website.github_url" target="_blank" :underline="false">
            GitHub
          </el-link>
          <el-link v-if="website.gitee_url" :href="website.gitee_url" target="_blank" :underline="false">
            Gitee
          </el-link>
          <el-link v-for="item in footerLinkList" :key="item.title" :href="item.link" :underline="false">
            {{ item.title }}
          </el-link>
        </nav>
      </div>

      <div class="footer-bottom">
        <el-link class="filing" href="https://beian.miit.gov.cn/#/Integrated/index" target="_blank" :underline="false">
          {{ website.icp_filing }}
        </el-link>
        <el-link v-if="securityRecordCode" class="filing" :href="`http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=${securityRecordCode}`" target="_blank" :underline="false">
          <img class="filing-icon" loading="lazy" decoding="async" @error="hideFilingIcon" src="https://beian.mps.gov.cn/web/assets/logo01.6189a29f.png" alt="公安备案" />
          {{ website.public_security_filing }}
        </el-link>
        <span v-else-if="website.public_security_filing" class="filing">
          <img class="filing-icon" loading="lazy" decoding="async" @error="hideFilingIcon" src="https://beian.mps.gov.cn/web/assets/logo01.6189a29f.png" alt="公安备案" />
          {{ website.public_security_filing }}
        </span>
        <span class="meta-label">建站 {{ website.created_at }} · 已运行 {{ elapsedTime }}</span>
        <span class="version">{{ website.version }}</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import {useWebsiteStore} from "@/stores/website";
import {ref, computed, watch} from "vue";
import {type FooterLink, websiteFooterLink} from "@/api/website";

const footerLinkList = ref<FooterLink[]>([])

const getFooterLinkList = async () => {
  const res = await websiteFooterLink().catch(() => null)
  if (res?.code === 0) {
    footerLinkList.value = res.data
  }
}

getFooterLinkList()

const websiteStore = useWebsiteStore()
const website = computed(() => websiteStore.state.websiteInfo)
const securityRecordCode = computed(() => website.value.public_security_filing?.replace(/\D/g, ''))

function hideFilingIcon(event: Event) {
  (event.currentTarget as HTMLImageElement).hidden = true
}

const elapsedTime = ref('')
watch(() => website.value.created_at, (date, _, onCleanup) => {
  const start = Date.parse(date)
  if (Number.isNaN(start)) {
    elapsedTime.value = ''
    return
  }

  const update = () => {
    const seconds = Math.floor((Date.now() - start) / 1000)
    elapsedTime.value = `${Math.floor(seconds / 86400)}天${Math.floor(seconds / 3600) % 24}时${Math.floor(seconds / 60) % 60}分${seconds % 60}秒`
  }
  update()
  const timer = window.setInterval(update, 1000)
  onCleanup(() => window.clearInterval(timer))
}, {immediate: true})
</script>

<style scoped lang="scss">
.web-footer {
  display: flex;
  justify-content: center;
  padding: 48px 24px;
  overflow-wrap: anywhere;
  border-top: 1px solid var(--line-strong);

  .container {
    display: flex;
    flex-direction: column;
    gap: 32px;
    max-width: 1400px;
    width: 100%;
  }

  .footer-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 32px;

    .brand {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;

      .name {
        font-family: var(--sans);
        font-size: 28px;
        font-weight: 900;
        letter-spacing: -.055em;
        color: var(--ink);
      }

      .description {
        font-family: var(--sans);
        font-size: 13px;
        color: var(--ink-3);
      }
    }

    .footer-links {
      min-width: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 20px;

      .el-link {
        font-family: var(--sans);
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.01em;
        color: var(--ink-2);
      }
    }
  }

  .footer-bottom {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    align-items: center;
    padding-top: 24px;
    border-top: 1px solid var(--line);

    .filing {
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--ink-3);
    }

    .filing-icon {
      width: 14px;
      height: 14px;
      margin-right: 4px;
      vertical-align: -2px;
    }

    .version {
      margin-left: auto;
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--ink);
      border: 1px solid var(--line-strong);
      padding: 2px 8px;
    }
  }
}

@media (max-width: 768px) {
  .web-footer {
    padding: 32px 16px;
    .container {
      gap: 24px;
    }

    .footer-top {
      flex-direction: column;
      gap: 24px;
    }

    .footer-bottom {
      .version {
        margin-left: 0;
      }
    }
  }
}
</style>
