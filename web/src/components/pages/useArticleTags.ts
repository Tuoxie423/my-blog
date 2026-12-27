import {shallowRef} from 'vue'
import {articleTags, type ArticleTag} from '@/api/article'

export function useArticleTags() {
    const tags = shallowRef<ArticleTag[]>([])

    articleTags().then(res => {
        if (res.code === 0) tags.value = res.data ?? []
    }, () => {
        // 请求错误已由拦截器处理，标签区保持空列表。
    })

    const handleTagClick = (tag: string) => {
        window.open('/search?tag=' + encodeURIComponent(tag))
    }
    return {tags, handleTagClick}
}
