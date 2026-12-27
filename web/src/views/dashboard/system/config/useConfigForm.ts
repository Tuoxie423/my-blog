import {onScopeDispose, type Ref} from 'vue'
import {ElMessage} from 'element-plus'
import type {ApiResponse} from '@/utils/request'

// 各配置页均按字段变更提交完整配置。只接受本页最后一次操作的响应。
export function useConfigForm<T extends object>(
    form: Ref<T>,
    read: () => Promise<ApiResponse<T>>,
    write: (data: T) => Promise<ApiResponse<undefined>>,
    onSynced?: (data: T) => void,
) {
    let revision = 0
    onScopeDispose(() => { revision++ })

    async function load() {
        const id = ++revision
        const res = await read().catch(() => null)
        if (id !== revision || res?.code !== 0) return
        form.value = res.data
        onSynced?.(res.data)
    }

    void load()
    return async function save() {
        const id = ++revision
        const data = {...form.value}
        const res = await write(data).catch(() => null)
        if (id !== revision || !res) return
        if (res.code !== 0) return load()
        onSynced?.(data)
        ElMessage.success(res.msg)
    }
}
