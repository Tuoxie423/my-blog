import {defineStore} from "pinia";
import {ref} from 'vue';
import type {Website} from "@/api/config";
import {websiteInfo} from "@/api/website";

export function emptyWebsite(): Website {
    return {
        logo: '',
        full_logo: '',
        title: '',
        slogan: '',
        slogan_en: '',
        description: '',
        version: '',
        created_at: '',
        icp_filing: '',
        public_security_filing: '',
        bilibili_url: '',
        gitee_url: '',
        github_url: '',
        name: '',
        job: '',
        address: '',
        email: '',
        qq_image: '',
        wechat_image: '',
    }
}

const defaultTitle = document.title
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
const defaultIcon = favicon?.getAttribute('href') || '/favicon.svg'

export const useWebsiteStore = defineStore('website', () => {
    const state = ref({websiteInfo: emptyWebsite(), websiteInfoInitialized: false})
    let pending: Promise<void> | undefined

    function setWebsite(info: Website) {
        state.value.websiteInfo = {...info}
        state.value.websiteInfoInitialized = true
        document.title = info.title || defaultTitle
        if (favicon) favicon.setAttribute('href', info.logo || defaultIcon)
    }

    function initializeWebsite(): Promise<void> {
        if (state.value.websiteInfoInitialized) return Promise.resolve()
        // 同一轮只发送一次请求。失败可重试，晚到的响应不能覆盖后台已更新的配置。
        pending ??= websiteInfo().then(({code, data}) => {
            if (code === 0 && data && !state.value.websiteInfoInitialized) setWebsite(data)
        }).finally(() => {
            pending = undefined
        })
        return pending
    }

    return {state, initializeWebsite, setWebsite}
})
