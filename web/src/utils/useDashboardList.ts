import {computed, onScopeDispose, ref, shallowReactive, shallowRef, watch} from 'vue'
import {useRoute, useRouter, type LocationQueryRaw} from 'vue-router'
import type {PageInfo, PageResult} from '@/api/common'
import type {ApiResponse} from '@/utils/request'

const pageSizes = [10, 30, 50, 100]
type QueryParam = (name: string) => string | null

// URL 保存已提交的筛选和分页，表单草稿仅在点击「查询」时提交。
export function useDashboardList<Filters extends object, Row>(
    readFilters: (get: QueryParam) => Filters,
    fetchList: (params: PageInfo & Filters) => Promise<ApiResponse<PageResult<Row>>>,
) {
    const route = useRoute()
    const router = useRouter()
    const path = route.path
    const get: QueryParam = name => {
        const value = route.query[name]
        return typeof value === 'string' && value ? value : null
    }
    const page = computed(() => {
        const value = Number(get('page'))
        return Number.isSafeInteger(value) && value > 0 ? value : 1
    })
    const pageSize = computed(() => {
        const value = Number(get('page_size'))
        return pageSizes.includes(value) ? value : pageSizes[0]
    })
    const applied = computed(() => readFilters(get))
    const filters = shallowReactive({...applied.value})
    const rows = shallowRef<Row[]>([])
    const total = ref(0)

    function location(number: number, size: number, values: Filters) {
        const query: LocationQueryRaw = {page: number, page_size: size}
        for (const [key, value] of Object.entries(values)) {
            if (typeof value === 'string' && value) query[key] = value
        }
        return {path, query}
    }

    let requestId = 0
    let disposed = false
    onScopeDispose(() => { disposed = true })
    async function reload() {
        if (disposed || route.path !== path) return
        const id = ++requestId
        const params = {...applied.value, page: page.value, page_size: pageSize.value}
        const result = await fetchList(params).catch(() => undefined)
        // 快速切页或离开后，忽略较早发出、较晚返回的响应。
        if (disposed || id !== requestId || route.path !== path || result?.code !== 0) return
        const lastPage = Math.max(1, Math.ceil(result.data.total / params.page_size))
        if (params.page > lastPage) {
            await router.replace(location(lastPage, params.page_size, applied.value))
            return
        }
        rows.value = result.data.list ?? []
        total.value = result.data.total
    }

    // 仅锚点变化时保留表单草稿，不重载列表。
    watch(() => route.fullPath.split('#')[0], () => {
        if (route.path !== path) return
        Object.assign(filters, applied.value)
        return reload()
    }, {immediate: true})

    function search() {
        const target = location(1, pageSize.value, filters)
        if (router.resolve(target).fullPath === route.fullPath) return reload()
        return router.push(target)
    }

    const changePage = (value: number) => router.push(location(value, pageSize.value, applied.value))
    const changePageSize = (value: number) => router.push(location(1, value, applied.value))
    return {filters, rows, total, page, pageSize, pageSizes, search, reload, changePage, changePageSize}
}
