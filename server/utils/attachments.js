const MAX_EXTRACT = 60000

export const parseDataUrl = (dataUrl = '') => {
  const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/)
  if (!match) return null
  return { mime: match[1], buffer: Buffer.from(match[2], 'base64') }
}

const loadPdfParse = async () => {
  // pdfjs expects browser geometry APIs; polyfill minimally for serverless
  if (typeof globalThis.DOMMatrix === 'undefined') {
    globalThis.DOMMatrix = class DOMMatrix {
      constructor() {}
    }
  }
  if (typeof globalThis.ImageData === 'undefined') {
    globalThis.ImageData = class ImageData {
      constructor(width = 0, height = 0) {
        this.width = width
        this.height = height
        this.data = new Uint8ClampedArray(width * height * 4)
      }
    }
  }
  if (typeof globalThis.Path2D === 'undefined') {
    globalThis.Path2D = class Path2D {}
  }
  const mod = await import('pdf-parse')
  return mod.PDFParse
}

export const extractPdfText = async (dataUrl) => {
  const parsed = parseDataUrl(dataUrl)
  if (!parsed) throw new Error('Invalid PDF data')
  const PDFParse = await loadPdfParse()
  const parser = new PDFParse({ data: parsed.buffer })
  try {
    const result = await parser.getText()
    return String(result?.text || '').trim().slice(0, MAX_EXTRACT)
  } finally {
    await parser.destroy().catch(() => {})
  }
}

export const buildUserContent = async ({ prompt, attachments = [] }) => {
  const textParts = [prompt.trim()]
  const imageParts = []
  const meta = []

  for (const file of attachments.slice(0, 4)) {
    if (!file?.name) continue

    if (file.kind === 'text' && file.text) {
      textParts.push(
        `\n\n--- Attached file: ${file.name} ---\n${String(file.text).slice(0, MAX_EXTRACT)}\n--- End of ${file.name} ---`
      )
      meta.push({ name: file.name, kind: 'text', mime: file.mime })
      continue
    }

    if (file.kind === 'pdf' && file.dataUrl) {
      try {
        const pdfText = await extractPdfText(file.dataUrl)
        textParts.push(
          `\n\n--- Attached PDF: ${file.name} ---\n${pdfText || '[No extractable text in PDF]'}\n--- End of ${file.name} ---`
        )
        meta.push({ name: file.name, kind: 'pdf', mime: 'application/pdf' })
      } catch (error) {
        textParts.push(`\n\n[Could not read PDF ${file.name}: ${error.message}]`)
        meta.push({ name: file.name, kind: 'pdf', mime: 'application/pdf' })
      }
      continue
    }

    if (file.kind === 'image' && file.dataUrl) {
      imageParts.push({
        type: 'image_url',
        image_url: { url: file.dataUrl },
      })
      meta.push({
        name: file.name,
        kind: 'image',
        mime: file.mime,
        previewUrl: file.dataUrl.length < 900_000 ? file.dataUrl : undefined,
      })
    }
  }

  const combinedText = textParts.join('').slice(0, 100000)

  if (imageParts.length === 0) {
    return { content: combinedText, displayContent: prompt.trim(), attachments: meta }
  }

  const content = [
    {
      type: 'text',
      text: `${combinedText}\n\nPlease read any attached image(s) carefully and answer based on both the text and the image content.`,
    },
    ...imageParts,
  ]

  return { content, displayContent: prompt.trim(), attachments: meta }
}
