import 'md-editor-v3/lib/style.css'
import '@/assets/markdown.css'
import hljs from 'highlight.js/lib/common'
import 'highlight.js/styles/github-dark.css'
import {config} from 'md-editor-v3'

// 与 Markdown 页面一起按需加载，预览和编辑都使用本地高亮。
config({
    // 在生成 HTML 前添加浏览器原生加载提示，保留图注、替代文字和点击缩放。
    markdownItConfig(md) {
        const render = md.renderer.rules.image
        if (!render) return
        md.renderer.rules.image = (tokens, index, options, env, renderer) => {
            tokens[index].attrSet('loading', 'lazy')
            tokens[index].attrSet('decoding', 'async')
            return render(tokens, index, options, env, renderer)
        }
    },
    editorExtensions: {
        highlight: {instance: hljs}
    }
})

export {MdCatalog, MdPreview} from 'md-editor-v3'
