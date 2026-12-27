<template>
  <div class="user-card-popover">
    <el-popover width="280" :persistent="false" @before-enter="load">
      <template #reference>
        <avatar :src="card?.avatar" :name="card?.username ?? ''"/>
      </template>
      <user-card v-if="card" :user-card-info="card"/>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import UserCard from "@/components/widgets/UserCard.vue";
import Avatar from "@/components/common/Avatar.vue";
import {computed, watch} from "vue";
import {useUserCardStore} from "@/stores/userCards";

const props = defineProps<{
  row: {user_uuid: string};
}>();

const store = useUserCardStore()
const card = computed(() => store.cards.get(props.row.user_uuid))
const load = () => store.load(props.row.user_uuid)
// 表格复用单元格时 UUID 可能变化，同一 UUID 重新查询时也要检查过期时间。
watch(() => props.row, load, {immediate: true})
</script>

