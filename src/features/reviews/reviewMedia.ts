import type { ReviewMedia } from '../../types'

export const MAX_REVIEW_MEDIA_COUNT = 4
const MAX_IMAGE_FILE_BYTES = 10 * 1024 * 1024
const MAX_VIDEO_FILE_BYTES = 4 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 960

function createMediaId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `media-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('파일을 읽지 못했어요.'))
      }
    }
    reader.onerror = () => reject(new Error('파일을 읽지 못했어요.'))
    reader.readAsDataURL(file)
  })
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const originalDataUrl = await readFileAsDataUrl(file)
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(
        1,
        MAX_IMAGE_DIMENSION / Math.max(img.width, img.height, 1),
      )
      const targetWidth = Math.max(1, Math.round(img.width * scale))
      const targetHeight = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = targetWidth
      canvas.height = targetHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(originalDataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      } catch {
        resolve(originalDataUrl)
      }
    }
    img.onerror = () => resolve(originalDataUrl)
    img.src = originalDataUrl
  })
}

export async function processReviewMediaFiles(
  fileList: FileList,
  existingCount: number,
): Promise<{ added: ReviewMedia[]; errors: string[] }> {
  const files = Array.from(fileList)
  const remainingSlots = Math.max(0, MAX_REVIEW_MEDIA_COUNT - existingCount)
  const added: ReviewMedia[] = []
  const errors: string[] = []

  if (files.length > remainingSlots) {
    errors.push(`사진·영상은 최대 ${MAX_REVIEW_MEDIA_COUNT}개까지 첨부할 수 있어요.`)
  }

  for (const file of files.slice(0, remainingSlots)) {
    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')

    if (!isImage && !isVideo) {
      errors.push(`${file.name}: 사진 또는 영상 파일만 첨부할 수 있어요.`)
      continue
    }

    if (isImage && file.size > MAX_IMAGE_FILE_BYTES) {
      errors.push(`${file.name}: 사진은 10MB 이하 파일만 첨부할 수 있어요.`)
      continue
    }

    if (isVideo && file.size > MAX_VIDEO_FILE_BYTES) {
      errors.push(
        `${file.name}: 영상은 브라우저 저장 한도 때문에 4MB 이하 짧은 클립만 첨부할 수 있어요.`,
      )
      continue
    }

    try {
      const dataUrl = isImage
        ? await compressImageToDataUrl(file)
        : await readFileAsDataUrl(file)

      added.push({
        id: createMediaId(),
        kind: isImage ? 'image' : 'video',
        name: file.name,
        mimeType: isImage ? 'image/jpeg' : file.type,
        dataUrl,
      })
    } catch {
      errors.push(`${file.name}: 파일을 불러오지 못했어요.`)
    }
  }

  return { added, errors }
}
