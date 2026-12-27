import {onScopeDispose, ref} from 'vue'
import type {Comment} from '@/api/comment'
import type {ApiResponse} from '@/utils/request'

function removeThread(list: Comment[], id: number): boolean {
    for (const [index, item] of list.entries()) {
        if (item.id === id) {
            list.splice(index, 1)
            return true
        }
        if (item.children?.length && removeThread(item.children, id)) return true
    }
    return false
}

export function useCommentList(fetchComments: () => Promise<ApiResponse<Comment[]>>) {
    const comments = ref<Comment[]>([])
    let revision = 0
    let loading = false
    onScopeDispose(() => { revision++ })

    async function getComments() {
        const version = ++revision
        loading = true
        const res = await fetchComments().catch(() => null)
        if (version !== revision) return
        loading = false
        if (res?.code === 0) comments.value = res.data ?? []
    }

    // 后端级联删除回复。新增不返回评论实体，或有读请求在途时以最新列表为准。
    function updateComments(deletedId?: number) {
        if (deletedId === undefined || loading || !removeThread(comments.value, deletedId)) {
            return getComments()
        }
    }

    return {comments, getComments, updateComments}
}
