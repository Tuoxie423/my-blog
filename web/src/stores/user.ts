import {defineStore} from 'pinia'
import {computed, ref, watch} from 'vue'
import {userInfo, login, logout, register, type User, type LoginRequest, type RegisterRequest, type LoginResponse} from '@/api/user'
import type {ApiResponse} from '@/utils/request'
import {useTagStore} from '@/stores/tag'
import router from '@/router'

function initState(isUserLoggedInBefore = false) {
    const userInfo: User = {
        id: 0,
        created_at: new Date(),
        updated_at: new Date(),
        uuid: '',
        username: '',
        email: '',
        openid: '',
        avatar: '',
        address: '',
        signature: '',
        role_id: 0,
        register: '',
        freeze: false,
    }
    return {
        userInfo,
        accessToken: '',
        userInfoInitialized: false,
        isUserLoggedInBefore,
    }
}

export const useUserStore = defineStore('user', () => {
    const state = ref(initState(localStorage.getItem('isUserLoggedInBefore') === 'true'))
    let restoring: Promise<void> | undefined

    const reset = () => {
        restoring = undefined
        state.value = initState()
        // 仅重置会话和后台标签，保留本机草稿和界面偏好。
        useTagStore().reset()
    }

    const setSession = (data: LoginResponse) => {
        restoring = undefined
        state.value = {
            userInfo: data.user,
            accessToken: data.access_token,
            userInfoInitialized: true,
            isUserLoggedInBefore: true,
        }
    }

    const acceptSession = (res: ApiResponse<LoginResponse>) => {
        if (res.code !== 0) return false
        setSession(res.data)
        return true
    }

    const loginIn = (data: LoginRequest) => login(data).then(acceptSession)
    const registerIn = (data: RegisterRequest) => register(data).then(acceptSession)

    const loginOut = async () => {
        await logout()
        reset()
        await router.push({name: 'index'})
    }

    watch(() => state.value.isUserLoggedInBefore, loggedIn => {
        localStorage.setItem('isUserLoggedInBefore', String(loggedIn))
    })

    const initializeUserInfo = () => {
        const session = state.value
        if (!session.isUserLoggedInBefore || session.userInfoInitialized) return
        if (restoring) return restoring
        // 并发导航共用一次会话恢复，已切换账号时丢弃旧响应。
        restoring = userInfo().then(res => {
            if (state.value !== session || res.code !== 0) return
            session.userInfo = res.data
            session.userInfoInitialized = true
        }).finally(() => {
            if (state.value === session) restoring = undefined
        })
        return restoring
    }

    const isLoggedIn = computed(() => state.value.userInfo.role_id !== 0)
    const isAdmin = computed(() => state.value.userInfo.role_id === 2)

    return {
        state,
        reset,
        setSession,
        loginIn,
        registerIn,
        loginOut,
        initializeUserInfo,
        isLoggedIn,
        isAdmin
    }
})
