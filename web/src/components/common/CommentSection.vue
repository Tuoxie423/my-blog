<template>
  <section class="comment-section" aria-labelledby="comments-title">
    <h2 id="comments-title">评论<span class="count">{{ totalCount }}</span></h2>
    <comment-composer v-if="userStore.isLoggedIn" :article-id="articleId" @sent="getComments"/>
    <button v-else class="login-tip" type="button" @click="openLogin">
      登录后参与讨论 <ArrowUpRight :size="16" aria-hidden="true"/>
    </button>
    <comment-item v-if="comments.length" :comments="comments" @changed="updateComments"/>
    <p v-else class="empty">还没有评论，来抢沙发吧</p>
  </section>
</template>

<script setup lang="ts">
import {computed, watch} from "vue";
import {ArrowUpRight} from "lucide-vue-next";
import {commentInfoByArticleID, type Comment} from "@/api/comment";
import {useCommentList} from "@/components/pages/useCommentList";
import {useUserStore} from "@/stores/user";
import {useLayoutStore} from "@/stores/layout";
import CommentItem from "@/components/common/CommentItem.vue";
import CommentComposer from "@/components/common/CommentComposer.vue";

const props = defineProps<{
  articleId: string
}>()

const userStore = useUserStore()
const layoutStore = useLayoutStore()

const {comments, getComments, updateComments} = useCommentList(() => commentInfoByArticleID(props.articleId))
watch(() => props.articleId, getComments, {immediate: true})

const countComments = (list: Comment[]): number =>
    list.reduce((sum, c) => sum + 1 + (c.children?.length ? countComments(c.children) : 0), 0)

const totalCount = computed(() => countComments(comments.value))

const openLogin = () => {
  layoutStore.state.popoverVisible = true
  layoutStore.state.loginVisible = true
}
</script>

<style scoped>
.comment-section {
  margin-top: 48px;
  border-top: 1px solid var(--line-strong);
  padding-top: 28px;
}

h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 22px;
  font-size: 28px;
  letter-spacing: -.03em;
}

h2::before {
  content: '';
  width: 20px;
  height: 2px;
  background: var(--accent);
}

.count {
  align-self: flex-start;
  margin: 3px 0 0 -4px;
  font: 700 14px var(--mono);
  color: var(--hot);
}

.login-tip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 0;
  border: 0;
  background: transparent;
  font: 600 15px var(--sans);
  color: var(--hot);
  cursor: pointer;
}

.login-tip:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.comment-tree {
  margin-top: 4px;
}

.empty {
  padding: 28px 0;
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}
</style>
