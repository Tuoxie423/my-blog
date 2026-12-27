<template>
  <div class="hot">
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <!-- 概览：各平台热榜容器 -->
          <template v-if="!current">
            <div class="header page-heading rise">
              <p class="meta-label heading-label">Hot Ranking</p>
              <h1 class="title">热榜</h1>
              <p class="sub">{{ platforms.length }} 个平台 · 点击进入查看完整热搜</p>
            </div>

            <div class="platforms">
              <div v-for="p in platforms" :key="p.type" class="platform-card" @click="current = p">
                <div class="card-header">
                  <div class="brand">
                    <img class="icon" :src="iconUrl(p.icon)" loading="lazy" decoding="async" alt="" @error="onIconError"/>
                    <span class="name">{{ p.name }}</span>
                  </div>
                  <span class="arrow">↗</span>
                </div>
                <ol class="preview">
                  <li v-for="item in p.list?.slice(0, 3)" :key="item.index">
                    <span class="rank">{{ String(item.index).padStart(2, '0') }}</span>
                    <span class="title">{{ item.title }}</span>
                  </li>
                </ol>
              </div>
            </div>
          </template>

          <!-- 详情：某平台热搜 -->
          <template v-else>
            <div class="detail-header rise">
              <button class="back" @click="current = undefined">← 返回热榜</button>
              <h2 class="title">{{ current.name }}</h2>
              <p class="sub">共 {{ current.list?.length ?? 0 }} 条热搜</p>
            </div>

            <ol class="hot-list">
              <li v-for="(item, i) in current.list" :key="i" class="hot-item" @click="handleItemClick(item)">
                <span class="rank" :class="{top: i < 3}">{{ String(item.index).padStart(2, '0') }}</span>
                <span class="title">{{ item.title }}</span>
                <span class="hot-value">{{ item.hot_value }}</span>
              </li>
            </ol>
          </template>
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {hotAll, type HotPlatform, type HotItem} from "@/api/hot";
import {shallowRef} from "vue";

const platforms = shallowRef<HotPlatform[]>([])
const current = shallowRef<HotPlatform>()
const DEFAULT_ICON = '/image/hot.png'

const iconUrl = (icon: string): string => {
  if (!icon) return DEFAULT_ICON
  if (icon.startsWith('http') || icon.startsWith('/')) return icon
  return '/image/' + icon
}

// 后端返回的图标加载失败时的兜底图标
const onIconError = (e: Event) => {
  const img = e.target as HTMLImageElement
  if (img.getAttribute('src') !== DEFAULT_ICON) {
    img.setAttribute('src', DEFAULT_ICON)
  } else {
    img.style.visibility = 'hidden'
  }
}

const getHot = async () => {
  const res = await hotAll().catch(() => null)
  if (res?.code === 0) {
    platforms.value = res.data ?? []
  }
}

getHot()

const handleItemClick = (item: HotItem) => {
  window.open(item.url)
}
</script>

<style scoped lang="scss">
.hot {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;

    .container {
      max-width: 1100px;
      width: 100%;

      .el-main {
        .platforms {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
          gap: 0;

          .platform-card {
            padding: 28px 24px;
            border: 1px solid var(--line);
            margin: -1px 0 0 -1px;
            cursor: pointer;
            transition: border-color 0.2s ease;

            .card-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 20px;

              .brand {
                display: flex;
                align-items: center;
                gap: 12px;
                min-width: 0;

                .icon {
                  width: 30px;
                  height: 30px;
                  flex-shrink: 0;
                  border-radius: 0;
                  object-fit: contain;
                }

                .name {
                  font-family: var(--sans);
                  font-size: 26px;
                  font-weight: 800;
                  letter-spacing: -.04em;
                  transition: color 0.2s ease;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                }
              }

              .arrow {
                font-family: var(--font-mono);
                color: var(--red);
              }
            }

            .preview {
              list-style: none;
              margin: 0;
              padding: 0;

              li {
                display: flex;
                align-items: baseline;
                gap: 12px;
                padding: 6px 0;
                border-bottom: 1px solid var(--line);

                &:last-child {
                  border-bottom: none;
                }

                .rank {
                  font-family: var(--font-mono);
                  font-size: 12px;
                  color: var(--ink-3);
                  flex-shrink: 0;
                }

                .title {
                  font-family: var(--sans);
                  font-size: 13px;
                  font-weight: 600;
                  letter-spacing: 0;
                  color: var(--ink-2);
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                }
              }
            }

            &:hover {
              border-color: var(--line-strong);
              z-index: 1;

              .name {
                color: var(--accent);
              }
            }
          }
        }

        .detail-header {
          overflow-wrap: anywhere;
          margin-bottom: 40px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--line-strong);

          .back {
            font-family: var(--font-mono);
            font-size: 13px;
            color: var(--ink-3);
            background: none;
            border: 1px solid var(--line);
            padding: 8px 14px;
            cursor: pointer;
            margin-bottom: 24px;
            transition: border-color 0.2s ease, color 0.2s ease;

            &:hover {
              border-color: var(--ink);
              color: var(--accent);
            }
          }

          .title {
            font-size: clamp(32px, 5vw, 56px);
            margin: 0 0 12px;
          }

          .sub {
            font-family: var(--font-mono);
            font-size: 14px;
            color: var(--ink-3);
            margin: 0;
          }
        }

        .hot-list {
          list-style: none;
          margin: 0;
          padding: 0;

          .hot-item {
            display: flex;
            align-items: baseline;
            overflow-wrap: anywhere;
            gap: 20px;
            padding: 20px 8px;
            border-bottom: 1px solid var(--line);
            cursor: pointer;
            transition: background-color 0.2s ease;

            .rank {
              font-family: var(--font-mono);
              font-size: 16px;
              color: var(--ink-3);
              flex-shrink: 0;
              width: 28px;

              &.top {
                color: var(--accent);
                font-weight: 500;
              }
            }

            .title {
              font-family: var(--sans);
              font-size: 19px;
              font-weight: 600;
              letter-spacing: -.015em;
              line-height: 1.4;
              flex: 1;
              transition: color 0.2s ease;
            }

            .hot-value {
              font-family: var(--font-mono);
              font-size: 13px;
              color: var(--ink-3);
              max-width: 35%;
              flex-shrink: 0;
            }

            &:hover {
              background-color: var(--accent-soft);

              .title {
                color: var(--accent);
              }
            }
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .hot .main-content .container .el-main {
    padding-inline: 16px;

    .hot-list .hot-item {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 6px 12px;
      padding-inline: 0;

      .hot-value {
        grid-column: 2;
        max-width: 100%;
      }
    }
  }
}
</style>
