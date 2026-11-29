import axios from "axios"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import imagekit from "../configs/imageKit.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
// Vercel/serverless FS is read-only except /tmp — never mkdir under /var/task
const uploadsDir = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join("/tmp", "devmate-uploads")
    : path.join(__dirname, "..", "uploads")

try {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true })
    }
} catch {
    // Local fallback path may be missing on cold start; ImageKit handles primary storage
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const enhancePrompt = (prompt) => {
    const clean = prompt.trim().replace(/\s+/g, " ")
    if (/photoreal|realistic|photo|dslr/i.test(clean)) return clean
    return `${clean}, photorealistic photo, natural lighting, highly detailed`
}

const saveBufferLocally = (buffer, contentType = "image/jpeg") => {
    const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg"
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    fs.writeFileSync(path.join(uploadsDir, fileName), buffer)
    return `/uploads/${fileName}`
}

const saveDataUrlLocally = (dataUrl) => {
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl)
    if (!match) return dataUrl
    return saveBufferLocally(Buffer.from(match[2], "base64"), match[1])
}

const toAbsoluteUrl = (reqOrigin, imagePath) => {
    if (!imagePath.startsWith("/uploads/")) return imagePath
    const origin = reqOrigin || process.env.SERVER_URL || `http://localhost:${process.env.PORT || 3000}`
    return `${origin}${imagePath}`
}

const extractGeminiImage = (data) => {
    const parts = data?.candidates?.[0]?.content?.parts || []
    for (const part of parts) {
        const inline = part.inlineData || part.inline_data
        if (inline?.data) {
            const mime = inline.mimeType || inline.mime_type || "image/png"
            return `data:${mime};base64,${inline.data}`
        }
    }
    return null
}

const generateWithGemini = async (prompt) => {
    const key = (process.env.GEMINI_API_KEY || "").trim()
    if (!key) return null

    const models = [
        process.env.GEMINI_IMAGE_MODEL,
        "gemini-2.5-flash-image",
        "gemini-3.1-flash-lite-image",
        "gemini-3.1-flash-image",
    ].filter(Boolean)

    const body = {
        contents: [{ role: "user", parts: [{ text: enhancePrompt(prompt) }] }],
        generationConfig: {
            responseModalities: ["IMAGE"],
            imageConfig: { aspectRatio: "1:1" },
        },
    }

    for (const model of models) {
        try {
            const { data, status } = await axios.post(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
                body,
                { timeout: 120000, validateStatus: () => true }
            )
            if (status === 429 || status >= 400) continue
            const image = extractGeminiImage(data)
            if (image) return image
        } catch (error) {
            console.warn("Gemini image attempt failed:", error.message)
        }
    }
    return null
}

const generateWithImageKit = async (prompt) => {
    const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || "").replace(/\/$/, "")
    const ready = Boolean(
        endpoint &&
        !endpoint.includes("-----") &&
        (process.env.IMAGEKIT_PUBLIC_KEY || "").trim() &&
        (process.env.IMAGEKIT_PRIVATE_KEY || "").trim()
    )
    if (!ready) return null

    const encodedPrompt = encodeURIComponent(enhancePrompt(prompt))
    const generatedImageUrl = `${endpoint}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`
    const aiImageResponse = await axios.get(generatedImageUrl, {
        responseType: "arraybuffer",
        timeout: 120000,
    })
    const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, "binary").toString("base64")}`
    const uploadResponse = await imagekit.upload({
        file: base64Image,
        fileName: `${Date.now()}.png`,
        folder: "quickgpt",
    })
    return uploadResponse.url
}

const generateWithPollinationsAuth = async (prompt) => {
    const key = (process.env.POLLINATIONS_API_KEY || "").trim()
    if (!key) return null

    const encodedPrompt = encodeURIComponent(enhancePrompt(prompt))
    const url = `https://gen.pollinations.ai/image/${encodedPrompt}?model=flux&width=768&height=768&seed=${Date.now()}`
    const response = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 120000,
        validateStatus: () => true,
        headers: {
            Accept: "image/*",
            Authorization: `Bearer ${key}`,
        },
    })

    const contentType = response.headers["content-type"] || ""
    const buffer = Buffer.from(response.data || [])
    if (response.status !== 200 || !contentType.startsWith("image/") || buffer.byteLength < 25000) {
        throw new Error(`Pollinations auth image failed (${response.status})`)
    }
    return `data:${contentType};base64,${buffer.toString("base64")}`
}

// Reliable free distributed image generation (no paid key required)
const generateWithStableHorde = async (prompt) => {
    const apiKey = (process.env.STABLE_HORDE_API_KEY || "").trim() || "0000000000"
    const submit = await axios.post(
        "https://stablehorde.net/api/v2/generate/async",
        {
            prompt: enhancePrompt(prompt),
            params: {
                width: 512,
                height: 512,
                steps: 25,
                n: 1,
                sampler_name: "k_euler",
                cfg_scale: 7,
            },
            nsfw: false,
            censor_nsfw: true,
            models: ["stable_diffusion"],
            r2: true,
        },
        {
            headers: {
                apikey: apiKey,
                "Client-Agent": "Devmate:1.0:local",
                "Content-Type": "application/json",
            },
            timeout: 30000,
        }
    )

    const id = submit.data?.id
    if (!id) {
        throw new Error("Stable Horde did not accept the image job")
    }

    for (let i = 0; i < 60; i++) {
        await sleep(3000)
        const check = await axios.get(`https://stablehorde.net/api/v2/generate/check/${id}`, {
            timeout: 20000,
            validateStatus: () => true,
        })

        if (check.data?.faulted) {
            throw new Error("Image generation failed on Stable Horde")
        }

        if (!check.data?.done) continue

        const status = await axios.get(`https://stablehorde.net/api/v2/generate/status/${id}`, {
            timeout: 30000,
            validateStatus: () => true,
        })
        const generation = status.data?.generations?.[0]
        if (!generation?.img) {
            throw new Error("Stable Horde returned no image")
        }

        if (generation.img.startsWith("http")) {
            const imageResponse = await axios.get(generation.img, {
                responseType: "arraybuffer",
                timeout: 60000,
            })
            const contentType = imageResponse.headers["content-type"] || "image/webp"
            return `data:${contentType};base64,${Buffer.from(imageResponse.data).toString("base64")}`
        }

        return `data:image/webp;base64,${generation.img}`
    }

    throw new Error("Image generation timed out. Please try again.")
}

export const generateImage = async (prompt, reqOrigin) => {
    const providers = [
        { name: "gemini", fn: generateWithGemini },
        { name: "imagekit", fn: generateWithImageKit },
        { name: "pollinations-auth", fn: generateWithPollinationsAuth },
        { name: "stable-horde", fn: generateWithStableHorde },
    ]

    let lastError = null
    for (const provider of providers) {
        try {
            const image = await provider.fn(prompt)
            if (!image) continue

            const localPath = image.startsWith("data:") ? saveDataUrlLocally(image) : image
            console.log(`Image generated via ${provider.name}`)
            return toAbsoluteUrl(reqOrigin, localPath)
        } catch (error) {
            lastError = error
            console.warn(`Image provider ${provider.name} failed:`, error.message)
        }
    }

    throw lastError || new Error("Image generation failed. Please try again.")
}
