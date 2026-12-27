import {onScopeDispose, ref} from 'vue'
import {captcha} from '@/api/base'

export function useCaptcha(form: {captcha_id: string}) {
  const picPath = ref('')
  let requestId = 0
  let disposed = false
  onScopeDispose(() => { disposed = true })

  async function refreshCaptcha() {
    if (disposed) return
    const id = ++requestId
    const res = await captcha().catch(() => null).catch(() => null)
    // 连续点选时，图片和验证码 ID 必须来自最后一次请求。
    if (disposed || id !== requestId || res?.code !== 0) return
    picPath.value = res.data.pic_path
    form.captcha_id = res.data.captcha_id
  }

  refreshCaptcha()
  return {picPath, refreshCaptcha}
}
