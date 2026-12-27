import {fileURLToPath, URL} from 'node:url'

import {defineConfig, loadEnv} from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import {ElementPlusResolver} from 'unplugin-vue-components/resolvers'
import type {ImportMetaEnv} from "./env";

const env: Record<keyof ImportMetaEnv, string> = loadEnv("", process.cwd())

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        AutoImport({
            resolvers: [ElementPlusResolver()],
        }),
        Components({
            resolvers: [ElementPlusResolver()],
        }),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    server: {
        host: "0.0.0.0",
        port: 80,
        proxy: {
            "/api": {
                target: env.VITE_SERVER_URL,
                changeOrigin: true
            },
            "/uploads": {
                target: env.VITE_SERVER_URL,
                changeOrigin: true,
            },
        }
    },
    css: {
        preprocessorOptions: {scss: {api: 'modern'}}
    },
    build: {
        // 保留字体的 unicode-range，避免未使用的字形子集以 base64 进入首屏 CSS。
        assetsInlineLimit(file) {
            if (/\.woff2?$/.test(file)) return false
        },
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
            output: {
                manualChunks(id: string) {
                    // 前台常用组件合并缓存。表格、上传和抽屉等大组件跟随后台路由加载。
                    if (id.includes('/element-plus/theme-chalk/')) return 'element-plus'
                    if (/\/element-plus\/es\/components\/(message|message-box|menu|menu-item|button|popover|avatar|link|icon|row|tag|input|container|pagination|select|dialog|card)\//.test(id)) {
                        return 'element-plus'
                    }
                    if (id.includes('/node_modules/highlight.js/')) return 'highlight'
                }
            }
        }
    }
})
