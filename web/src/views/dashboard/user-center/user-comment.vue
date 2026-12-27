<template>
  <div class="user-comment">
    <el-row class="title">我的评论</el-row>
    <section v-for="item in comments" :key="item.id" class="discussion">
      <router-link class="source" :to="{name: 'article', params: {id: item.article_id}}">
        查看原文 <ArrowUpRight :size="15" aria-hidden="true"/>
        <span>{{ item.article_id }}</span>
      </router-link>
      <comment-item :comments="[item]" @changed="updateComments"/>
    </section>
  </div>
</template>

<script setup lang="ts">
import {ArrowUpRight} from "lucide-vue-next";
import CommentItem from "@/components/common/CommentItem.vue";
import {useCommentList} from "@/components/pages/useCommentList";
import {commentInfo} from "@/api/comment";

const {comments, updateComments, getComments} = useCommentList(commentInfo)
getComments()
</script>

<style scoped lang="scss">
.user-comment {
  .title {
    margin-bottom: 20px;
    font-size: 24px;
  }

  .discussion {
    border-top: 1px solid var(--line);
    padding-top: 18px;
  }

  .source {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    color: var(--hot);
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    span {
      font: 12px var(--mono);
      color: var(--muted);
      overflow-wrap: anywhere;
    }
  }
}
</style>
