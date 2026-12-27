import {defineStore} from 'pinia'
import {shallowReactive, watch} from 'vue'
import {userCard, type UserCardResponse} from '@/api/user'
import {useUserStore} from '@/stores/user'

const ttl = 5 * 60_000
const capacity = 300

export const useUserCardStore = defineStore('userCards', () => {
    const user = useUserStore()
    const cards = shallowReactive(new Map<string, UserCardResponse>())
    // 顺序和过期时间不参与渲染，缓存命中时不触发其他行更新。
    const expires = new Map<string, number>()
    const pending = new Map<string, Promise<void>>()

    watch(() => user.state.userInfo.uuid, () => {
        cards.clear()
        expires.clear()
        pending.clear()
    }, {flush: 'sync'})

    function invalidate(uuid: string) {
        cards.delete(uuid)
        expires.delete(uuid)
        pending.delete(uuid)
    }

    function load(uuid: string) {
        if (!uuid) return
        const until = expires.get(uuid)
        if (until && until > Date.now()) {
            expires.delete(uuid)
            expires.set(uuid, until)
            return
        }
        const running = pending.get(uuid)
        if (running) return running
        if (until) invalidate(uuid)

        const request = userCard({uuid}).then(({code, data}) => {
            // 更新资料或切换账号后，同一 UUID 的旧响应也不能写入缓存。
            if (pending.get(uuid) !== request || code !== 0 || data?.uuid !== uuid) return
            if (expires.size >= capacity) invalidate(expires.keys().next().value!)
            cards.set(uuid, data)
            expires.set(uuid, Date.now() + ttl)
        }, () => {
            // 请求错误由拦截器提示，不缓存失败结果。下次载入列表或打开名片时重试。
        }).finally(() => {
            if (pending.get(uuid) === request) pending.delete(uuid)
        })
        pending.set(uuid, request)
        return request
    }

    return {cards, load, invalidate}
})
