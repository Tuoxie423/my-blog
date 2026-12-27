<template>
  <form class="composer" @submit.prevent="submit">
    <textarea
        ref="input"
        v-model="text"
        rows="2"
        maxlength="320"
        :aria-label="placeholder"
        :placeholder="placeholder"
        :disabled="sending"
        @keydown.ctrl.enter.prevent="submit"
        @keydown.meta.enter.prevent="submit"
    />
    <div class="tools">
      <span class="length">{{ text.length }} / 320</span>
      <button v-if="parent" type="button" :disabled="sending" @click="emit('cancel')">取消</button>
      <button class="send" type="submit" :disabled="sending || !text.trim()">
        {{ sending ? '发送中' : parent ? '发送回复' : '发表评论' }}
        <ArrowUpRight :size="16" aria-hidden="true"/>
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {ArrowUpRight} from 'lucide-vue-next'
import {type Comment, commentCreate} from '@/api/comment'

const props = defineProps<{ articleId: string, parent?: Comment }>()
const emit = defineEmits<{ sent: [], cancel: [] }>()
const text = ref('')
const input = ref<HTMLTextAreaElement>()
const sending = ref(false)
const placeholder = computed(() => props.parent ? `回复 @${props.parent.user.username}` : '写下你的评论…')

onMounted(() => {
  if (props.parent) input.value?.focus()
})

const submit = async () => {
  if (sending.value || !text.value.trim()) return
  sending.value = true
  try {
    const res = await commentCreate({
      article_id: props.articleId,
      p_id: props.parent?.id ?? null,
      content: text.value,
    }).catch(() => null)
    if (res?.code === 0) {
      ElMessage.success(res.msg)
      text.value = ''
      emit('sent')
    }
  } finally {
    sending.value = false
  }
}
</script>

<style scoped>
.composer {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: color-mix(in srgb, var(--ink) 3%, var(--paper));
  transition: border-color .18s;
}

.composer:focus-within {
  border-color: var(--ink);
}

textarea {
  display: block;
  width: 100%;
  resize: none;
  field-sizing: content;
  min-height: 74px;
  max-height: 16em;
  padding: 14px 14px 6px;
  background: transparent;
  color: var(--ink);
  border: 0;
  outline: none;
  font: 15px/1.7 var(--sans);
  scroll-margin-top: 90px;
}

textarea::placeholder {
  color: var(--muted);
}

.tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 10px 10px;
}

.length {
  margin-right: auto;
  padding-left: 4px;
  font: 12px var(--mono);
  color: var(--muted);
}

button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: 600 13px var(--sans);
  color: var(--muted);
  background: transparent;
  border: 0;
  cursor: pointer;
  min-height: 34px;
  padding: 0 10px;
  transition: background .18s, color .18s;
}

button:hover {
  color: var(--ink);
}

.send {
  border-radius: 5px;
  color: var(--paper);
  background: var(--ink);
}

.send:enabled:hover {
  color: white;
  background: var(--red);
}

button:disabled {
  opacity: .55;
  cursor: default;
}

@media (max-width: 768px) {
  textarea {
    font-size: 16px;
  }
}
</style>
