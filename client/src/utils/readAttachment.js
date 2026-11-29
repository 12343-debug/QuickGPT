const TEXT_EXT = new Set([
  'txt', 'md', 'csv', 'json', 'js', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'cpp', 'h', 'hpp',
  'cs', 'go', 'rs', 'rb', 'php', 'html', 'css', 'xml', 'yml', 'yaml', 'sql', 'sh', 'log',
])

const MAX_TEXT_CHARS = 60000
const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const MAX_FILE_BYTES = 8 * 1024 * 1024

const readAsText = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
    reader.readAsText(file)
  })

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
    reader.readAsDataURL(file)
  })

export const getExt = (name = '') => {
  const parts = name.toLowerCase().split('.')
  return parts.length > 1 ? parts.pop() : ''
}

export const isSupportedAttachment = (file) => {
  if (!file) return false
  if (file.type?.startsWith('image/')) return true
  if (file.type === 'application/pdf' || getExt(file.name) === 'pdf') return true
  if (file.type?.startsWith('text/') || TEXT_EXT.has(getExt(file.name))) return true
  return false
}

export const readAttachment = async (file) => {
  if (!file) throw new Error('No file selected')
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`${file.name} is too large (max 8MB)`)
  }
  if (!isSupportedAttachment(file)) {
    throw new Error(`${file.name} is not supported. Use images, PDF, or text/code files.`)
  }

  const ext = getExt(file.name)
  const base = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name,
    mime: file.type || 'application/octet-stream',
    size: file.size,
  }

  if (file.type?.startsWith('image/')) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`${file.name} image is too large (max 4MB)`)
    }
    const dataUrl = await readAsDataUrl(file)
    return { ...base, kind: 'image', dataUrl, previewUrl: dataUrl }
  }

  if (file.type === 'application/pdf' || ext === 'pdf') {
    const dataUrl = await readAsDataUrl(file)
    return { ...base, kind: 'pdf', dataUrl, mime: 'application/pdf' }
  }

  const text = (await readAsText(file)).slice(0, MAX_TEXT_CHARS)
  return { ...base, kind: 'text', text, mime: file.type || 'text/plain' }
}
