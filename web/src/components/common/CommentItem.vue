<template>
  <ol class="comment-tree" :class="{root: !depth, replies: depth, sub: depth >= 2, flat: depth >= 3}">
    <li v-for="{item, mine, date, timestamp} in rows" :key="item.id" class="branch">
      <article class="note" :class="{connected: item.children?.length && !folded.has(item.id)}">
        <el-popover :width="280" placement="top-start" :persistent="false">
          <template #reference>
            <button type="button" class="portrait" :class="{own: mine}" :aria-label="`查看 ${item.user.username} 的名片`">
              <avatar v-if="item.user.avatar && item.user.avatar !== '/image/avatar.png'"
                      :src="item.user.avatar" :name="item.user.username" :size="depth ? 32 : 40"/>
              <span v-else>{{ Array.from(item.user.username || '访客')[0] }}</span>
            </button>
          </template>
          <user-card :user-card-info="item.user"/>
        </el-popover>

        <div class="body">
          <header>
            <div class="byline">
              <strong>{{ item.user.username || '访客' }}</strong>
              <span v-if="mine" class="me">我</span>
              <span v-if="parentName" class="recipient">
                <CornerDownRight :size="14" aria-hidden="true"/>回复 {{ parentName }}
              </span>
            </div>
            <time :title="timestamp">{{ date }}</time>
          </header>

          <MdPreview :id="`comment-${item.id}`" class="content" :model-value="item.content"/>

          <div class="actions">
            <button type="button" :aria-expanded="replying.has(item.id)" @click="reply(item.id)">
              <Reply :size="15" aria-hidden="true"/>回复
            </button>
            <button v-if="item.children?.length" type="button" class="toggle"
                    :aria-expanded="!folded.has(item.id)" @click="toggle(folded, item.id)">
              <ChevronDown :size="15" aria-hidden="true"/>{{ folded.has(item.id) ? '展开回复' : '收起回复' }}
            </button>
            <el-popconfirm v-if="mine || userStore.isAdmin" :width="240"
                           :title="item.children?.length ? '删除这条评论及其全部回复？' : '删除这条评论？'"
                           confirm-button-text="删除" cancel-button-text="取消" @confirm="handleDelete(item.id)">
              <template #reference>
                <button type="button" class="delete"><Trash2 :size="14" aria-hidden="true"/>删除</button>
              </template>
            </el-popconfirm>
          </div>
          <comment-composer v-if="replying.has(item.id)" :article-id="item.article_id" :parent="item"
                            @cancel="replying.delete(item.id)" @sent="onReplied(item.id)"/>
        </div>
      </article>

      <comment-item v-if="item.children?.length" v-show="!folded.has(item.id)"
                    :comments="item.children" :depth="depth + 1" :parent-name="item.user.username || '访客'"
                    @changed="emit('changed', $event)"/>
    </li>
  </ol>
</template>

<script lang="ts">
// 所有层级共用一个日期格式化器。
const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
})
</script>

<script setup lang="ts">
import {computed, reactive} from 'vue'
import {ChevronDown, CornerDownRight, Reply, Trash2} from 'lucide-vue-next'
import {type Comment, commentDelete} from '@/api/comment'
import UserCard from '@/components/widgets/UserCard.vue'
import Avatar from '@/components/common/Avatar.vue'
import CommentComposer from '@/components/common/CommentComposer.vue'
import {useUserStore} from '@/stores/user'
import {useLayoutStore} from '@/stores/layout'
import {MdPreview} from '@/utils/markdown'

const props = withDefaults(defineProps<{
  comments: Comment[]
  depth?: number
  parentName?: string
}>(), {depth: 0})
const emit = defineEmits<{changed: [deletedId?: number]}>()

const userStore = useUserStore()
const layoutStore = useLayoutStore()
const rows = computed(() => props.comments.map(item => {
  const created = new Date(item.created_at)
  return {
    item,
    mine: userStore.isLoggedIn && item.user_uuid === userStore.state.userInfo.uuid,
    date: dateFormat.format(created),
    timestamp: created.toLocaleString(),
  }
}))

const folded = reactive(new Set<number>())
const replying = reactive(new Set<number>())
const toggle = (ids: Set<number>, id: number) => {
  if (ids.has(id)) ids.delete(id)
  else ids.add(id)
}

const reply = (id: number) => {
  if (!userStore.isLoggedIn) {
    layoutStore.state.popoverVisible = true
    layoutStore.state.loginVisible = true
    return
  }
  toggle(replying, id)
}

const onReplied = (id: number) => {
  replying.delete(id)
  folded.delete(id)
  emit('changed')
}

const handleDelete = async (id: number) => {
  const res = await commentDelete({ids: [id]}).catch(() => null)
  if (res?.code === 0) {
    replying.delete(id)
    folded.delete(id)
    ElMessage.success(res.msg)
    emit('changed', id)
  }
}
</script>

<style scoped lang="scss">
.comment-tree {
  --size: 40px;
  --gap: 24px;
  --rail: color-mix(in srgb, var(--ink) 20%, transparent);
  padding: 0;
  margin: 0;
  list-style: none;
}

.root {
  container-type: inline-size;

  > .branch {
    padding-bottom: 22px;

    + .branch {
      border-top: 1px solid var(--line);
    }
  }
}

.branch {
  position: relative;
  padding-top: var(--gap);
}

.note {
  display: grid;
  grid-template-columns: var(--size) minmax(0, 1fr);
  gap: 14px;
  position: relative;
}

// 从父头像下方连到子列表；每个回复只画自己这一段弯折线。
.connected::before {
  content: '';
  position: absolute;
  left: calc(var(--size) / 2);
  top: calc(var(--size) + 6px);
  bottom: 0;
  border-left: 1px solid var(--rail);
}

.replies {
  --size: 32px;
  --gap: 18px;
  --indent: 54px;
  --origin: 20px;
  margin-left: var(--indent);

  > .branch::before,
  > .branch:not(:last-child)::after {
    content: '';
    position: absolute;
    left: calc(var(--origin) - var(--indent));
    top: 0;
    border-left: 1px solid var(--rail);
    pointer-events: none;
  }

  > .branch::before {
    width: calc(var(--indent) - var(--origin) - 6px);
    height: calc(var(--gap) + var(--size) / 2);
    border-bottom: 1px solid var(--rail);
    border-bottom-left-radius: 14px;
  }

  > .branch:not(:last-child)::after {
    top: calc(var(--gap) + var(--size) / 2 - 14px);
    bottom: 0;
  }
}

.sub {
  --indent: 46px;
  --origin: 16px;

  > .branch > .connected::before {
    bottom: calc(6px - var(--gap));
  }
}

// 深层回复继续标出被回复者，避免每层缩进挤窄正文。
.flat {
  margin-left: 0;

  > .branch::before, > .branch::after {
    display: none;
  }
}

.portrait {
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  border: 0;
  border-radius: 50%;
  padding: 0;
  overflow: hidden;
  background: var(--ink);
  color: var(--paper);
  font: 700 16px var(--sans);
  cursor: pointer;
  transition: box-shadow .18s;

  &:hover {
    box-shadow: 0 0 0 2px var(--paper), 0 0 0 3px var(--hot);
  }
}

.replies .portrait {
  font-size: 14px;
  background: var(--el-fill-color-dark);
  color: var(--ink);
}

.portrait.own, .me {
  background: var(--accent-soft);
  color: var(--hot);
}

header, .byline, .recipient, .actions, .actions button {
  display: flex;
  align-items: center;
}

header {
  min-height: var(--size);
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 14px;
}

.byline {
  flex-wrap: wrap;
  gap: 3px 8px;
  font: 16px/1.5 var(--sans);
  color: var(--ink);
  overflow-wrap: anywhere;
}

.me {
  padding: 0 5px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.recipient {
  gap: 5px;
  color: var(--muted);
  font-size: 13px;

  svg {
    flex-shrink: 0;
    color: var(--hot);
  }
}

time {
  font: 12px/1.6 var(--mono);
  color: var(--muted);
}

.content {
  margin: 4px 0 6px;

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }

  :deep(.md-editor-preview) {
    word-break: normal;
    overflow-wrap: anywhere;
    font: 16px/1.75 var(--sans);
  }

  :deep(.md-editor-preview > :first-child) {
    margin-top: 0;
  }

  :deep(.md-editor-preview > :last-child) {
    margin-bottom: 0;
  }

  :deep(table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    white-space: nowrap;
  }
}

.actions {
  flex-wrap: wrap;
  gap: 0 18px;

  button {
    gap: 5px;
    cursor: pointer;
    padding: 0;
    min-height: 32px;
    color: var(--muted);
    background: transparent;
    border: 0;
    font: 500 13px var(--sans);
    transition: color .18s;

    &:hover, &:focus-visible {
      color: var(--hot);
    }
  }

  .delete {
    margin-left: auto;
  }

  .toggle svg {
    transition: transform .18s;
  }

  .toggle[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
}

.composer {
  margin-top: 10px;
}

@container (max-width: 520px) {
  .note {
    gap: 10px;
  }

  .replies {
    --indent: 40px;

    > .branch > .connected::before {
      bottom: calc(6px - var(--gap));
    }
  }

  .sub {
    margin-left: 0;

    > .branch::before, > .branch::after {
      display: none;
    }
  }

  header {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  .actions {
    gap: 0 12px;

    button {
      min-height: 38px;
    }
  }
}
</style>
