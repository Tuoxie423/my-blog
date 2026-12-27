import {imageUpload} from '@/api/image'

export async function uploadArticleImages(files: File[], insert: (urls: string[]) => void) {
  const images = await Promise.all(files.map(imageUpload))
  insert(images.filter(image => image.code === 0).map(image => image.data.url))
}
