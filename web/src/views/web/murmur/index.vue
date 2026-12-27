<template>
  <div class="murmur">
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <div class="header page-heading rise">
            <p class="meta-label heading-label">Murmurs</p>
            <h1 class="title">碎碎念</h1>
            <p class="sub">共 {{ murmurs.length }} 条 · 按时间倒序</p>
          </div>

          <ol class="timeline">
            <li v-for="m in murmurs" :key="m.id" class="entry"
                v-memo="[m, m.likes, m.is_liked, pending.has(m.id)]">
              <time class="date">{{ formatDate(m.created_at) }}</time>
              <div class="body">
                <p class="content">{{ m.content }}</p>
                <div class="actions">
                  <button
                      class="agree-btn"
                      :class="{ agreed: m.is_liked }"
                      :disabled="pending.has(m.id)"
                      :aria-pressed="m.is_liked"
                      :title="m.is_liked ? '取消赞同' : '赞同'"
                      @click="handleAgree(m)"
                  >
                    <component is="ThumbsUp" :size="16" :fill="m.is_liked ? 'currentColor' : 'none'"/>
                    <span>赞同</span>
                    <span class="count">{{ m.likes }}</span>
                  </button>
                </div>
              </div>
            </li>
          </ol>
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {murmurAll, murmurLike, murmurLiked, type MurmurWithLiked} from "@/api/murmur";
import {useUserStore} from "@/stores/user";
import {useLayoutStore} from "@/stores/layout";
import {reactive, ref, watch} from "vue";

const userStore = useUserStore()
const layoutStore = useLayoutStore()
const murmurs = ref<MurmurWithLiked[]>([])
const pending = reactive(new Set<number>())
let revision = 0

// 公开列表只取一次，与当前账号的赞同记录并行加载。
const list = murmurAll().then(res =>
  res.code === 0 ? (res.data ?? []).map(m => ({...m, is_liked: false})) : [],
  () => [],
)

watch(() => userStore.state.userInfo.id, async (id, _, onCleanup) => {
  const version = revision
  onCleanup(() => {
    revision++
    pending.clear()
  })

  const [items, liked] = await Promise.all([list, id ? murmurLiked().catch(() => null) : null])
  if (version !== revision) return
  const ids = new Set(liked?.code === 0 ? liked.data : [])
  murmurs.value = items
  for (const item of murmurs.value) {
    item.is_liked = ids.has(item.id)
  }
}, {immediate: true})

const handleAgree = async (m: MurmurWithLiked) => {
  if (!userStore.isLoggedIn) {
    layoutStore.state.popoverVisible = true
    layoutStore.state.loginVisible = true
    return
  }

  if (pending.has(m.id)) return
  const version = revision
  pending.add(m.id)
  const res = await murmurLike({murmur_id: m.id}).catch(() => null)
  if (version !== revision) return
  pending.delete(m.id)
  if (res?.code === 0) {
    m.is_liked = res.data.is_liked
    m.likes = res.data.likes
  }
}

const formatDate = (date: string): string => {
  return date.slice(0, 10).replace(/-/g, '.')
}
</script>

<style scoped lang="scss">
.murmur {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;

    .container {
      max-width: 720px;
      width: 100%;

      .el-main {
        .header {
          margin-bottom: 40px;
        }

        .timeline {
          list-style: none;
          margin: 0;
          padding: 0;

          .entry {
            display: grid;
            grid-template-columns: 96px 1fr;
            gap: 24px;
            padding: 26px 0;
            border-bottom: 1px solid var(--line);

            &:last-child {
              border-bottom: none;
            }

            .date {
              font-family: var(--font-mono);
              font-size: 13px;
              color: var(--ink-3);
              padding-top: 7px;
            }

            .body {
              display: flex;
              flex-direction: column;
              min-width: 0;

              .content {
                overflow-wrap: anywhere;
                font-family: var(--sans);
                font-size: 20px;
                font-weight: 600;
                letter-spacing: -.01em;
                line-height: 1.7;
                color: var(--ink);
                margin: 0;
              }

              .actions {
                margin-top: 12px;
                display: flex;
                justify-content: flex-end;
              }

              .agree-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 5px 12px;
                border: 1px solid var(--line);
                border-radius: 0;
                background: transparent;
                color: var(--ink);
                font-family: var(--font-mono);
                font-size: 13px;
                line-height: 1;
                cursor: pointer;
                transition: color .2s, border-color .2s;

                .count {
                  min-width: 1ch;
                  font-variant-numeric: tabular-nums;
                }

                &:hover:not(:disabled), &.agreed {
                  color: var(--accent);
                  border-color: var(--accent);
                }

                &:disabled {
                  opacity: .6;
                  cursor: default;
                }
              }
            }
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .murmur .main-content .container .el-main {
    padding-inline: 16px;

    .timeline .entry {
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;

      .date {
        padding-top: 0;
      }
    }
  }
}
</style>
