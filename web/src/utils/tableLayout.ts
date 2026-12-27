import type {CSSProperties} from 'vue'

// 窄屏按字段展示每行时，复用表头文字，避免另外维护一套列名。
export const tableFieldStyle = ({column}: {column: {label?: string}}): CSSProperties => ({
    '--field-label': JSON.stringify(column.label || '选择'),
})
