import axios from "axios";
import type {AxiosResponse, AxiosError, InternalAxiosRequestConfig} from "axios";
import {useUserStore} from '@/stores/user';
import router from '@/router/index';
import {useLayoutStore} from "@/stores/layout";
import {useMaintenanceStore} from "@/stores/maintenance";

const service = axios.create({
    baseURL: import.meta.env.VITE_BASE_API,
    timeout: 10000,
})

export interface ApiResponse<T> {
    code: number;
    msg: string;
    data: T;
}

// 账号切换后，旧请求返回的续期头和登录失效提示不能改写当前会话。
const sessions = new WeakMap<InternalAxiosRequestConfig, ReturnType<typeof useUserStore>['state']>()

service.interceptors.request.use(config => {
    const session = useUserStore().state
    sessions.set(config, session)
    config.headers.set('x-access-token', session.accessToken, false)
    // FormData 的 multipart 边界由 Axios 设置。
    if (!(config.data instanceof FormData)) config.headers.setContentType('application/json')
    return config
})

const promptLogin = async () => {
    useUserStore().reset()
    const layoutStore = useLayoutStore()
    await router.replace({name: 'index'})
    layoutStore.state.popoverVisible = true
    layoutStore.state.loginVisible = true
}

service.interceptors.response.use(
    (response: AxiosResponse) => {
        const userStore = useUserStore()
        if (sessions.get(response.config) !== userStore.state) return response.data
        if (response.headers['new-access-token']) {
            userStore.state.accessToken = response.headers['new-access-token']
        }
        if (response.data.code !== 0) {
            ElMessage.error(response.data.msg)

            if (response.data.data?.reload) {
                void promptLogin()
            }
        }
        return response.data
    },
    (error: AxiosError) => {
        if (error.code === 'ERR_CANCELED') throw error
        if (error.config && sessions.get(error.config) !== useUserStore().state) throw error
        const status = error.response?.status
        const isTimeout = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        const isUnavailable = status === 502 || status === 503 || status === 504

        // 后端不可用（连不上、超时、502/503/504）时交给全局维护页兜底，不再弹阻塞对话框
        if (!error.response || isTimeout || isUnavailable) {
            useMaintenanceStore().markOffline()
            throw error
        }

        if (status === 500 || status === 404 || status === 403) handleSpecificError(status, error)
        throw error
    }
);

// 处理具体错误状态
const handleSpecificError = (status: number, error: AxiosError) => {
    const errorMessages: { [key: number]: string } = {
        500: `
            <p>检测到接口错误: ${error.message}</p>
            <p>错误码：<span style="color:var(--hot)">500</span></p>
            <p>此类错误通常由后台服务器发生不可预料的错误（如panic）引起。请先查看后台日志以获取更多信息。</p>
            <p>如果此错误影响您的正常使用，可以尝试重新登录。</p>
        `,
        404: `
            <p>检测到接口错误: ${error.message}</p>
            <p>错误码：<span style="color:var(--hot)">404</span></p>
            <p>此错误通常表示请求的接口未注册（或服务未重启）或请求路径（方法）与API路径（方法）不符。</p>
            <p>请检查您请求的URL和方法，确保它们正确无误。</p>
        `,
        403: `
            <p>检测到权限错误: ${error.message}</p>
            <p>错误码：<span style="color:var(--hot)">403</span></p>
            <p>您没有权限访问此路由（admin）。请确认您的用户角色是否具备访问该页面的权限。</p>
            <p>如果您认为这是一个错误，请联系系统管理员获取帮助。</p>
        `,
    }

    ElMessageBox.confirm(errorMessages[status], '接口报错', {
        dangerouslyUseHTMLString: true,
        distinguishCancelAndClose: true,
        confirmButtonText: '重新登录',
        cancelButtonText: '取消',
    }).then(promptLogin, () => {})
};

export default service
